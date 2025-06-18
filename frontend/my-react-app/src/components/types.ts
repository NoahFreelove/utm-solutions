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
  attributes: {strengths: string[], weaknesses: string[]} | undefined;
}

export type Comment = {
  id: number;
  author: User;
  body: string;
  title: string;
  created_at: Date;
  locked: boolean;
  score: number;
  children: Comment[];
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
  body: string; //(markdown)
  createdAt: Date;
  updatedAt: Date;
  score: number;
  views: number;
};
