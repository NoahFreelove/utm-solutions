import { notifications, NotificationType } from "../schema.js";
import { db } from "../index.js";
import { and, eq, desc, count } from "drizzle-orm";

type Notification = typeof notifications.$inferInsert;

/**
 * Marks all notifications for a user as read in the database.
 */
export const markAllNotificationAsRead = async (userId: number) => {
    return await db.update(notifications)
                    .set({isRead: true})
                    .where(
                        and(
                            eq(notifications.recipientId, userId),
                            eq(notifications.isRead, false)
                        )
                    );
}

/**
 * Marks a single notification as read in the database.
 */
export const markNotificationAsRead = async (userId: number, notificationId: number) => {
    return await db.update(notifications)
                    .set({isRead: true})
                    .where(
                        and(
                            eq(notifications.recipientId, userId),
                            eq(notifications.id, notificationId)
                        )
                    );
}

/**
 * Inserts a notification or batch of notifications into the database.
 */
export const createNotification = async (notification: Notification | Notification[]) => {
    if(Array.isArray(notification)) {
        return await db.insert(notifications).values(notification);
    }
    return await db.insert(notifications).values([notification]);
}

/**
 * Deletes a post reaction notification from the notifications table.
 * Use this for when user reacts on a post and then undoes it
 */
export const deleteNotificationPost = async (postId: number, actorId: number, type: NotificationType) => {
    return await db.delete(notifications)
                    .where(
                        and(
                            eq(notifications.postId, postId),
                            eq(notifications.actorId, actorId),
                            eq(notifications.type, type)
                        )
                    );
}

/**
 * Deletes a comment reaction notification from the notifications table.
 * Use this for when user reacts on a comment and then undoes it
 */
export const deleteNotificationComment = async (commentId: number, actorId: number, type: NotificationType) => {
    return await db.delete(notifications)
                    .where(
                        and(
                            eq(notifications.commentId, commentId),
                            eq(notifications.actorId, actorId),
                            eq(notifications.type, type)
                        )
                    );
}
