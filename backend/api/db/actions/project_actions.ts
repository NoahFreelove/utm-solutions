import { db } from "../index.js";
import { projects, teamMembers, teams } from "../schema.js";
import { and, eq } from "drizzle-orm";

export const checkProjectMembership = async (userId: number, projectId: number): Promise<{ isMember: boolean; isRevealed: boolean | null }> => {
    // 1. Get the project to find its teamId
    const project = await db.select({ teamId: projects.teamId })
        .from(projects)
        .where(eq(projects.id, projectId))
        .limit(1);

    if (project.length === 0 || !project[0].teamId) {
        // Project doesn't exist or has no team associated with it.
        return { isMember: false, isRevealed: null };
    }

    const teamId = project[0].teamId;

    // 2. Check if the user is a member of that team
    const membership = await db.select()
        .from(teamMembers)
        .where(and(
            eq(teamMembers.teamId, teamId),
            eq(teamMembers.userId, userId)
        ))
        .limit(1);
    
    if (membership.length === 0) {
        return { isMember: false, isRevealed: null };
    }

    // 3. Get the team's `revealed` status
    const team = await db.select({ revealed: teams.revealed })
        .from(teams)
        .where(eq(teams.id, teamId))
        .limit(1);

    const isRevealed = team.length > 0 ? team[0].revealed ?? false : false;
    
    return { isMember: true, isRevealed };
}; 