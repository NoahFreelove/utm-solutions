import { db } from "../index.js";
import { projects, teamMembers, teams, solutions, projectIdeas, project_tasks, posts } from "../schema.js";
import { and, eq, sql } from "drizzle-orm";
import { getProjectById } from "../queries/project_queries.js";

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

export const promoteSolutionToProject = async (solutionId: number, name: string, description: string | undefined, challengeCreatorId: number, adminLevel: number = 0) => {
    // Transaction to ensure all or nothing
    return db.transaction(async (tx) => {
        // 1. Verify the solution exists and get the challenge creator
        const solution = await tx.select({ challengeId: solutions.challengeId }).from(solutions).where(eq(solutions.id, solutionId)).limit(1);
        if (solution.length === 0) throw new Error("Solution not found");

        const challengePost = await tx.select({ authorId: posts.authorId }).from(posts).where(eq(posts.id, solution[0].challengeId)).limit(1);
        if (challengePost.length === 0) throw new Error("Challenge post not found.");
        
        if (challengePost[0].authorId !== challengeCreatorId && adminLevel === 0) {
            throw new Error("Only the challenge creator or an admin can promote a solution.");
        }

        // 2. Create a new team for the project
        const [newTeam] = await tx.insert(teams).values({ name: `${name} Team`, createdBy: challengeCreatorId }).returning();

        // 3. Create the project
        const [newProject] = await tx.insert(projects).values({
            name,
            description,
            solutionId,
            teamId: newTeam.id,
            stage: 'brainstorming',
        }).returning();
        
        // 4. Add the challenge creator to the team
        await tx.insert(teamMembers).values({ teamId: newTeam.id, userId: challengeCreatorId });

        return newProject;
    });
};

export const createProjectIdea = async (projectId: number, body: string, authorId: number) => {
    const [newIdea] = await db.insert(projectIdeas).values({ projectId, body, ownedBy: authorId, upvotes: 0 }).returning();
    return newIdea;
};

export const deleteProjectIdea = async (ideaId: number) => {
    const result = await db.delete(projectIdeas).where(eq(projectIdeas.id, ideaId));
    return (result.rowCount ?? 0) > 0;
};

export const createProjectTask = async (projectId: number, title: string, description: string | undefined, creatorId: number) => {
    const [newTask] = await db.insert(project_tasks).values({ projectId, title, description, creatorId }).returning();
    return newTask;
};

export const updateProjectTaskStatus = async (taskId: number, isDone: boolean) => {
    const [updatedTask] = await db.update(project_tasks).set({ isDone }).where(eq(project_tasks.id, taskId)).returning();
    return updatedTask;
};

export const deleteTask = async (taskId: number) => {
    const result = await db.delete(project_tasks).where(eq(project_tasks.id, taskId));
    return (result.rowCount ?? 0) > 0;
};

export const recordStageVote = async (projectId: number, userId: number, stage: 'development' | 'done') => {
    // This assumes a `stage_votes` table exists. Since it's not in the schema, I'll use a raw SQL query.
    // This is NOT ideal and should be replaced with Drizzle syntax once the schema is updated.
    const result = await db.execute(sql`
        INSERT INTO stage_votes (project_id, user_id, stage)
        VALUES (${projectId}, ${userId}, ${stage})
        ON CONFLICT (project_id, user_id) DO UPDATE SET stage = ${stage};
    `);
    return (result.rowCount ?? 0) > 0;
};

export const countStageVotes = async (projectId: number, stage: 'development' | 'done') => {
    // This also assumes a `stage_votes` table.
    const result: any = await db.execute(sql`
        SELECT COUNT(*) FROM stage_votes WHERE project_id = ${projectId} AND stage = ${stage};
    `);
    return parseInt(result.rows[0].count, 10);
};

export const countTeamMembers = async (projectId: number) => {
    const project = await getProjectById(projectId);
    if (!project || !project.teamId) return 0;
    const result: any = await db.execute(sql`
        SELECT COUNT(*) FROM team_members WHERE team_id = ${project.teamId};
    `);
    return parseInt(result.rows[0].count, 10);
}

export const advanceProjectStage = async (projectId: number, newStage: 'development' | 'done') => {
    const [updatedProject] = await db.update(projects).set({ stage: newStage }).where(eq(projects.id, projectId)).returning();
    return updatedProject;
}; 