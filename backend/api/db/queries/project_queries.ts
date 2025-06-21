// DISCLAIMER: This file was enhanced or created using Cursor (specifically the gemini 2.5-pro model). Functions within this file were enhanced or generated using Cursor.
// This file was edited, verified, and commented after AI usage to align with project requirements.
import { db } from "../index.js";
import { projects, projectIdeas, project_tasks, postCategories, postCategoryOptions, teams, teamMembers } from "../schema.js";
import { eq, inArray } from "drizzle-orm";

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
    const categories = await db.select({ name: postCategoryOptions.name })
        .from(postCategories)
        .innerJoin(postCategoryOptions, eq(postCategories.categoryId, postCategoryOptions.id))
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

export const getTaskById = async (taskId: number) => {
    const task = await db.select().from(project_tasks).where(eq(project_tasks.id, taskId)).limit(1);
    return task[0] ?? null;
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