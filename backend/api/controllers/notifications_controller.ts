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
    getProjectById
 } from "../db/queries/project_queries.js";

type Post = typeof posts.$inferSelect
type Notification = typeof notifications.$inferInsert;

type NotificationArgs = 
{
    postId: number,
    actorId: number,
    type: NotificationType.REACTION | NotificationType.COMMENT | NotificationType.SOLUTION,
}
|
{
    // comment or reaction on a comment. used for notifs on threads
    // notis will go to the author of the post/comment that was commented on
    // but will not recursively go to the author of the comment that was commented on 
    // and so on
    commentId: number,
    actorId: number,
    type: NotificationType.REACTION | NotificationType.COMMENT,
}
|
{
    taskId: number,
    actorId: number,
    type: NotificationType.PROJECT_TASK_UPDATE,
}
|
{
    projectIdeaId: number,
    actorId: number,
    type: NotificationType.PROJECT_IDEA_UPDATE,
}


/**
 * notify user of a notification
 */
export const notifyUserOfNotification = async (args: NotificationArgs) => {

    let recipientId: number | undefined;
    
    if ('postId' in args) {
        const post = await getPostById(args.postId);
        if (post === null || post.authorId === null) {
            return;
        }
        recipientId = post.authorId;
    } else if ('commentId' in args) {
        const comment = await getCommentById(args.commentId);
        if (comment === null || comment.authorId === null) {
            return;
        }
        recipientId = comment.authorId;
    }

    if (recipientId === undefined) {
        return;
    }

    const notification: Notification = {
        recipientId,
        actorId: args.actorId,
        postId: "postId" in args ? args.postId : null,
        taskId: "taskId" in args ? args.taskId : null,
        projectIdeaId: "projectIdeaId" in args ? args.projectIdeaId : null,
        type: args.type,
        isRead: false,
    }
    
    const existingNotification = await getNotification(notification);
    if (existingNotification.length > 0) {
        return;
    }

    const actor = await getUserById(args.actorId);
    if (actor === null) {
        return;
    }

    // will use message later
    const message = `${actor.first_name} ${actor.last_name} ${args.type === NotificationType.REACTION ? 'reacted to' : 'commented on'} your post.`
    await createNotification(notification);
}

/**
 * Removes a reaction notification for a post.
 */
export const removeReactionNotification = async (postId: number, actorId: number) => {
    try {
        await deleteNotification(postId, actorId);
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
    