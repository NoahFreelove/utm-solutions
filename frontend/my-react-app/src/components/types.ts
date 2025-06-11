'use client';

export type User = {
  firstName: string;
  lastName: string;
  alias: string;
  isAnonymous: boolean; //when true, only alias is shown
  avatarUrl: string; // or random image URL
};

// @ts-expect-error: Comment type may be recursive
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

// @ts-expect-error: PostType enum may be incomplete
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
