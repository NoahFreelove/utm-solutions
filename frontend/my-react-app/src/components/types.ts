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