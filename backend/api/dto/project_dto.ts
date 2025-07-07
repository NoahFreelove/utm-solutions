import { z } from "zod";
import { UserProfileSchema } from "./user.dto.js";

export const ProjectIdeaSchema = z.object({
  id: z.number(),
  body: z.string(),
  author: UserProfileSchema,
  upvotes: z.number(),
});

export const ProjectTaskSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  isDone: z.boolean(),
  creator: UserProfileSchema,
});

export const ProjectResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  stage: z.enum(["brainstorming", "development", "done"]),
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

export const PromoteToProjectSchema = z.object({
  solutionId: z.number(),
  name: z.string().min(1, "Project name is required"),
  description: z.string().optional(),
});

export const CreateProjectIdeaSchema = z.object({
  projectId: z.number(),
  body: z.string().min(1, "Idea body cannot be empty"),
  type: z.enum(["key_questions", "focus", "challenge"]).default("focus").optional(),
});

export const CreateProjectTaskSchema = z.object({
  projectId: z.number(),
  title: z.string().min(1, "Task title is required"),
  description: z.string().optional(),
});

export const UpdateProjectTaskSchema = z.object({
  isDone: z.boolean(),
});

export const VoteForStageChangeSchema = z.object({
  projectId: z.number(),
  stage: z.enum(["development", "done"]), // Can only vote to move to these stages
});

export const GenerateIdeaBoardSchema = z
  .object({
    projectId: z.number(),
  })
  .strict();

export type ProjectIdeaDto = z.infer<typeof ProjectIdeaSchema>;
export type ProjectTaskDto = z.infer<typeof ProjectTaskSchema>;
export type ProjectResponseDto = z.infer<typeof ProjectResponseSchema>;
export type PromoteToProjectDto = z.infer<typeof PromoteToProjectSchema>;
export type CreateProjectIdeaDto = z.infer<typeof CreateProjectIdeaSchema>;
export type CreateProjectTaskDto = z.infer<typeof CreateProjectTaskSchema>;
export type UpdateProjectTaskDto = z.infer<typeof UpdateProjectTaskSchema>;
export type VoteForStageChangeDto = z.infer<typeof VoteForStageChangeSchema>;
export type GenerateIdeaBoardDto = z.infer<typeof GenerateIdeaBoardSchema>;


