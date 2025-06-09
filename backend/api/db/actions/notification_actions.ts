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
 * Creates a notification in the database.
 */
export const createNotification = async (notification: Notification) => {
    return await db.insert(notifications).values(notification);
}

/**
 * Deletes a notification from the database.
 */
export const deleteNotification = async (postId: number, actorId: number) => {
    return await db.delete(notifications)
                    .where(
                        and(
                            eq(notifications.postId, postId),
                            eq(notifications.actorId, actorId),
                            eq(notifications.type, NotificationType.REACTION)
                        )
                    );
}


