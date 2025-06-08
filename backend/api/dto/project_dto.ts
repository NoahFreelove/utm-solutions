// This file is reserved for project-related Data Transfer Objects. 

import { z } from 'zod';
import { UserProfileSchema } from './user.dto.js';

// Base schema for a project idea
export const ProjectIdeaSchema = z.object({
    id: z.number(),
    body: z.string(),
    author: UserProfileSchema, // Anonymity will be handled in the controller
    upvotes: z.number(),
});

// Base schema for a project task
export const ProjectTaskSchema = z.object({
    id: z.number(),
    title: z.string(),
    description: z.string().nullable(),
    isDone: z.boolean(),
    creator: UserProfileSchema, // Anonymity will be handled in the controller
});

// Schema for the full project response
export const ProjectResponseSchema = z.object({
    id: z.number(),
    name: z.string(),
    description: z.string().nullable(),
    stage: z.enum(['brainstorming', 'development', 'done']),
    team: z.object({
        id: z.number(),
        name: z.string(),
        revealed: z.boolean(),
    }),
    solutionId: z.number().nullable(),
    categories: z.array(z.string()),
    ideas: z.array(ProjectIdeaSchema),
    tasks: z.array(ProjectTaskSchema),
});

// Schema for creating a new project from a solution
export const PromoteToProjectSchema = z.object({
    solutionId: z.number(),
    name: z.string().min(1, "Project name is required"),
    description: z.string().optional(),
});

// Schema for creating a new project idea
export const CreateProjectIdeaSchema = z.object({
    projectId: z.number(),
    body: z.string().min(1, "Idea body cannot be empty"),
});

// Schema for creating a new project task
export const CreateProjectTaskSchema = z.object({
    projectId: z.number(),
    title: z.string().min(1, "Task title is required"),
    description: z.string().optional(),
});

// Schema for updating a project task
export const UpdateProjectTaskSchema = z.object({
    isDone: z.boolean(),
});

// Schema for voting to change the project stage
export const VoteForStageChangeSchema = z.object({
    projectId: z.number(),
    stage: z.enum(['development', 'done']), // Can only vote to move to these stages
});

export type ProjectIdeaDto = z.infer<typeof ProjectIdeaSchema>;
export type ProjectTaskDto = z.infer<typeof ProjectTaskSchema>;
export type ProjectResponseDto = z.infer<typeof ProjectResponseSchema>;
export type PromoteToProjectDto = z.infer<typeof PromoteToProjectSchema>;
export type CreateProjectIdeaDto = z.infer<typeof CreateProjectIdeaSchema>;
export type CreateProjectTaskDto = z.infer<typeof CreateProjectTaskSchema>;
export type UpdateProjectTaskDto = z.infer<typeof UpdateProjectTaskSchema>;
export type VoteForStageChangeDto = z.infer<typeof VoteForStageChangeSchema>; 