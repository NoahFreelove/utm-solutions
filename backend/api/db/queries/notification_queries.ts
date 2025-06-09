import { db } from "../index.js";
import { notifications } from "../schema.js";
import { and, eq, count, desc } from "drizzle-orm";

type Notification = typeof notifications.$inferInsert;

/**
 * Gets a notification from the database. Used to check if a notification already exists.
 */
export async function getNotification(notification: Notification){

    const queryConditions = [
        eq(notifications.recipientId, notification.recipientId),
        eq(notifications.actorId, notification.actorId!),
        eq(notifications.type, notification.type)
    ]

    if (notification.postId) {
        queryConditions.push(eq(notifications.postId, notification.postId));
    }
    if (notification.solutionId) {
        queryConditions.push(eq(notifications.solutionId, notification.solutionId));
    }
    if (notification.taskId) {
        queryConditions.push(eq(notifications.taskId, notification.taskId));
    }
    if (notification.projectIdeaId) {
        queryConditions.push(eq(notifications.projectIdeaId, notification.projectIdeaId));
    }
    
    return await db.select().from(notifications)
                    .where(
                        and(
                            ...queryConditions
                        )
                    );
}
    

/** 
 * Gets all notifications for a user from the database. Allow pagination and sorting.
 */
export const getNotificationsByUserId = async (
    userId: number, 
    limit: number = 10, 
    skip: number = 0, 
    sort: string = "desc"
) => {
    return await db.select().from(notifications)
                    .where(
                        and(
                            eq(notifications.recipientId, userId),
                            eq(notifications.isRead, false)
                        )
                    )
                    .orderBy(sort === "asc" ? notifications.createdAt : desc(notifications.createdAt))
                    .limit(limit)
                    .offset(skip);
}

/**
 * Gets the count of unread notifications for a user from the database.
 */
export const unreadNotificationCount = async (userId: number) => {
    return await db.select({ count: count() }).from(notifications)
                    .where(
                        and(
                            eq(notifications.recipientId, userId),
                            eq(notifications.isRead, false)
                        )
                    )
}
