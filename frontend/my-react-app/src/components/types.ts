//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * types.ts
 * Type definitions for the application including User, Post, Comment, Project, and related interfaces.
 */

'use client';

import type { proCon } from "@/pages/ChallengePage";

export interface User {
  id: string;
  email: string | undefined;
  first_name: string | null;
  last_name: string | null;
  avatarUrl: string | null;
  anonAlias: string | undefined;
  adminLevel: number | undefined;
  followersCount: number;
  followingCount: number;
  createdAt: string;
  language: 'English' | 'French' | null;
  region: string | null;
  attributes: { strengths: string[]; weaknesses: string[] } | undefined;
  interests: string[] | undefined;
  isFollowing?: boolean;
}

export type Comment = {
  id: number;
  author: User;
  bodyMd: string;
  previousBodyMd?: string; // for edit history
  createdAt: string;
  editedAt?: string;
  locked: boolean;
  score: number;
  children: Comment[];
  postId?: number;
  projectId?: number;
  parentId?: number;
  isAnonymous: boolean;
};

export enum PostType {
  IDEA = 'idea',
  CHALLENGE = 'challenge',
}

export type Post = {
  id: number;
  author: User;
  title: string;
  type: PostType;
  isAnonymous: boolean;
  bodyMd: string; //(markdown)
  createdAt: string;
  updatedAt: string;
  score: number;
  views: number;
  commentCount: number;
  categories?: string[];
};

export type proConsType = {
  author: any;
  id: number;
  title: string;
  bodyMd: string;
  type: 'pro' | 'con';
  isAnonymous: boolean;
};

export type Solution = {
  id: number;
  author: User;
  bodyMd: string;
  createdAt: string;
  editedAt: string;
  isAnonymous: boolean;
  prosCons: proCon[];
};
export type Challenge = Post & {
  acceptedSolutionId?: number;
  featured: boolean;
  solutions: Solution[];
};

export enum ProjectStage {
  BRAINSTORMING = 'brainstorming',
  DEVELOPMENT = 'development',
  DONE = 'done',
}

export type Team = {
  id: number;
  name: string;
  description?: string;
  revealed: boolean;
  created_by?: number;
  created_at: string;
  project_id?: number;
  member_count: number;
  members?: User[];
};

export type ProjectTask = {
  id: number;
  project_id: number;
  creator_id?: number;
  title: string;
  description?: string;
  is_done: boolean;
  order_index: number;
  due_date?: string;
  created_at: string;
  updated_at: string;
};

export type ProjectIdea = {
  id: number;
  owned_by?: number;
  project_id: number;
  body: string;
  upvotes: number;
  author?: User;
  type: 'key_questions' | 'focus' | 'resources';
};

export type Project = {
  id: number;
  name: string;
  description: string;
  stage: ProjectStage;
  team: {
    id: number;
    name: string;
    revealed: boolean;
    member_count: number;
  };
  solutionId: number | null;
  categories: string[];
  ideas: ProjectIdea[];
  tasks: any[]; // You might want to define a proper type for tasks
  memberData: { name: string; realName?: string; strengths: string[]; weaknesses: string[] }[]; // Updated type
  isMember: boolean;
  isOwner: boolean;
  interests?: string[];
  requiredAttributes?: string[];
  updated_at: string;
  createdAt?: string; // Added
  finishedAt?: string; // Added
  task_completion_percentage: number;
  idea_count: number;
};

export interface Chatroom {
  id: number;
  projectId: number;
  title: string;
  createdAt: string;
}

export interface ChatMessage {
  id: number;
  chatroomId: number;
  author: User;
  bodyMd: string;
  createdAt: string;
  updatedAt?: string;
  isAnonymous: boolean;
  parentId?: number;
  children: ChatMessage[];
  isFollowing?: boolean;
}
