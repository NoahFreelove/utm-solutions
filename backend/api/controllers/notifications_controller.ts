import { Request, Response, NextFunction } from "express";
import { 
    createNotification, 
    deleteNotificationPost, 
    markAllNotificationAsRead, 
    markNotificationAsRead, 
    deleteNotificationComment
} from "../db/actions/notification_actions.js";
import { 
    unreadNotificationCount,
    getNotificationsByUserId,
    getNotification,
    getProjectNotificationInfo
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
import { notificationResponseSchema } from "../dto/notifications.dto.js";
import { getCommentById } from "../db/queries/comment_queries.js";
import { 
    getTaskById,
    getProjectById,
    getTeamByProjectId,
    getTeamMembers
 } from "../db/queries/project_queries.js";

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
}

/**
 * Notifies a single user of a notification.
 */
export const notifyUser = async (props: NotifyUserInput) => {
    const notification: Notification = {
        recipientId: props.recipientId,
        actorId: props.actorId,
        type: props.type,
        isRead: false,
        // take the true value, only one of postId, solutionId, taskId, projectId will be defined
        ...(props.postId && { postId: props.postId }),
        ...(props.solutionId && { solutionId: props.solutionId }),
        ...(props.taskId && { taskId: props.taskId }),
        ...(props.projectId && { projectId: props.projectId }),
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
        // if the prop has a postId, solutionId, taskId, or projectId, add it to the notification
        // only one will be true
        ...(prop.postId && { postId: prop.postId }),
        ...(prop.solutionId && { solutionId: prop.solutionId }),
        ...(prop.taskId && { taskId: prop.taskId }),
        ...(prop.projectId && { projectId: prop.projectId }),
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

        const actor = await getUserById(actorId);
        if (actor === null) {
            return;
        }
        const message = `
            ${post.isAnonymous ? actor.anonAlias : `${actor.first_name} ${actor.last_name}`}
            ${type === NotificationType.REACTION ? 'reacted to' : 'commented on'} your post.
        `;

        await notifyUser({
            recipientId: post.authorId,
            actorId,
            postId,
            type,
            message,
        });
    } catch (error) {

        console.log(error);
    }
}

/**
 * Notifies the author of a challenge when the challenge is interacted with.
 */
export const notifyUserSolution = async (challengeId: number, actorId: number) => {
    try {
    const post = await getPostById(challengeId);
    if (post === null || post.authorId === null) {
        return;
    }

    const actor = await getUserById(actorId);
    if (actor === null) {
        return;
    }
    const message = `
        ${post.isAnonymous ? actor.anonAlias : `${actor.first_name} ${actor.last_name}`}
        submitted a solution to your challenge.
    `;

    await notifyUser({
        recipientId: post.authorId,
        actorId,
        postId: challengeId,
        type: NotificationType.SOLUTION,
        message,
    });
    } catch (error) {
        console.log(error);
    }
}

/**
 * Notifies the author of a comment when the comment is interacted with.
 */
export const notifyUserComment = async (commentId: number, actorId: number, type: NotificationType) => {
    try {
        const comment = await getCommentById(commentId);
        if (comment === null || comment.authorId === null) {
            return;
        }

        const post = await getPostById(comment.postId!);

        const actor = await getUserById(actorId);
        if (actor === null) {
            return;
        }
        const message = `
            ${comment.isAnonymous ? actor.anonAlias : `${actor.first_name} ${actor.last_name}`}
            ${type === NotificationType.REACTION ? 'reacted to' : 'commented on'} your comment
            under ${post !== null ? post.title : 'a post'}.
        `;

        await notifyUser({
            recipientId: comment.authorId,
            actorId,
            postId: comment.postId!,
            type,
            message,
        });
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

        const message = `
            ${actor.anonAlias} updated a task in project ${projectName}.
        `;
  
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
 * Removes a reaction notification for a post.
 */
export const removeNotificationPost = async (postId: number, actorId: number, type: NotificationType) => {
    try {
        await deleteNotificationPost(postId, actorId, type);
    } catch (error) {
        console.log(error);
    }
}

export const removeNotificationComment = async (commentId: number, actorId: number, type: NotificationType) => {
    try {
        await deleteNotificationComment(commentId, actorId, type);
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
        if (!userId || userId !== params.id) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized',
            });
        }
        const notifications = await getNotificationsByUserId(userId, params.limit, params.skip, params.sort);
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
            message: 'Notifications marked as read successfully',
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
    