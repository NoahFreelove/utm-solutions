/**
 * @file notifications_controller.ts
 * @description Controller for handling notification operations including creating, retrieving, 
 * and managing notifications for users. This controller interacts with various parts of the 
 * application to notify users about activities related to posts, comments, solutions, projects,
 * and tasks.
 */

import { Request, Response, NextFunction } from "express";
import { 
    createNotification, 
    deleteNotificationComment, 
    deleteNotificationPost, 
    markAllNotificationAsRead, 
    markNotificationAsRead, 
} from "../db/actions/notification_actions.js";
import { 
    unreadNotificationCount,
    getNotificationsByUserId,
    getNotification,
    getProjectNotificationInfo
 } from "../db/queries/notification_queries.js";
import { getPostById, getPostFollowers } from "../db/queries/post_queries.js";
import { getUserById } from "../db/queries/user_queries.js";
import { notifications, posts, NotificationType } from "../db/schema.js";
import { 
    idRequestParams, 
    type IdRequestParams, 
    bulkRequestParams, 
    type BulkRequestParams, 
    tryParse 
} from "../dto/common.dto.js";
import { notificationResponseSchema } from "../dto/notifications.dto.js";
import { getCommentById, getCommentFollowers } from "../db/queries/comment_queries.js";
import { 
    getTaskById,
    getProjectById,
    getTeamByProjectId,
    getTeamMembers
 } from "../db/queries/project_queries.js";
import { FlatCommentResponseDto } from "../dto/comment.dto.js";

/**
 * @typedef {typeof posts.$inferSelect} Post
 * @description Represents a post entity from the database schema
 */
type Post = typeof posts.$inferSelect

/**
 * @typedef {typeof notifications.$inferInsert} Notification
 * @description Represents a notification entity to be inserted into the database
 */
type Notification = typeof notifications.$inferInsert;

/**
 * @typedef {Object} NotifyUserInput
 * @description Input parameters for creating a notification for a user
 * @property {number} recipientId - ID of the user who will receive the notification
 * @property {number} actorId - ID of the user who triggered the notification
 * @property {NotificationType} type - Type of the notification
 * @property {string} message - Content of the notification message
 * @property {number} [postId] - Optional ID of the related post
 * @property {number} [solutionId] - Optional ID of the related solution
 * @property {number} [taskId] - Optional ID of the related task
 * @property {number} [projectId] - Optional ID of the related project
 * @property {number} [commentId] - Optional ID of the related comment
 */
type NotifyUserInput = {
    recipientId: number;
    actorId: number;
    type: NotificationType;
    message: string;
    postId?: number;
    solutionId?: number;
    taskId?: number;
    projectId?: number;
    commentId?: number;
}

/**
 * @function cleanMessage
 * @description Cleans the notification message by removing extra whitespace and trimming it.
 * This ensures consistent formatting of notification messages.
 * 
 * @param {string} message - The raw message to be cleaned
 * @returns {string} The cleaned message with normalized whitespace
 */
const cleanMessage = (message: string): string => {
    return message.trim().replace(/\s+/g, ' ');
};

/**
 * @function notifyUser
 * @description Sends a notification to a single user. i.e. Creates a new notification record in the database.
 * 
 * @param {NotifyUserInput} props - The notification data including recipient, actor, message, and related entities
 * @returns {Promise<void>} A promise that resolves when the notification has been created
 */
export const notifyUser = async (props: NotifyUserInput) => {
    const notification: Notification = {
        recipientId: props.recipientId,
        actorId: props.actorId,
        type: props.type,
        isRead: false,
        ...(props.postId && { postId: props.postId }),
        ...(props.solutionId && { solutionId: props.solutionId }),
        ...(props.taskId && { taskId: props.taskId }),
        ...(props.projectId && { projectId: props.projectId }),
        ...(props.commentId && { commentId: props.commentId }),
        message: props.message,
    }
    await createNotification(notification);
}

/**
 * @function notifyUserBulk
 * @description Sends notifications to multiple users at once. This is more efficient than
 * calling notifyUser multiple times. Useful for notifying team members or post followers.
 * 
 * @param {NotifyUserInput[]} props - Array of notification data for multiple recipients
 * @returns {Promise<void>} A promise that resolves when all notifications have been created
 * @remarks Errors are logged but not thrown to prevent disrupting the main functionality
 */
export const notifyUserBulk = async (props: NotifyUserInput[]) => {
    try {   
        const notifications: Notification[] = props.map((prop) => ({
            recipientId: prop.recipientId,
            actorId: prop.actorId,
            type: prop.type,
            isRead: false,
            ...(prop.postId && { postId: prop.postId }),
            ...(prop.solutionId && { solutionId: prop.solutionId }),
            ...(prop.taskId && { taskId: prop.taskId }),
            ...(prop.projectId && { projectId: prop.projectId }),
            ...(prop.commentId && { commentId: prop.commentId }),
            message: prop.message,
        }))

        await createNotification(notifications);
    } catch (error) {

        // don't throw error, just log it since this will break the functionality of creating posts,
        // solutions, tasks, projects etc.
//        console.log(error);
    }
}

/**
 * @function notifyUserPost
 * @description Notifies the author of a post and its followers when the post is interacted with.
 * The interaction can be a reaction or a comment. Different messages are sent to the author and followers.
 * 
 * @param {number} postId - ID of the post that was interacted with
 * @param {number} actorId - ID of the user who performed the interaction
 * @param {NotificationType} type - Type of interaction (REACTION or COMMENT)
 * @returns {Promise<void>} A promise that resolves when notifications have been sent
 */
export const notifyUserPost = async (postId: number, actorId: number, type: NotificationType) => {
    // get the author of the original post
    try {   
        const post = await getPostById(postId);
        if (post === null || post.authorId === null) {
            return;
        }

        const recipients = await getPostFollowers(postId);
        const recipientIds = recipients.map((r: any) => r.id);

        // don't notify the author if they are the actor
        if (post.authorId !== actorId) recipientIds.push(post.authorId);

        const actor = await getUserById(actorId);
        if (actor === null) {
            return;
        }

        const followerMessage = cleanMessage(`
            ${post.isAnonymous ? actor.anonAlias : `${actor.first_name} ${actor.last_name}`}
            ${type === NotificationType.REACTION ? 'reacted to' : 'commented on'} a post you followed.
        `);
        const authorMessage = cleanMessage(`
            ${post.isAnonymous ? actor.anonAlias : `${actor.first_name} ${actor.last_name}`}
            ${type === NotificationType.REACTION ? 'reacted to' : 'commented on'} your post.
        `);

        if(recipientIds.length === 0) return;

        await notifyUserBulk(recipientIds.map((recipientId) => ({
            recipientId,
            actorId,
            postId,
            type,
            message: recipientId === post.authorId ? authorMessage : followerMessage,
        })));
    } catch (error) {

        console.log(error);
    }
}

/**
 * @function notifyUserSolution
 * @description Notifies the author of a challenge when a solution is submitted to it.
 * This helps authors of challenges to stay informed about solution submissions.
 * 
 * @param {number} challengeId - ID of the challenge that received a solution
 * @param {number} solutionId - ID of the submitted solution
 * @param {number} actorId - ID of the user who submitted the solution
 * @returns {Promise<void>} A promise that resolves when notifications have been sent
 */
export const notifyUserSolution = async (challengeId: number, solutionId: number, actorId: number) => {
    try {
    const post = await getPostById(challengeId);
    if (post === null || post.authorId === null) {
        return;
    }

    const recipients = await getPostFollowers(challengeId);
    const recipientIds = recipients.map((r: any) => r.id);

    // don't notify the author if they are the actor
    if (post.authorId !== actorId) recipientIds.push(post.authorId);

    const actor = await getUserById(actorId);
    if (actor === null) {
        return;
    }
    const followerMessage = cleanMessage(`
        ${post.isAnonymous ? actor.anonAlias : `${actor.first_name} ${actor.last_name}`}
        submitted a solution to a challenge you followed.
    `);
    const authorMessage = cleanMessage(`
        ${post.isAnonymous ? actor.anonAlias : `${actor.first_name} ${actor.last_name}`}
        submitted a solution to your challenge.
    `);

    if(recipientIds.length === 0) return;

    await notifyUserBulk(recipientIds.map((recipientId) => ({
        recipientId,
        actorId,
        // the challenge the solution relates to 
        postId: challengeId,
        // the actual solution submitted
        solutionId,
        type: NotificationType.SOLUTION,
        message: recipientId === post.authorId ? authorMessage : followerMessage,
    })));
    } catch (error) {
        console.log(error);
    }
}

/**
 * @function notifyUserComment
 * @description Handles notifications for comment interactions such as replies or reactions.
 * Notifies the author of the comment and anyone who has followed the comment.
 * 
 * @param {number} commentId - ID of the comment that was interacted with
 * @param {number} actorId - ID of the user who performed the interaction
 * @param {NotificationType} type - Type of interaction (typically REACTION or COMMENT_REPLY)
 * @returns {Promise<void>} A promise that resolves when notifications have been sent
 */
export const notifyUserComment = async (commentId: number, actorId: number, type: NotificationType) => {
    try {

        const actor = await getUserById(actorId);
        if (actor === null) {
            return;
        }

        const comment = await getCommentById(commentId);
        if (comment === null) {
            return;
        }

        const post = comment.postId ? await getPostById(comment.postId) : null;
        let notifications: any[] = [];

        if (type === NotificationType.COMMENT && comment.parentComment) {
            // Handle reply notifications separately - notify only the followers of direct parent comment 
            // this is to prevent spam notifications for comments
            const parentComment = await getCommentById(comment.parentComment);
            
            if (parentComment === null) return;
            
            const followers = await getCommentFollowers(parentComment.id);
            
            const recipients = followers.map((r: any) => r.id);
            
            const followerMessage = cleanMessage(`
                ${comment.isAnonymous ? actor.anonAlias : `${actor.first_name} ${actor.last_name}`}
                replied to a comment you followed
                under${post !== null ? ' the post with title: ' + post.title : ' a post'}.
            `);

            const authorMessage = cleanMessage(`
                ${comment.isAnonymous ? actor.anonAlias : `${actor.first_name} ${actor.last_name}`}
                replied to your comment
                under${post !== null ? ' the post with title: ' + post.title : ' a post'}.
            `);
                
            recipients.map((recipientId) => {
                notifications.push({
                    recipientId,
                    actorId,
                    postId: post?.id,
                    commentId: comment.id,
                    type: NotificationType.COMMENT,
                    message: comment.authorId === actorId ? authorMessage : followerMessage,
                });
            });
        } else {
            // Handle comment reaction notifications and all other future notification types for comments
            const message = cleanMessage(`
                ${comment.isAnonymous ? actor.anonAlias : `${actor.first_name} ${actor.last_name}`}
                reacted to your comment
                under${post !== null ? ' the post with title: ' + post.title : ' a post'}.
            `);

            notifications = [
                {
                    recipientId: comment.authorId,
                    actorId,
                    postId: post?.id,
                    commentId: comment.id,
                    type,
                    message,
                },
            ]
        }

        if (notifications.length > 0) {
            await notifyUserBulk(notifications);
        }
    } catch (error) {
        console.log(error);
    }
}

/**
 * @function notifyProjectTeam
 * @description Notifies all members of a project team when there is an update related to the project.
 * This can include task updates, project idea creation, or other project-related activities.
 * 
 * @param {number} projectId - ID of the project that was updated
 * @param {number} actorId - ID of the user who performed the update
 * @param {NotificationType} type - Type of project update notification
 * @param {Partial<Pick<NotifyUserInput, 'taskId' | 'projectId'>>} extraFields - Additional fields to include in the notification.
 *        Either taskId or projectId will be set to indicate whether a task or project idea was updated
 * @returns {Promise<void>} A promise that resolves when notifications have been sent to all team members
 */
export const notifyProjectTeam = async (
    projectId: number,
    actorId: number,
    type: NotificationType,
    // either taskId or projectId will be set for project notifications 
    // indicating whether a task or project idea was updated
    extraFields: Partial<Pick<NotifyUserInput, 'taskId' | 'projectId'>>
) => {
    try {
        const { projectName, userIds } = await getProjectNotificationInfo(projectId);

        const filteredUserIds = userIds.filter((userId) => userId !== actorId);

        const actor = await getUserById(actorId);
        if (!actor) return;

        const message = cleanMessage(`
            ${actor.anonAlias} ${type === NotificationType.PROJECT_IDEA_CREATION ? 'created a project idea in'
                : 'updated a task in'} project ${projectName}.
        `);

        if(filteredUserIds.length === 0) return;
  
        const props: NotifyUserInput[] = filteredUserIds.map((userId) => {
            return {
                recipientId: userId,
                actorId,
                type,
                message,
                ...extraFields,
            }
        });
  
    await notifyUserBulk(props);
    } catch (error) {
        console.log(error);
    }
};

/**
 * @function notifyUserTaskUpdate
 * @description Notifies the team of a project when a task is updated.
 * This is a convenience wrapper around notifyProjectTeam with the appropriate notification type.
 * 
 * @param {number} taskId - ID of the task that was updated
 * @param {number} projectId - ID of the project that the task belongs to
 * @param {number} actorId - ID of the user who updated the task
 * @returns {Promise<void>} A promise that resolves when notifications have been sent
 */
export const notifyUserTaskUpdate = async (taskId: number, projectId: number, actorId: number) => {
    try {
        await notifyProjectTeam(projectId, actorId, NotificationType.PROJECT_TASK_UPDATE, { taskId });
    } catch (error) {
        console.log(error);
    }
};

/**
 * @function notifyUserProjectIdea
 * @description Notifies the team of a project when a project idea is created.
 * This is a convenience wrapper around notifyProjectTeam with the appropriate notification type.
 * 
 * @param {number} projectId - ID of the project for which an idea was created
 * @param {number} actorId - ID of the user who created the project idea
 * @returns {Promise<void>} A promise that resolves when notifications have been sent
 */
export const notifyUserProjectIdea = async (projectId: number, actorId: number) => {
    try {
        await notifyProjectTeam(projectId, actorId, NotificationType.PROJECT_IDEA_CREATION, { projectId });
    } catch (error) {
        console.log(error);
    }
};

/**
 * @function removeNotificationPost
 * @description Removes a reaction notification for a post. 
 * All other notification types don't need explicit functions to remove them since they are removed on delete.
 * This special handling is necessary because cascade delete on the notifications table 
 * doesn't support removing reactions.
 * 
 * @param {number} postId - ID of the post whose reaction notification should be removed
 * @param {number} actorId - ID of the user who originally reacted to the post
 * @returns {Promise<void>} A promise that resolves when the notification has been deleted
 */
export const removeNotificationPost = async (postId: number, actorId: number) => {
    try {
        await deleteNotificationPost(postId, actorId, NotificationType.REACTION);
    } catch (error) {
        console.log(error);
    }
}

/**
 * @function removeNotificationComment
 * @description Removes a reaction notification for a comment.
 * Similar to removeNotificationPost, but for comments.
 * 
 * @param {number} commentId - ID of the comment whose reaction notification should be removed
 * @param {number} actorId - ID of the user who originally reacted to the comment
 * @returns {Promise<void>} A promise that resolves when the notification has been deleted
 */
export const removeNotificationComment = async (commentId: number, actorId: number) => {
    try {
        await deleteNotificationComment(commentId, actorId, NotificationType.REACTION);
    } catch (error) {
        console.log(error);
    }
}

/**
 * @function getNotifications
 * @description Gets all notifications for the authenticated user.
 * 
 * @route GET /api/notifications
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with authenticated user information
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with notifications data
 */
export const getNotifications = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    const user = req.user;
    if (!user) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized',
        });
    }
    const notifications = await getNotificationsByUserId(user.userId);
    return res.status(200).json({
        success: true,
        message: 'Notifications retrieved successfully',
        data: notifications,
    });
}

/**
 * @function readNotification
 * @description Marks a specific notification as read for the authenticated user.
 * 
 * @route PUT /api/notifications/:id/read
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with notification ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with updated notification data
 */
export const readNotification = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const params: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (!params) return;
        
        const notificationId = params.id;
        const userId = req.user.userId;


        const notification = await markNotificationAsRead(userId, notificationId);
        return res.status(200).json({
            success: true,
            message: 'Notification marked as read successfully',
            data: notification,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * @function readAllNotifications
 * @description Marks all notifications as read for the authenticated user.
 * 
 * @route PUT /api/notifications/read-all
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with authenticated user information
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response indicating success
 */
export const readAllNotifications = async (req: Request, res: Response, next: NextFunction): Promise<any> => {

    try {
        const userId = req.user.userId;

        await markAllNotificationAsRead(userId);

        return res.status(200).json({
            success: true,
            message: 'All notifications marked as read successfully',
        });
    } catch (error) {
        next(error);
    }
}
    
/**
 * @function getUnreadNotificationCount
 * @description Gets the count of unread notifications for the authenticated user.
 * 
 * @route GET /api/notifications/unread-count
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with authenticated user information
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with the count of unread notifications
 */
export const getUnreadNotificationCount = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const userId = req.user.userId;
        const count = await unreadNotificationCount(userId);
        return res.status(200).json({
            success: true,
            message: 'Unread notification count retrieved successfully',
            data: count,
        });
    } catch (error) {
        next(error);
    }
}