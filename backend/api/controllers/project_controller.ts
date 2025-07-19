import { NextFunction, Request, Response, RequestHandler } from "express";

import {enforceSchema, IdRequestParams, idRequestParams, tryParse} from "../dto/common.dto.js";
import {
    promoteSolutionToProject, createProjectIdea, deleteProjectIdea,
    createProjectTask, updateProjectTaskStatus, deleteTask,
    recordStageVote, countStageVotes, countTeamMembers, advanceProjectStage,
    joinProjectTeam,
    updateProjectStage,
    addProjectInterest,
    removeProjectInterest,
    getProjectInterests as getProjectInterestsFromDb,
    getAllHumanInterests,
    getAllHumanAttributes,
    addProjectRequiredAttribute,
    removeProjectRequiredAttribute,
    getProjectRequiredAttributes as getProjectRequiredAttributesFromDb,
    leaveProjectTeam,
} from "../db/actions/project_actions.js";
import {
    getProjectById, getProjectIdeas, getProjectTasks,
    getProjectCategories, getTeamByProjectId, getIdeaById, getTaskById, getTeamMembers,
    getProjectsBulk,
    getProjectInterests,
    getProjectRequiredAttributes,
} from "../db/queries/project_queries.js";
import { getUserAttributes, getUserById } from "../db/queries/user_queries.js";
import { UserProfileResponseDto } from "../dto/user.dto.js";
import {
    CreateProjectIdeaDto,
    CreateProjectIdeaSchema,
    CreateProjectTaskDto,
    CreateProjectTaskSchema,
    PromoteToProjectDto,
    PromoteToProjectSchema,
    UpdateProjectTaskDto,
    UpdateProjectTaskSchema,
    VoteForStageChangeDto,
    VoteForStageChangeSchema,
    GenerateIdeaBoardDto,
    GenerateIdeaBoardSchema,
    JoinProjectDto,
    JoinProjectSchema,
    UpdateProjectStageSchema,
    UpdateProjectStageDto,
    ManageProjectInterestSchema,
    ManageProjectInterestDto,
    ManageProjectAttributeSchema,
    ManageProjectAttributeDto,
} from "../dto/project.dto.js";
import { notifyUserProjectIdea, notifyUserTaskUpdate } from "./notifications_controller.js";
import { getGptResponse } from "../services/openai_service.js";
import { getSolutionById } from "../db/queries/solution_queries.js";
import { getPostById } from "../db/queries/post_queries.js";

const formatUserForProject = (user: any, isRevealed: boolean, isProjectDone: boolean = false): UserProfileResponseDto => {
    // If project is done, always reveal names regardless of team settings
    if (isProjectDone || isRevealed) {
        return {
            id: user.id,
            first_name: user.first_name,
            last_name: user.last_name,
            avatarUrl: user.avatarUrl,
        };
    }
    return {
        id: user.id,
        first_name: null,
        last_name: null,
        avatarUrl: null,
        anonAlias: user.anonAlias,
    };
};

export const promoteToProjectHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    const data = enforceSchema<PromoteToProjectDto>(PromoteToProjectSchema, req.body, res);
    if (!data) return;

    try {
        const newProject = await promoteSolutionToProject(data.solutionId, data.name, data.description, req.user.userId, req.user.adminLevel);
        return res.status(201).json({ success: true, data: newProject });
    } catch (error: any) {
        return res.status(400).json({ success: false, message: error.message });
    }
};

export const getProjectHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    const params = tryParse(idRequestParams, req.params, res);
    if (!params) return;

    const project = await getProjectById((params as any).id);
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });

    const team = await getTeamByProjectId((params as any).id);
    if (!team) return res.status(404).json({ success: false, message: "Team not found for project" });

    const isRevealed = team.revealed ?? false;
    const isProjectDone = project.stage === 'done';

    const ideasRaw = await getProjectIdeas((params as any).id);
    const ideas = await Promise.all(ideasRaw.map(async (idea) => {
        const author = await getUserById(idea.ownedBy);
        return { ...idea, author: formatUserForProject(author, isRevealed, isProjectDone) };
    }));

    const tasksRaw = await getProjectTasks((params as any).id);
    const tasks = await Promise.all(tasksRaw.map(async (task) => {
        const creator = task.creatorId ? await getUserById(task.creatorId) : null;
        return { ...task, creator: formatUserForProject(creator, isRevealed, isProjectDone) };
    }));

    const categories = await getProjectCategories((params as any).id);
    const interests = await getProjectInterests((params as any).id);
    const requiredAttributes = await getProjectRequiredAttributes((params as any).id);
    const memberIDs = await getTeamMembers(team.id);
    const teamWithMemberCount = { ...team, member_count: memberIDs.length };
    let memberData: { name: string; realName?: string; strengths: string[]; weaknesses: string[] }[] = [];
    for (const memberID of memberIDs) {
      const user = await getUserById(memberID);
      const userAttributes = await getUserAttributes(Number(memberID))
      if (user) {
        memberData.push({
          name: isProjectDone ? `${user.first_name} ${user.last_name}` : user.anonAlias,
          realName: isProjectDone ? `${user.first_name} ${user.last_name}` : undefined,
          strengths: userAttributes.strengths,
          weaknesses: userAttributes.weaknesses
        })
      }
    }

    const isMember = memberIDs.includes(req.user.userId);
    let isOwner = false;
    if (project.solutionId) {
        const solution = await getSolutionById(project.solutionId);
        if (solution) {
            const post = await getPostById(solution.challengeId);
            if (post && post.authorId === req.user.userId) {
                isOwner = true;
            }
        }
    }

    // SECURITY: Double-check and sanitize response to ensure no real names leak if project is not done
    const sanitizedMemberData = memberData.map(member => ({
        name: isProjectDone ? member.name : member.name, // This will be anonymous alias if not done
        realName: isProjectDone ? member.realName : undefined, // Force undefined if not done
        strengths: member.strengths,
        weaknesses: member.weaknesses
    }));

    // SECURITY: Sanitize ideas and tasks to ensure no real names in author/creator fields
    const sanitizedIdeas = ideas.map(idea => ({
        ...idea,
        author: {
            ...idea.author,
            first_name: isProjectDone ? idea.author.first_name : null,
            last_name: isProjectDone ? idea.author.last_name : null,
        }
    }));

    const sanitizedTasks = tasks.map(task => ({
        ...task,
        creator: task.creator ? {
            ...task.creator,
            first_name: isProjectDone ? task.creator.first_name : null,
            last_name: isProjectDone ? task.creator.last_name : null,
        } : null
    }));

    return res.status(200).json({
        success: true,
        data: { 
            ...project, 
            team: teamWithMemberCount, 
            ideas: sanitizedIdeas, 
            tasks: sanitizedTasks, 
            categories, 
            memberData: sanitizedMemberData, 
            isMember, 
            isOwner, 
            interests, 
            requiredAttributes 
        }
    });
};

export const updateProjectStageHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    const params = tryParse(idRequestParams, req.params, res);
    if (!params) return;

    const data = enforceSchema<UpdateProjectStageDto>(UpdateProjectStageSchema, req.body, res);
    if (!data) return;

    const projectId = (params as IdRequestParams).id;
    const project = await getProjectById(projectId);
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });

    // Check if project is already done - if so, prevent any status changes
    if (project.stage === 'done') {
        return res.status(403).json({ 
            success: false, 
            message: "Project status cannot be changed once it has been marked as done." 
        });
    }

    // Authorization check
    let isOwner = false;
    if (project.solutionId) {
        const solution = await getSolutionById(project.solutionId);
        if (solution) {
            const post = await getPostById(solution.challengeId);
            if (post && post.authorId === req.user.userId) {
                isOwner = true;
            }
        }
    }

    if (!isOwner && req.user.adminLevel === 0) {
        return res.status(403).json({ success: false, message: "Forbidden: Only the project owner can change the stage." });
    }

    const updatedProject = await updateProjectStage(projectId, data.stage);
    return res.status(200).json({ success: true, data: updatedProject });
};

export const addProjectInterestHandler = async (req: Request, res: Response, next: NextFunction) => {
    const params = tryParse(idRequestParams, req.params, res);
    if (!params) return;
    const data = enforceSchema<ManageProjectInterestDto>(ManageProjectInterestSchema, req.body, res);
    if (!data) return;

    try {
        await addProjectInterest((params as any).id, data.interestName);
        const interests = await getProjectInterestsFromDb((params as any).id);
        res.status(200).json({ success: true, interests });
    } catch (error: any) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const removeProjectInterestHandler = async (req: Request, res: Response, next: NextFunction) => {
    const params = tryParse(idRequestParams, req.params, res);
    if (!params) return;
    const data = enforceSchema<ManageProjectInterestDto>(ManageProjectInterestSchema, req.body, res);
    if (!data) return;

    try {
        await removeProjectInterest((params as any).id, data.interestName);
        const interests = await getProjectInterestsFromDb((params as any).id);
        res.status(200).json({ success: true, interests });
    } catch (error: any) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const getInterestsHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const interests = await getAllHumanInterests();
        res.status(200).json({ success: true, data: interests });
    } catch (error: any) {
        res.status(500).json({ success: false, message: "Failed to fetch interests" });
    }
};

export const createIdeaHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {

    const data = enforceSchema<CreateProjectIdeaDto>(CreateProjectIdeaSchema, req.body, res);
    if (!data) return;
    
    const project = await getProjectById(data.projectId);
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });
    if (project.stage !== 'brainstorming' && req.user.adminLevel === 0) return res.status(403).json({ success: false, message: "Ideas can only be created during the brainstorming phase" });
    const newIdea = await createProjectIdea(data.projectId, data.body, req.user.userId, data.type || 'focus' );
    res.status(201).json({ success: true, data: newIdea });
    return notifyUserProjectIdea(data.projectId, req.user.userId);
};

export const deleteIdeaHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    const params: IdRequestParams| null = tryParse(idRequestParams, req.params, res);
    if (!params) return;
    
    const idea = await getIdeaById(params.id);
    if (!idea) return res.status(404).json({ success: false, message: "Idea not found" });
    if (idea.ownedBy !== req.user.userId && req.user.adminLevel === 0) return res.status(403).json({ success: false, message: "Forbidden" });

    await deleteProjectIdea(params.id);
    return res.status(200).json({ success: true, message: "Idea deleted" });
};

export const createTaskHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    const data = enforceSchema<CreateProjectTaskDto>(CreateProjectTaskSchema, req.body, res);
    if (!data) return;

    const project = await getProjectById(data.projectId);
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });
    if (project.stage !== 'development' && req.user.adminLevel === 0) return res.status(403).json({ success: false, message: "Tasks can only be created during the development phase" });
    
    const newTask = await createProjectTask(data.projectId, data.title, data.description, (data as any).dueDate, req.user.userId);
    return res.status(201).json({ success: true, data: newTask });
};

export const updateTaskHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    const params = tryParse(idRequestParams, req.params, res);
    if (!params) return;

    const data = enforceSchema<UpdateProjectTaskDto>(UpdateProjectTaskSchema, req.body, res);
    if (!data) return;

    const task = await getTaskById((params as any).id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });

    const project = await getProjectById(task.projectId);
    if (project?.stage === 'done' && req.user.adminLevel === 0) return res.status(403).json({ success: false, message: "Tasks cannot be updated when the project is done" });

    const updatedTask = await updateProjectTaskStatus((params as any).id, data.isDone);
    res.status(200).json({ success: true, data: updatedTask });
    return notifyUserTaskUpdate((params as any).id, task.projectId, req.user.userId);
};

export const deleteTaskHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    const params = tryParse(idRequestParams, req.params, res);
    if (!params) return;

    const task = await getTaskById((params as any).id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    if (task.creatorId !== req.user.userId && req.user.adminLevel === 0) return res.status(403).json({ success: false, message: "Forbidden" });

    const project = await getProjectById(task.projectId);
    if (project?.stage === 'done' && req.user.adminLevel === 0) return res.status(403).json({ success: false, message: "Tasks cannot be deleted when the project is done" });

    await deleteTask((params as any).id);
    return res.status(200).json({ success: true, message: "Task deleted" });
};

export const voteForStageChangeHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    const data = enforceSchema<VoteForStageChangeDto>(VoteForStageChangeSchema, req.body, res);
    if (!data) return;
    const project = await getProjectById(data.projectId);
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });

    if (project.stage === 'done' && req.user.adminLevel === 0) return res.status(403).json({ success: false, message: "Project is already done" });
    if (project.stage === 'brainstorming' && data.stage !== 'development' && req.user.adminLevel === 0) return res.status(403).json({ success: false, message: "Invalid stage transition" });
    if (project.stage === 'development' && data.stage !== 'done' && req.user.adminLevel === 0) return res.status(403).json({ success: false, message: "Invalid stage transition" });

    await recordStageVote(data.projectId, req.user.userId, data.stage);

    const totalMembers = await countTeamMembers(data.projectId);
    const votes = await countStageVotes(data.projectId, data.stage);

    if (votes / totalMembers > 0.5) {
        await advanceProjectStage(data.projectId, data.stage);
        return res.status(200).json({ success: true, message: `Project advanced to ${data.stage} stage` });
    }

    return res.status(200).json({ success: true, message: "Vote recorded" });
}; 

export const joinProjectHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    const data = enforceSchema<JoinProjectDto>(JoinProjectSchema, req.body, res);
    if (!data) return;

    try {
        const result = await joinProjectTeam(data.projectId, req.user.userId);
        return res.status(200).json(result);
    } catch (error: any) {
        return res.status(400).json({ success: false, message: error.message });
    }
};

const createPromptForIdeaBoard = (name: string, description: string, solution: string): string => {
  return `
    You are a helpful assistant helping in the early brainstorming stage of an Ontario Public Service (OPS) interdisciplinary collaborative project.

    The project is called: ${name}

    The project is based on this solution:
    ${solution}

    ${description ? `Here is some additional context / a description:\n${description}` : ''}

    Your task is to populate the Idea Board for this project. The board contains three columns:
    1. **Key Questions** - Open-ended, thought-provoking questions to guide problem exploration.
    2. **Focus** - Specific goals or design priorities for the team.
    3. **Resources** - Useful materials, tools, partnerships, or references to help the team succeed.

    Your response should contain *3-6 values per column*, and be returned in this exact format:
    Key Questions: value1, value2, value3
    Focus: value1, value2, value3
    Resources: value1, value2, value3

    Important DOs:
    - Phrase Key Questions starting with "How might we...", "What if...", or "In what ways..."
    - Use short, clear, and relevant phrases for Focus and Resources
    - Tailor all content to the OPS and public service context
    - Be concise: each item should be no more than 12 words

    Important DON'Ts:
    - Do NOT repeat ideas across columns
    - Do NOT include paragraphs or full sentences
    - Do NOT use emojis, slang, or vague phrases like "be better"
    - Do NOT add placeholder values like "X resource"

    Output your response in this exact format:
    Key Questions: [comma-separated list of 3-6 values]\nFocus: [comma-separated list of 3-6 values]\nResources: [comma-separated list of 3-6 values]

    Since the response requires only a list of comma separated values, do not include any additional commas in individual values. For example, do not write "value1 (eg. this, that etc.), value2, value3".

    Please return only the list in the format specified. No commentary or explanation. Do not forget to comma separate the values. 
  `.trim();
};

export const generateIdeaBoard = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<any> => {
  const data = enforceSchema<GenerateIdeaBoardDto>(
    GenerateIdeaBoardSchema,
    req.body,
    res,
  );
  if (!data) return;
  const project = await getProjectById(data.projectId);
  if (!project) return res.status(404).json({ success: false, message: "Project not found" });
  let prompt = "";
  if(project.description === null && project.solutionId === null){
    return res.status(400).json({ success: false, message: "There isn't enough information to generate an idea board" });
  }else if (project.description !== null){
    prompt = createPromptForIdeaBoard(
      project.name,
      project.description ?? "",
      "",
    );
  }else if (project.solutionId !== null){
    const solution = await getSolutionById(project.solutionId!);
    prompt = createPromptForIdeaBoard(
      project.name,
      "",
      solution?.bodyMd ?? "",
    );
  }
  const rawResponse = await getGptResponse(prompt);

    const regex = /Key Questions:\s*([\s\S]+?)\s*Focus:\s*([\s\S]+?)\s*Resources:\s*([\s\S]+)/i;
    const match = rawResponse?.match(regex);

  if (match) {
    let key_questions = match[1].split(",").map((v) => v.trim());

    // If splitting by commas doesn't give multiple elements try splitting by question marks then pushing
    // the question mark back on to the end of each element
    if (key_questions.length <= 1) {
      key_questions = match[1].split("?").filter((v) => v.trim()).map((v) => v.trim() + "?");
    }
    const focus = match[2].split(",").map((v) => v.trim());
    const resources = match[3].split(",").map((v) => v.trim());

    return res
      .status(200)
      .json({ success: true, data: { key_questions, focus, resources } });
  }
  return res
    .status(400)
    .json({ success: false, message: "Invalid response format" });
};

export const getProjectsBulkHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
        const skip = req.query.skip ? parseInt(req.query.skip as string, 10) : 0;
        const stageParam = req.query.stage as string | undefined;
        const validStages = ['brainstorming', 'development', 'done'];
        const stage = stageParam && validStages.includes(stageParam) ? stageParam as any : undefined;

        const projects = await getProjectsBulk(limit, skip, stage);

        const projectsWithInterests = await Promise.all(projects.map(async (p) => {
            const interests = await getProjectInterests(p.id);
            return { ...p, interests };
        }));

        return res.status(200).json({ success: true, data: projectsWithInterests });
    } catch (error) {
        next(error);
    }
};

export const getAttributesHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const attributes = await getAllHumanAttributes();
        res.status(200).json({ success: true, data: attributes });
    } catch (error: any) {
        res.status(500).json({ success: false, message: "Failed to fetch attributes" });
    }
};

export const addProjectAttributeHandler = async (req: Request, res: Response, next: NextFunction) => {
    const params = tryParse(idRequestParams, req.params, res);
    if (!params) return;
    const data = enforceSchema<ManageProjectAttributeDto>(ManageProjectAttributeSchema, req.body, res);
    if (!data) return;

    try {
        await addProjectRequiredAttribute((params as any).id, data.attributeName);
        const requiredAttributes = await getProjectRequiredAttributesFromDb((params as any).id);
        res.status(200).json({ success: true, requiredAttributes });
    } catch (error: any) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const removeProjectAttributeHandler = async (req: Request, res: Response, next: NextFunction) => {
    const params = tryParse(idRequestParams, req.params, res);
    if (!params) return;
    const data = enforceSchema<ManageProjectAttributeDto>(ManageProjectAttributeSchema, req.body, res);
    if (!data) return;

    try {
        await removeProjectRequiredAttribute((params as any).id, data.attributeName);
        const requiredAttributes = await getProjectRequiredAttributesFromDb((params as any).id);
        res.status(200).json({ success: true, requiredAttributes });
    } catch (error: any) {
        res.status(400).json({ success: false, message: error.message });
    }
};


export const leaveProjectHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const params: IdRequestParams| null = tryParse(idRequestParams, req.params, res);
        if (!params) return;
        const user = req.user;

        const project = await getProjectById(params.id);
        if (!project) {
            return res.status(404).json({ success: false, message: "Project not found" });
        }
        let isOwner = false;
        if (project.solutionId) {
            const solution = await getSolutionById(project.solutionId);
            if (solution) {
                const post = await getPostById(solution.challengeId);
                if (post && post.authorId === req.user.userId) {
                    isOwner = true;
                }
            }
        }

        if (isOwner) {
            return res.status(400).json({ success: false, message: "You cannot leave a project you own" });
        }
    
        const leaveTeamResult = await leaveProjectTeam(params.id, user.userId);
        if (!leaveTeamResult) {
            return res.status(400).json({ success: false, message: "Failed to leave project team" });
        }
    
        res.status(200).json({ success: true });
    } catch (error: any) {
        next(error);
    }
};