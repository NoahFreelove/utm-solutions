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
        <div className="w-full justify-center items-start flex flex-col px-4">
            <div className="w-full justify-center items-start flex flex-col px-4">
                <h1 className="text-[36px] font-semibold text-center mb-[19px]">
                    Following
                </h1>
            </div>
        </div>
      <div className="flex justify-center mr-[200px] mt-[70px] mb-[40px]">
        <PostList posts={posts}  onFormChange={(str) => {setForm(str as "recent" | "top");}} allow={["New", "Top"]}/>
      </div>
    </Layout>
  );
}
