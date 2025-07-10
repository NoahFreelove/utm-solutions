import z from 'zod';
import {UserProfileSchema} from "./user.dto.js";

export const PromoteToProjectSchema = z.object({
    solutionId: z.number(),
    name: z.string().min(1, "Project name is required"),
    description: z.string().optional(),
}).strict();

export const CreateProjectIdeaSchema = z.object({
    projectId: z.number(),
    body: z.string().min(1, "Idea body cannot be empty"),
}).strict();

export const CreateProjectTaskSchema = z.object({
    projectId: z.number(),
    title: z.string().min(1, "Task title is required"),
    description: z.string().optional(),
}).strict();

export const UpdateProjectTaskSchema = z.object({
    isDone: z.boolean(),
}).strict();

export const VoteForStageChangeSchema = z.object({
    projectId: z.number(),
    stage: z.enum(['development', 'done']), // Can only vote to move to these stages
}).strict();

export const ProjectIdeaSchema = z.object({
    id: z.number(),
    ownedBy: z.number(),
    projectId: z.number(),
    body: z.string(),
    upvotes: z.number(),
});

export const ProjectTaskSchema = z.object({
    id: z.number(),
    projectId: z.number(),
    creator: UserProfileSchema,
    title: z.string(),
    description: z.string().nullable(),
    isDone: z.boolean(),
    orderIndex: z.number(),
    dueDate: z.string().nullable(),
});

export const ProjectResponseSchema = z.object({
    id: z.number(),
    name: z.string(),
    description: z.string().nullable(),
    stage: z.enum(['brainstorming', 'development', 'feedback', 'done']),
    team: z.object({
        id: z.number(),
        name: z.string(),
        description: z.string().nullable(),
        revealed: z.boolean(),
        members: z.array(UserProfileSchema),
    }),
    ideas: z.array(ProjectIdeaSchema),
    tasks: z.array(ProjectTaskSchema),
});



export type PromoteToProjectDto = z.infer<typeof PromoteToProjectSchema>;
export type CreateProjectIdeaDto = z.infer<typeof CreateProjectIdeaSchema>;
export type CreateProjectTaskDto = z.infer<typeof CreateProjectTaskSchema>;
export type UpdateProjectTaskDto = z.infer<typeof UpdateProjectTaskSchema>;
export type VoteForStageChangeDto = z.infer<typeof VoteForStageChangeSchema>;
export type ProjectResponseDto = z.infer<typeof ProjectResponseSchema>; 
