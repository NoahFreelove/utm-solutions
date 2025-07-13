'use client';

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
  language: "English" | "French" | null;
  region: string | null;
  attributes: {strengths: string[], weaknesses: string[]} | undefined;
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
export type Solution = {
    id: number;
    author: User;
    bodyMd: string;
    createdAt: string;
    editedAt: string;
    isAnonymous: boolean;
}
export type Challenge = Post & {
    acceptedSolutionId?: number;
    featured: boolean;
    solutions: Solution[];

    };

export enum ProjectStage {
  BRAINSTORMING = 'brainstorming',
  DEVELOPMENT = 'development',
  DONE = 'done'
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
  team_id?: number;
  solution_id?: number;
  name: string;
  description?: string;
  stage: ProjectStage;
  updated_at: string;
  team?: Team;
  tasks?: ProjectTask[];
  ideas?: ProjectIdea[];
  task_completion_percentage: number;
  idea_count: number;
  isMember?: boolean;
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