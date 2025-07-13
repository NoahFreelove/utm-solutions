//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * PostList.tsx
 * Component that displays a paginated list of posts with filtering options.
 */

import PostCard from './PostCard';
import { useState } from 'react';
import PageController from './PageController';
import PostFilterCategories from './PostFilterCategories';
import type {Post} from "@/components/types.ts";

interface PostListProps {
  posts: Post[];
  onFormChange: (form: string) => void;
  allow: string[] | undefined;
  currentForm: 'recent' | 'top';
}

/**
 * PostList Component
 * Renders paginated posts with filtering controls (4 posts per page).
 */
export default function PostList({ posts, onFormChange, allow, currentForm }: PostListProps) {
  const [pageNum, setPageNum] = useState<number>(0);



  return (
    <div>
      <div className="mb-10">
        <PostFilterCategories onFormChange={onFormChange} allowCategories={allow} currentForm={currentForm} />
      </div>
        {(posts?.length === 0) && (
            <div className="text-center text-black">
                No posts available...
            </div>
        )}
      <div className="space-y-4">
        {posts
          .map((post, key) => (
            <div key={key}>

                <PostCard
                    {...post}
                />

            </div>
          ))
          .slice(pageNum * 4, pageNum * 4 + 4)}
      </div>
      <div className="mt-10 flex justify-center">
        <PageController
          pages={Math.ceil(posts.length / 4)}
          currPage={pageNum}
          setPages={setPageNum}
        />
      </div>
    </div>
  );
}
