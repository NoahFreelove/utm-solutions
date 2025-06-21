import Layout from '@/components/Layout';
import PostList from '@/components/PostList';
import type { PostCardProps } from '@/components/PostCard';
import {useEffect, useState} from "react";
import {getFollowingPosts} from "@/lib/api.ts";

export default function Following() {
    const [form, setForm] = useState<"recent" | "top">("recent");
    const tmp = async () => {
        const res: {success: boolean, data: any[], message: string} = await getFollowingPosts(100, 0, form);
        setPosts(res.data);
    }
  const [posts, setPosts] = useState<PostCardProps[]>([]);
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
            <PostList posts={posts}  onFormChange={(str) => {setForm(str as "recent" | "top");}} allow={["New", "Top"]}/>
        </div>

    </Layout>
  );
}
