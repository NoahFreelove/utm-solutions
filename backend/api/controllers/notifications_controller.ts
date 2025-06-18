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

type Post = typeof posts.$inferSelect
type Notification = typeof notifications.$inferInsert;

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
 * Cleans the message by removing extra whitespace and trimming it.
 */
const cleanMessage = (message: string): string => {
    return message.trim().replace(/\s+/g, ' ');
};

/**
 * Notifies a single user of a notification.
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
 * Notifies multiple users at once. Useful for notifications that are sent to a team.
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
        console.log(error);
    }
}

/**
 * Notifies the author of a post when the post is interacted with. 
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
 * Notifies the author of a challenge when a solution is submitted to it.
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

// /**
//  * Notifies the author of a comment when a reply is made to it.
//  */
// export const notifyUserComment = async (commentId: number, actorId: number, type: NotificationType) => {
//     try {
        
//         const comment = await getCommentById(commentId);
//         if (comment === null || comment.authorId === null) {
//             return;
//         }

//         if (comment.authorId === actorId) return;

//         const post = await getPostById(comment.postId!);

//         const actor = await getUserById(actorId);
//         if (actor === null) {
//             return;
//         }

//         const message = cleanMessage(`
//             ${comment.isAnonymous ? actor.anonAlias : `${actor.first_name} ${actor.last_name}`} reacted to your comment
//             under${post !== null ? ' the post with title: ' + post.title : ' a post'}.
//         `);

//         await notifyUser({
//             recipientId: comment.authorId,
//             actorId,
//             postId: post?.id,
//             commentId,
//             type,
//             message,
//         });
//     } catch (error) {
//         console.log(error);
//     }
// }


// /*
//  * Notifies the author of a comment when a reply is made to it.
//  */
// export const notifyUserCommentReply = async (newCommentId: number, parentCommentId: number, actorId: number) => {
//     try {

//         const comment = await getCommentById(newCommentId);
//         if (comment === null || comment.authorId === null) {
//             return;
//         }

//         const parentComment = await getCommentById(parentCommentId);
//         if (parentComment === null || parentComment.authorId === null) {
//             return;
//         }

//         const recipients = await getCommentFollowers(parentCommentId);
//         const recipientIds = recipients.map((r: any) => r.id);
//         if (parentComment.authorId !== actorId) recipientIds.push(parentComment.authorId);

//         const post = await getPostById(parentComment.postId!);
//         const actor = await getUserById(actorId);
//         if (actor === null) {
//             return;
//         }

//         const followerMessage = cleanMessage(`
//             ${comment.isAnonymous ? actor.anonAlias : `${actor.first_name} ${actor.last_name}`}
//             replied to a comment you followed
//             under${post !== null ? ' the post with title: ' + post.title : ' a post'}.
//         `);

//         const authorMessage = cleanMessage(`
//             ${parentComment.isAnonymous ? actor.anonAlias : `${actor.first_name} ${actor.last_name}`}
//             replied to your comment
//             under${post !== null ? ' the post with title: ' + post.title : ' a post'}.
//         `);

//         if(recipientIds.length === 0) return;

//         await notifyUserBulk(recipientIds.map((recipientId) => ({
//             recipientId,
//             actorId,
//             postId: post?.id,
//             commentId: newCommentId,
//             type: NotificationType.COMMENT,
//             message: recipientId === parentComment.authorId ? authorMessage : followerMessage,
//         })));
//     } catch (error) {
//         console.log(error);
//     }
// }

// Abstracted notification system for comments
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
            // Handle reply notifications - notify comment author and followers of direct parent comment
            const parentComment = await getCommentById(comment.parentComment);
            
            if (parentComment === null) return;
            
            const followers = await getCommentFollowers(parentComment.id);
            
            const recipients = followers.map((r: any) => r.id);
            if (parentComment.authorId !== actorId) recipients.push(parentComment.authorId!);
            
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
            // Handle comment notifications (reactions)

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

/*
 * Notifies the team of a project when there is an update. Works for all types of project updates.
 */
const notifyProjectTeam = async (
    projectId: number,
    actorId: number,
    type: NotificationType,
    // either taskId or projectId will be set for project notifications 
    // indicating whether a task or project idea was updated
    extraFields: Partial<Pick<NotifyUserInput, 'taskId' | 'projectId'>>
) => {
    try {
        const { projectName, userIds } = await getProjectNotificationInfo(projectId);

        const actor = await getUserById(actorId);
        if (!actor) return;

        const message = cleanMessage(`
            ${actor.anonAlias} updated a task in project ${projectName}.
        `);

        if(userIds.length === 0) return;
  
        const props: NotifyUserInput[] = userIds.map((userId) => ({
            recipientId: userId,
            actorId,
            type,
            message,
            ...extraFields,
        }));
  
    await notifyUserBulk(props);
    } catch (error) {
        console.log(error);
    }
};

/*
 * Notifies the team of a project when a project idea is added.
 */
export const notifyUserNewProjectIdea = async (taskId: number, projectId: number, actorId: number) => {
    // TODO: Implement Notifications for when a new idea is added to a project
    //       gotta add this to the db as an enum value first
};

/*
 * Notifies the team of a project when a task is updated.
 */
export const notifyUserTaskUpdate = async (taskId: number, projectId: number, actorId: number) => {
    try {
        await notifyProjectTeam(projectId, actorId, NotificationType.PROJECT_TASK_UPDATE, { taskId });
    } catch (error) {
        console.log(error);
    }
};
  
/*
 * Notifies the team of a project when a project idea is added.
 */
export const notifyUserProjectIdea = async (projectId: number, actorId: number) => {
    try {
        await notifyProjectTeam(projectId, actorId, NotificationType.PROJECT_IDEA_UPDATE, { projectId });
    } catch (error) {
        console.log(error);
    }
};

/**
 * Removes a reaction notification for a post. All other notification types don't need 
 * explicit functions to remove them since they are removed on delete. This isn't possible
 * for reactions because the cascade delete on the notifications table doesn't support removing 
 * reactions.
 */
export const removeNotificationPost = async (postId: number, actorId: number) => {
    try {
        await deleteNotificationPost(postId, actorId, NotificationType.REACTION);
    } catch (error) {
        console.log(error);
    }
}

/*
 * Similar to removeNotificationPost, but for comments.
 */
export const removeNotificationComment = async (commentId: number, actorId: number) => {
    try {
        await deleteNotificationComment(commentId, actorId, NotificationType.REACTION);
    } catch (error) {
        console.log(error);
    }
}

/**
 * Gets all notifications for a user. Allow pagination and sorting.
 */
export const getNotifications = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {

        const params: BulkRequestParams | null = tryParse<BulkRequestParams>(bulkRequestParams, req.query, res);
        if (!params) return;

        const user = req.user;
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized',
            });
        }
        const notifications = await getNotificationsByUserId(user.userId, params.limit, params.skip, params.sort);
        const notificationDTOs = notifications.map((notification) => notificationResponseSchema.parse(notification));
        return res.status(200).json({
            success: true,
            message: 'Notifications retrieved successfully',
            data: notificationDTOs,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Marks a notification as read.
 */
export const readNotification = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const params: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (!params) return;
        
        const notificationId = params.id;
        const userId = req.user.userId;


        const notification = await markNotificationAsRead(userId, notificationId);
        const notificationDTO = notificationResponseSchema.parse(notification);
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
 * Marks all notifications as read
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
    
/*
 * Gets the count of unread notifications for a user.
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
    

// list of things to test in postman:
// 1. create notification
//      * notifyUserPost
//      * notifyUserSolution
//      * notifyUserComment
//      * notifyUserBulk
//      * notifyUserProjectIdea
//      * notifyUserTaskUpdate
//      * notifyUserNewProjectIdea
//      * notifyUserSolutionUpdate
// 2. get notifications
// 3. mark notification as read
// 4. mark all notifications as read
// 5. get unread notification count




// task stuff
    // 
