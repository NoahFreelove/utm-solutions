//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * Following.tsx
 * Page displaying posts from users that the current user follows.
 */

import Layout from '@/components/Layout';
import PostList from '@/components/PostList';
import {useEffect, useState} from "react";
import {getFollowingPosts} from "@/lib/api.ts";
import type { Post } from '@/components/types';

/**
 * Following Component
 * Displays posts from followed users with sorting options (recent/top).
 */
export default function Following() {
    const [form, setForm] = useState<"recent" | "top">("recent");
    const tmp = async () => {
        const res: {success: boolean, data: any[], message: string} = await getFollowingPosts(100, 0, form);
        setPosts(res.data);
    }
  const [posts, setPosts] = useState<Post[]>([]);
  
  /**
   * Fetches posts from followed users when sort order changes.
   */
  useEffect(() => {
     tmp()
  }, [form]);
  
  return (
    <Layout>
        <div className="flex justify-center mt-[50px] mb-[20px]">
            <h1 className="text-5xl font-bold">Following</h1>
        </div>
        <div className="flex justify-center mb-[20px]">
            <h4>Find posts from people you follow.</h4>
        </div>
        <div className="flex justify-center mb-[20px]">
            <PostList posts={posts} currentForm={form} onFormChange={(str) => {setForm(str as "recent" | "top");}} allow={["Recent", "Top"]}/>
        </div>

    </Layout>
  );
}
