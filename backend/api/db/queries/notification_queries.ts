import { db } from "../index.js";
import { notifications, projects, teamMembers, teams, users } from "../schema.js";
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

/**
 * Query to get project info for bulk notifications
 * 
 * might have to move this function to another file, not sure where to put it
 * since it accesses multiple tables
 */
export const getProjectNotificationInfo = async (projectId: number): Promise<
    {
        projectName: string;
        userIds: number[];
    }
> => {

    const [project, userIds] = await Promise.all([
        db.select({ projectName: projects.name }).from(projects).where(eq(projects.id, projectId)).limit(1),
        db
          .select({ userId: users.id })
          .from(projects)

          // finds the users in the team from the project id
          .innerJoin(teams, eq(projects.teamId, teams.id))
          .innerJoin(teamMembers, eq(teams.id, teamMembers.teamId))
          .innerJoin(users, eq(teamMembers.userId, users.id))
          .where(eq(projects.id, projectId))
      ]);

    return {
        projectName: project?.[0].projectName,
        userIds: userIds.map((user) => user.userId),
    };
}
    