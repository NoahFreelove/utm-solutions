// DISCLAIMER: This file was enhanced or created using Cursor (specifically the gemini 2.5-pro model). Functions within this file were enhanced or generated using Cursor.
// This file was edited, verified, and commented after AI usage to align with project requirements.
import { db } from "../index.js";
import { projects, projectIdeas, project_tasks, postCategories, humanInterests, teams, teamMembers, projectInterests, projectRequiredAttributes, humanAttributes } from "../schema.js";
import { sql, eq, desc, and, count } from "drizzle-orm";

export const getProjectById = async (projectId: number) => {
    const project = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);
    return project[0] ?? null;
};

export const getProjectIdeas = async (projectId: number) => {
    return db.select().from(projectIdeas).where(eq(projectIdeas.projectId, projectId));
};

export const getProjectTasks = async (projectId: number) => {
    return db.select().from(project_tasks).where(eq(project_tasks.projectId, projectId));
};

export const getProjectCategories = async (projectId: number): Promise<string[]> => {
    const categories = await db.select({ name: humanInterests.name })
        .from(postCategories)
        .innerJoin(humanInterests, eq(postCategories.categoryId, humanInterests.id))
        .where(eq(postCategories.projectId, projectId));
    return categories.map(c => c.name);
};

export const getTeamByProjectId = async (projectId: number) => {
    const project = await getProjectById(projectId);
    if (!project || !project.teamId) return null;
    const team = await db.select().from(teams).where(eq(teams.id, project.teamId)).limit(1);
    return team[0] ?? null;
};

export const getTeamMembers = async (teamId: number) => {
    const members = await db.select({ userId: teamMembers.userId })
    .from(teamMembers)
    .where(eq(teamMembers.teamId, teamId));
    return members.map(m => m.userId);
}

export const getIdeaById = async (ideaId: number) => {
    const idea = await db.select().from(projectIdeas).where(eq(projectIdeas.id, ideaId)).limit(1);
    return idea[0] ?? null;
};

export const getTaskById = async (taskId: number): Promise<any> => {
    return db.query.project_tasks.findFirst({ where: eq(project_tasks.id, taskId) });
};

export const getProjectInterests = async (projectId: number): Promise<string[]> => {
    const interests = await db.select({ name: humanInterests.name })
        .from(projectInterests)
        .innerJoin(humanInterests, eq(projectInterests.interestId, humanInterests.id))
        .where(eq(projectInterests.projectId, projectId));
    return interests.map(i => i.name);
};

export const getProjectRequiredAttributes = async (projectId: number): Promise<string[]> => {
    const attributes = await db.select({ name: humanAttributes.name })
        .from(projectRequiredAttributes)
        .innerJoin(humanAttributes, eq(projectRequiredAttributes.attributeId, humanAttributes.id))
        .where(eq(projectRequiredAttributes.projectId, projectId));
    return attributes.map(a => a.name);
};

export const getProjectsByUserId = async (userId: number) => {
    const userProjects = await db.select({
        id: projects.id,
        name: projects.name,
        description: projects.description,
        stage: projects.stage,
    })
    .from(projects)
    .innerJoin(teams, eq(projects.teamId, teams.id))
    .innerJoin(teamMembers, eq(teams.id, teamMembers.teamId))
    .where(eq(teamMembers.userId, userId));
    
    return userProjects;
}; 

export const getProjectsBulk = async (limit: number = 20, skip: number = 0, stage?: 'brainstorming' | 'development' | 'done') => {
    // Build base select
    const baseSelect = db.select({
        id: projects.id,
        name: projects.name,
        description: projects.description,
        stage: projects.stage,
        updated_at: projects.updatedAt,
        teamId: projects.teamId,
    }).from(projects);

    // Apply stage filter if provided
    const filteredSelect = stage ? baseSelect.where(eq(projects.stage, stage)) : baseSelect;

    const coreProjects = await (filteredSelect as any)
        .orderBy(desc(projects.updatedAt))
        .limit(limit)
        .offset(skip);

    // For each project, gather extra stats (idea count, task progress, team info)
    const projectsWithStats = await Promise.all(coreProjects.map(async (p: any) => {
        // Idea count
        const ideaCountRes = await db.select({ value: count() })
            .from(projectIdeas)
            .where(eq(projectIdeas.projectId, p.id));
        const idea_count = ideaCountRes[0].value;

        // Task stats
        const totalTasksRes = await db.select({ value: count() })
            .from(project_tasks)
            .where(eq(project_tasks.projectId, p.id));
        const total_tasks = totalTasksRes[0].value;
        const doneTasksRes = await db.select({ value: count() })
            .from(project_tasks)
            .where(and(eq(project_tasks.projectId, p.id), eq(project_tasks.isDone, true)));
        const done_tasks = doneTasksRes[0].value;
        const task_completion_percentage = total_tasks === 0 ? 0 : (done_tasks / total_tasks) * 100;

        // Team info (optional)
        let team = null;
        if (p.teamId) {
            const teamCore = await db.select()
                .from(teams)
                .where(eq(teams.id, p.teamId))
                .limit(1);
            if (teamCore.length > 0) {
                const memberCountRes = await db.select({ value: count() })
                    .from(teamMembers)
                    .where(eq(teamMembers.teamId, p.teamId));
                team = {
                    id: teamCore[0].id,
                    name: teamCore[0].name,
                    description: teamCore[0].description,
                    revealed: teamCore[0].revealed ?? false,
                    created_at: teamCore[0].createdAt,
                    member_count: memberCountRes[0].value,
                } as any;
            }
        }

        return {
            id: p.id,
            name: p.name,
            description: p.description,
            stage: p.stage,
            updated_at: p.updated_at,
            team,
            task_completion_percentage,
            idea_count,
        };
    }));

    return projectsWithStats;
}; 