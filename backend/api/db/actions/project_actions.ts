// DISCLAIMER: This file was enhanced or created using Cursor (specifically the gemini 2.5-pro model). Functions within this file were enhanced or generated using Cursor.
// This file was edited, verified, and commented after AI usage to align with project requirements.
import { db } from "../index.js";
import { projects, teamMembers, teams, solutions, projectIdeas, project_tasks, posts, stage_votes, projectInterests, humanInterests, projectRequiredAttributes, humanAttributes } from "../schema.js";
import { and, eq, sql, inArray, count } from "drizzle-orm";
import { getProjectById } from "../queries/project_queries.js";

export const checkProjectMembership = async (userId: number, projectId: number): Promise<{ isMember: boolean; isRevealed: boolean | null }> => {
    // Get teamID by project number
    const project = await db.select({ teamId: projects.teamId })
        .from(projects)
        .where(eq(projects.id, projectId))
        .limit(1);

    if (project.length === 0 || !project[0].teamId) {
        // Project doesn't exist or has no team associated with it (shouldnt happen).
        return { isMember: false, isRevealed: null };
    }

    const teamId = project[0].teamId;

    // see if the user is a member of that team
    const membership = await db.select()
        .from(teamMembers)
        .where(and(
            eq(teamMembers.teamId, teamId),
            eq(teamMembers.userId, userId)
        ))
        .limit(1);

    // they aint, so return false
    if (membership.length === 0) {
        return { isMember: false, isRevealed: null };
    }

    // see if the team is revealed or not - will decide if we show the team member names
    const team = await db.select({ revealed: teams.revealed })
        .from(teams)
        .where(eq(teams.id, teamId))
        .limit(1);

    const isRevealed = team.length > 0 ? team[0].revealed ?? false : false;
    
    return { isMember: true, isRevealed };
};

export const promoteSolutionToProject = async (solutionId: number, name: string, description: string | undefined, challengeCreatorId: number, adminLevel: number = 0) => {
    // Transaction to ensure we dont half commit if something fails
    // I used to not use transactions in sql and it was a nightmare...
    return db.transaction(async (tx) => {
        // verify the solution actually exists
        const solutionResult = await tx.select({ challengeId: solutions.challengeId }).from(solutions).where(eq(solutions.id, solutionId)).limit(1);
        if (solutionResult.length === 0) {
            throw new Error("Solution not found");
        }
        const challengeId = solutionResult[0].challengeId;

        // Check if a project has already been created from any solution for this challenge.
        // I'm assuming we only have one project per challenge, but we could confirm with john TODO: check with john
        const allSolutionsForChallenge = await tx.select({ id: solutions.id }).from(solutions).where(eq(solutions.challengeId, challengeId));
        if (allSolutionsForChallenge.length > 0) {
            const allSolutionIdsForChallenge = allSolutionsForChallenge.map(s => s.id);
            const existingProject = await tx.select({ id: projects.id })
                .from(projects)
                .where(inArray(projects.solutionId, allSolutionIdsForChallenge))
                .limit(1);
            
            if (existingProject.length > 0) {
                throw new Error("A project has already been created from a solution for this challenge.");
            }
        }

        // Verify the promoter is the challenge creator or an admin - we dont want randoms promoting solutions to projects
        const challengePost = await tx.select({ authorId: posts.authorId }).from(posts).where(eq(posts.id, challengeId)).limit(1);
        if (challengePost.length === 0) throw new Error("Challenge post not found.");
        
        if (challengePost[0].authorId !== challengeCreatorId && adminLevel === 0) {
            throw new Error("Only the challenge creator or an admin can promote a solution.");
        }

        // Create a new team for the project (we will add creator later)
        const [newTeam] = await tx.insert(teams).values({ name: `${name} Team`, createdBy: challengeCreatorId }).returning();

        // Create the project
        const [newProject] = await tx.insert(projects).values({
            name,
            description,
            solutionId,
            teamId: newTeam.id,
            stage: 'brainstorming',
        }).returning();
        
        // Add the challenge creator to the team
        await tx.insert(teamMembers).values({ teamId: newTeam.id, userId: challengeCreatorId });

        return newProject;
    });
};

export const getProjectInterests = async (projectId: number): Promise<string[]> => {
    const interests = await db.select({ name: humanInterests.name })
        .from(projectInterests)
        .innerJoin(humanInterests, eq(projectInterests.interestId, humanInterests.id))
        .where(eq(projectInterests.projectId, projectId));
    return interests.map(i => i.name);
};

export const getAllHumanInterests = async (): Promise<{id: number, name: string}[]> => {
    return db.select({id: humanInterests.id, name: humanInterests.name}).from(humanInterests);
}

export const getAllHumanAttributes = async (): Promise<{id: number, name: string, description: string | null}[]> => {
    return db.select({id: humanAttributes.id, name: humanAttributes.name, description: humanAttributes.description}).from(humanAttributes);
}

export const getProjectRequiredAttributes = async (projectId: number): Promise<string[]> => {
    const attributes = await db.select({ name: humanAttributes.name })
        .from(projectRequiredAttributes)
        .innerJoin(humanAttributes, eq(projectRequiredAttributes.attributeId, humanAttributes.id))
        .where(eq(projectRequiredAttributes.projectId, projectId));
    return attributes.map(a => a.name);
};

export const addProjectRequiredAttribute = async (projectId: number, attributeName: string): Promise<void> => {
    const attribute = await db.select().from(humanAttributes).where(eq(humanAttributes.name, attributeName)).limit(1);
    if (attribute.length === 0) {
        throw new Error('Attribute not found');
    }
    await db.insert(projectRequiredAttributes).values({ projectId, attributeId: attribute[0].id });
};

export const removeProjectRequiredAttribute = async (projectId: number, attributeName: string): Promise<void> => {
    const attribute = await db.select().from(humanAttributes).where(eq(humanAttributes.name, attributeName)).limit(1);
    if (attribute.length === 0) {
        throw new Error('Attribute not found');
    }
    await db.delete(projectRequiredAttributes).where(and(
        eq(projectRequiredAttributes.projectId, projectId),
        eq(projectRequiredAttributes.attributeId, attribute[0].id)
    ));
};

export const addProjectInterest = async (projectId: number, interestName: string) => {
    const interest = await db.query.humanInterests.findFirst({ where: eq(humanInterests.name, interestName) });
    if (!interest) {
        throw new Error("Interest not found");
    }
    await db.insert(projectInterests).values({ projectId, interestId: interest.id });
};

export const removeProjectInterest = async (projectId: number, interestName: string) => {
    const interest = await db.query.humanInterests.findFirst({ where: eq(humanInterests.name, interestName) });
    if (interest) {
        await db.delete(projectInterests).where(and(
            eq(projectInterests.projectId, projectId),
            eq(projectInterests.interestId, interest.id)
        ));
    }
};

export const updateProjectStage = async (projectId: number, stage: 'brainstorming' | 'development' | 'done') => {
    const updateData: any = { 
        stage: stage, 
        updatedAt: new Date() 
    };
    
    // Set finishedAt when project is marked as done
    if (stage === 'done') {
        updateData.finishedAt = new Date();
    }
    
    const [updatedProject] = await db.update(projects)
        .set(updateData)
        .where(eq(projects.id, projectId))
        .returning();
    return updatedProject;
};

export const createProjectIdea = async (projectId: number, body: string, authorId: number, type: 'key_questions' | 'focus' | 'resources') => {
    const [newIdea] = await db.insert(projectIdeas).values({ projectId, body, ownedBy: authorId, upvotes: 0, type }).returning();
    return newIdea;
};

export const deleteProjectIdea = async (ideaId: number) => {
    const result = await db.delete(projectIdeas).where(eq(projectIdeas.id, ideaId));
    return (result.rowCount ?? 0) > 0;
};

export const createProjectTask = async (projectId: number, title: string, description: string | undefined, dueDate: string | undefined, creatorId: number) => {
    const [newTask] = await db.insert(project_tasks).values({ projectId, title, description, dueDate: dueDate ? new Date(dueDate) : undefined, creatorId }).returning();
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
    const result = await db.insert(stage_votes).values({
        project_id: projectId,
        user_id: userId,
        stage: stage,
    }).onConflictDoUpdate({
        target: [stage_votes.project_id, stage_votes.user_id],
        set: { stage: stage }
    }).returning();

    return result.length > 0;
};

export const countStageVotes = async (projectId: number, stage: 'development' | 'done') => {
    const result = await db.select({ value: count() }).from(stage_votes).where(
        and(
            eq(stage_votes.project_id, projectId),
            eq(stage_votes.stage, stage)
        )
    );
    return result[0].value;
};

export const countTeamMembers = async (projectId: number) => {
    const project = await getProjectById(projectId);
    if (!project || !project.teamId) return 0;
    const result = await db.select({ value: count() }).from(teamMembers).where(eq(teamMembers.teamId, project.teamId));
    return result[0].value;
}

export const advanceProjectStage = async (projectId: number, newStage: 'development' | 'done') => {
    const [updatedProject] = await db.update(projects).set({ stage: newStage }).where(eq(projects.id, projectId)).returning();
    return updatedProject;
}; 

export const joinProjectTeam = async (projectId: number, userId: number) => {
    const project = await getProjectById(projectId);
    if (!project || !project.teamId) {
        throw new Error("Project or team not found");
    }

    const teamId = project.teamId;

    const existingMember = await db.select()
        .from(teamMembers)
        .where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, userId)))
        .limit(1);

    if (existingMember.length > 0) {
        // User is already a member
        return { success: true, message: "User is already a member of the project team." };
    }

    await db.insert(teamMembers).values({ teamId, userId });
    return { success: true, message: "User successfully joined the project team." };
}; 

/*
* First checks if the user is a member of the project team.
* If not, returns false.
* If so, removes the user from the team and nullifies all tasks created by the user.
*/
export const leaveProjectTeam = async (projectId: number, userId: number) => {
    try {
        const [ { teamId } ] = await db.select({ teamId: projects.teamId })
            .from(projects)
            .where(
                eq(projects.id, projectId)
            )
            .limit(1);

        if (!teamId) {
            throw new Error("Project or team not found");
        }

        const existingMember = await db.select()
            .from(teamMembers)
            .where(
                and(
                    eq(teamMembers.teamId, teamId),
                    eq(teamMembers.userId, userId)
                )
            )
            .limit(1);

        if (existingMember.length === 0) {
            return false;
        }

        await db.delete(teamMembers)
                .where(
                    and(
                        eq(teamMembers.teamId, teamId),
                        eq(teamMembers.userId, userId)
                    )
                );

        const tasks = await db.select()
            .from(project_tasks)
            .where(
                and(
                    eq(project_tasks.creatorId, userId),
                    eq(project_tasks.projectId, projectId)
                )
            );

        if (tasks.length === 0) return true;
        
        await db
            .update(project_tasks)
            .set({
                creatorId: null,
                updatedAt: new Date()
            })
            .where(and(
                eq(project_tasks.creatorId, userId),
                eq(project_tasks.projectId, projectId)
            ));
        return true;
    }
    catch (error: any) {
        return false;
    }
};  

