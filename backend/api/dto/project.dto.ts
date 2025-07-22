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
  dueDate: z.string().datetime().nullable(),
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
  isMember: z.boolean(),
  interests: z.array(z.string()).optional(),
  requiredAttributes: z.array(z.string()).optional(),
});

export const PromoteToProjectSchema = z.object({
  solutionId: z.number(),
  name: z.string().min(1, "Project name is required"),
  description: z.string().optional(),
});

export const CreateProjectIdeaSchema = z.object({
  projectId: z.number(),
  body: z.string().min(1, "Idea body cannot be empty"),
  type: z.enum(["key_questions", "focus", "resources"]).default("focus").optional(),
});

export const CreateProjectTaskSchema = z.object({
  projectId: z.number(),
  title: z.string().min(1, "Task title is required"),
  description: z.string().optional(),
  dueDate: z.string().datetime().optional(),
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

export const JoinProjectSchema = z.object({
  projectId: z.number(),
});

export const UpdateProjectStageSchema = z.object({
  stage: z.enum(["brainstorming", "development", "done"]),
});

export const ManageProjectInterestSchema = z.object({
    interestName: z.string().min(1, "Interest name is required"),
});

export type ManageProjectInterestDto = z.infer<typeof ManageProjectInterestSchema>;

export const ManageProjectAttributeSchema = z.object({
    attributeName: z.string().min(1, "Attribute name is required"),
});

export type ManageProjectAttributeDto = z.infer<typeof ManageProjectAttributeSchema>;

export type ProjectIdeaDto = z.infer<typeof ProjectIdeaSchema>;
export type ProjectTaskDto = z.infer<typeof ProjectTaskSchema>;
export type ProjectResponseDto = z.infer<typeof ProjectResponseSchema>;
export type PromoteToProjectDto = z.infer<typeof PromoteToProjectSchema>;
export type CreateProjectIdeaDto = z.infer<typeof CreateProjectIdeaSchema>;
export type CreateProjectTaskDto = z.infer<typeof CreateProjectTaskSchema>;
export type UpdateProjectTaskDto = z.infer<typeof UpdateProjectTaskSchema>;
export type VoteForStageChangeDto = z.infer<typeof VoteForStageChangeSchema>;
export type GenerateIdeaBoardDto = z.infer<typeof GenerateIdeaBoardSchema>;
export type JoinProjectDto = z.infer<typeof JoinProjectSchema>;
export type UpdateProjectStageDto = z.infer<typeof UpdateProjectStageSchema>;


