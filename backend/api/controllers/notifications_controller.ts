import { Request, Response, NextFunction } from "express";
import { 
    createNotification, 
    deleteNotification, 
    markAllNotificationAsRead, 
    markNotificationAsRead, 
} from "../db/actions/notification_actions.js";
import { 
    unreadNotificationCount,
    getNotificationsByUserId,
    getNotification
 } from "../db/queries/notification_queries.js";
import { getPostById } from "../db/queries/post_queries.js";
import { getUserById } from "../db/queries/user_queries.js";
import { notifications, posts, NotificationType } from "../db/schema.js";
import { 
    idRequestParams, 
    type IdRequestParams, 
    bulkRequestParams, 
    type BulkRequestParams, 
    tryParse 
} from "../dto/common.dto.js";
import { getCommentById } from "../db/queries/comment_queries.js";
import { 
    getTaskById,
    getProjectById,
    getTeamByProjectId,
    getTeamMembers
 } from "../db/queries/project_queries.js";

type Post = typeof posts.$inferSelect
type Notification = typeof notifications.$inferInsert;

/**
 * Notifies the author of a post of a reaction or comment. 
 */
export const notifyUserPost = async (postId: number, actorId: number, type: NotificationType) => {
    // get the author of the original post
    const post = await getPostById(postId);
    if (post === null || post.authorId === null) {
        return;
    }
    const notification: Notification = {
        recipientId: post.authorId,
        actorId,
        postId,
        type,
        isRead: false,
    }
    const actor = await getUserById(actorId);
    if (actor === null) {
        return;
    }
    const message = `${actor.first_name} ${actor.last_name} ${type === NotificationType.REACTION ? 'reacted to' : 'commented on'} your post.`
    await createNotification(notification);
}

/**
 * Notifies the author of a challenge of a solution.
 */
export const notifyUserSolution = async (challengeId: number, actorId: number) => {
    const post = await getPostById(challengeId);
    if (post === null || post.authorId === null) {
        return;
    }
    const notification: Notification = {
        recipientId: post.authorId,
        actorId,
        postId: challengeId,
        type: NotificationType.SOLUTION,
        isRead: false,
    }
    const actor = await getUserById(actorId);
    if (actor === null) {
        return;
    }
    const message = `${actor.first_name} ${actor.last_name} submitted a solution to your challenge.`
    await createNotification(notification);
}

/**
 * Notifies the author of a comment of a reaction or comment.
 */
export const notifyUserComment = async (commentId: number, actorId: number, type: NotificationType) => {
    const comment = await getCommentById(commentId);
    if (comment === null || comment.authorId === null) {
        return;
    }
    const notification: Notification = {
        recipientId: comment.authorId,
        actorId,
        // will need to change this to commentId: commentId but notifications doesnt have that column yet
        postId: comment.postId!,
        type,
        isRead: false,
    }
    const actor = await getUserById(actorId);
    if (actor === null) {
        return;
    }
    const message = `${actor.first_name} ${actor.last_name} ${type === NotificationType.REACTION ? 'reacted to' : 'commented on'} your comment.`
    await createNotification(notification);
}

/**
 * Notifies the team of a task update.
 */
export const notifyUserTaskUpdate = async (taskId: number, actorId: number) => {

    // get the project id from the task -> use it to get the team id -> use it to get the team members
    // none of this data will be sent over the network so it's completely safe and wont leak any team
    // members' ids
    const task = await getTaskById(taskId);

    if (!task || !task.projectId){
        return;
    }

    const team = await getTeamByProjectId(task.projectId);
    if (!team || !team.id) return;

    const users = await getTeamMembers(team.id);

    const notifications: Notification[] = users.map((userId) => ({
        recipientId: userId,
        actorId,
        taskId,
        type: NotificationType.PROJECT_TASK_UPDATE,
        isRead: false,
    }));
      
    const actor = await getUserById(actorId);
    if (actor === null) {
        return;
    }

    // use anon alias instead of first and last name since it's a project
    const message = `${actor.anonAlias} updated your task in project ${task.projectId}.`
    await createNotification(notifications);
}

export const notifyUserProjectIdea = async (projectId: number, actorId: number) => {
    const project = await getProjectById(projectId);
    if (!project || !project.teamId) {
        return;
    }
    const team = await getTeamByProjectId(projectId);
    if (!team || !team.id) {
        return;
    }
    const users = await getTeamMembers(team.id);
    const notifications: Notification[] = users.map((userId) => ({
        recipientId: userId,
        actorId,
        projectId,
        type: NotificationType.PROJECT_IDEA_UPDATE,
        isRead: false,
    }));
    const actor = await getUserById(actorId);
    if (actor === null) {
        return;
    }
    const message = `${actor.anonAlias} added an idea to your project ${project.name}.`
    await createNotification(notifications);
}

/**
 * Removes a reaction notification for a post.
 */
export const removeNotificationPost = async (postId: number, actorId: number, type: NotificationType) => {
    try {
        await deleteNotification(postId, actorId, type);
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

        const userId = req.user.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized',
            });
        }
        const notifications = await getNotificationsByUserId(userId, params.limit, params.skip, params.sort);
        return res.status(200).json({
            success: true,
            message: 'Notifications retrieved successfully',
            data: notifications,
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
            message: 'Notifications marked as read successfully',
        });
    } catch (error) {
        next(error);
    }
}
    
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
    