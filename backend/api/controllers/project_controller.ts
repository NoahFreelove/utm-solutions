/**
 * @file project_controller.ts
 * @description Controller for handling project-related routes including project creation, management,
 * ideas, tasks, stage transitions, and team interactions. This controller interacts with the database
 * to perform operations related to projects, teams, ideas, tasks, and project interests.
 * It also integrates with OpenAI for idea board generation functionality.
 */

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

/**
 * @function promoteToProjectHandler
 * @description Promotes a solution to a project, creating a new project entry in the database.
 * 
 * @route POST /api/project/promote
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with solution promotion data in body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with newly created project or error message
 */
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

/**
 * @function getProjectHandler
 * @description Retrieves a project by ID, including its team, ideas, tasks, categories, interests, and member data.
 * 
 * @route GET /api/project/:id
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with project ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with project data and related information
 */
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
        return { ...task, creator: creator ? formatUserForProject(creator, isRevealed, isProjectDone) : null };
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

/**
 * @function updateProjectStageHandler
 * @description Override the normal voting mechanism and manually set the project's lifecycle stage (brainstorming → development → done).
 * Only project owners or administrators can perform this action.
 * 
 * @route PATCH /api/project/:id/stage
 * @access Private - Requires authentication and ownership/admin rights
 * 
 * @param {Request} req - Express request object with project ID in params and stage data in body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with updated project or error message
 */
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

/**
 * @function addProjectInterestHandler
 * @description Attaches an interest tag to a project to improve discovery and personalized recommendations.
 * 
 * @route POST /api/project/:id/interests
 * @access Private - Requires authentication and project membership
 * 
 * @param {Request} req - Express request object with project ID in params and interest data in body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with updated list of project interests
 */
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

/**
 * @function removeProjectInterestHandler
 * @description Detach a previously assigned interest from a project.
 * 
 * @route DELETE /api/project/:id/interests
 * @access Private - Requires authentication and project membership
 * 
 * @param {Request} req - Express request object with project ID in params and interest data in body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with updated list of project interests
 */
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

/**
 * @function getInterestsHandler
 * @description Retrieves the list of all predefined human-interest keywords that can be associated with projects and user profiles.
 * 
 * @route GET /api/project/interests
 * @access Public
 * 
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with list of available interest keywords
 */
export const getInterestsHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const interests = await getAllHumanInterests();
        res.status(200).json({ success: true, data: interests });
    } catch (error: any) {
        res.status(500).json({ success: false, message: "Failed to fetch interests" });
    }
};

/**
 * @function createIdeaHandler
 * @description Adds a brainstorming idea (key question, focus area, or resource) to the project's Idea Board.
 * This operation is only allowed during the project's brainstorming phase.
 * 
 * @route POST /api/project/idea/create
 * @access Private - Requires authentication and project membership
 * 
 * @param {Request} req - Express request object with idea creation data in body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with created idea or error message
 */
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

/**
 * @function deleteIdeaHandler
 * @description Permanently removes an existing idea from the project's Idea Board.
 * Only project owners or administrators can delete ideas.
 * 
 * @route DELETE /api/project/idea/:id
 * @access Private - Requires authentication and ownership/admin rights
 * 
 * @param {Request} req - Express request object with idea ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response confirming idea deletion
 */
export const deleteIdeaHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    const params: IdRequestParams| null = tryParse(idRequestParams, req.params, res);
    if (!params) return;
    
    const idea = await getIdeaById(params.id);
    if (!idea) return res.status(404).json({ success: false, message: "Idea not found" });
    if (idea.ownedBy !== req.user.userId && req.user.adminLevel === 0) return res.status(403).json({ success: false, message: "Forbidden" });

    await deleteProjectIdea(params.id);
    return res.status(200).json({ success: true, message: "Idea deleted" });
};

/**
 * @function createTaskHandler
 * @description Adds a task to the project during its development phase.
 * This operation is only allowed during the project's development stage.
 * 
 * @route POST /api/project/task/create
 * @access Private - Requires authentication and project membership
 * 
 * @param {Request} req - Express request object with task creation data in body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with created task or error message
 */
export const createTaskHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    const data = enforceSchema<CreateProjectTaskDto>(CreateProjectTaskSchema, req.body, res);
    if (!data) return;

    const project = await getProjectById(data.projectId);
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });
    if (project.stage !== 'development' && req.user.adminLevel === 0) return res.status(403).json({ success: false, message: "Tasks can only be created during the development phase" });
    
    const newTask = await createProjectTask(data.projectId, data.title, data.description, (data as any).dueDate, req.user.userId);
    return res.status(201).json({ success: true, data: newTask });
};

/**
 * @function updateTaskHandler
 * @description Updates a task's completion status (mark as done/undone).
 * This operation is restricted if the project stage is marked as done.
 * 
 * @route PATCH /api/project/task/:id
 * @access Private - Requires authentication and project membership
 * 
 * @param {Request} req - Express request object with task ID in params and update data in body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with updated task or error message
 */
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

/**
 * @function deleteTaskHandler
 * @description Permanently removes a task from the project.
 * This operation is restricted if the project stage is marked as done.
 * 
 * @route DELETE /api/project/task/:id
 * @access Private - Requires authentication and project membership
 * 
 * @param {Request} req - Express request object with task ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response confirming task deletion or error message
 */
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

/**
 * @function voteForStageChangeHandler
 * @description Records a team member's vote to progress the project to the next lifecycle stage.
 * When a majority of team members vote for advancement, the project automatically moves to the next stage.
 * 
 * @route POST /api/project/vote_stage
 * @access Private - Requires authentication and project membership
 * 
 * @param {Request} req - Express request object with vote data in body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response confirming vote registration and potential stage change
 */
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

/**
 * @function joinProjectHandler
 * @description Adds the authenticated user to a project's team roster, provided they are not already a member.
 * 
 * @route POST /api/project/join
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with join project data in body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response confirming team membership or error message
 */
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
    You are a helpful assistant aiding in the early brainstorming stage of an Ontario Public Service (OPS) collaborative project.

    The project is called: ${name}

    The project is based on this solution:
    ${solution}

    ${description ? `Here is some additional context / a description:\n${description}` : ''}

    Your task is to populate the Idea Board for this project. The board contains three columns:
    1. **Key Questions** – Open-ended, thought-provoking questions to guide problem exploration.
    2. **Focus** – Specific goals or design priorities for the team.
    3. **Resources** – Useful materials, tools, partnerships, or references to help the team succeed.

    Your response should contain **3–6 values per column**, and be returned in this exact format:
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

    Please return only the list in the format specified. No commentary or explanation. Do not forget to comma separate the values.
  `.trim();
};

/**
 * @function generateIdeaBoard
 * @description Uses OpenAI to auto-populate the Idea Board columns (Key Questions, Focus, Resources) based on solution markdown or project description.
 * This helps teams kickstart their brainstorming process with AI-generated suggestions.
 * 
 * @route POST /api/project/ideas/generate
 * @access Private - Requires authentication and project membership
 * 
 * @param {Request} req - Express request object with project data in body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with generated brainstorming prompts
 */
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
    const key_questions = match[1].split(",").map((v) => v.trim());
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

/**
 * @function getProjectsBulkHandler
 * @description Fetches a collection of projects with optional stage filtering and pagination support.
 * Each project is augmented with its associated interest tags.
 * 
 * @route GET /api/project/bulk
 * @access Public
 * 
 * @param {Request} req - Express request object with optional query parameters for filtering and pagination
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response with filtered and paginated project data
 */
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

        const projectsWithExtras = await Promise.all(
            projects.map(async (p) => {
                const interests = await getProjectInterests(p.id);
                const requiredAttributes = await getProjectRequiredAttributes(p.id);
                return { ...p, interests, requiredAttributes};
            })
        );

        return res.status(200).json({ success: true, data: projectsWithExtras});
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