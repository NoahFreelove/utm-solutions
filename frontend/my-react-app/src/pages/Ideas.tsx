import Layout from '@/components/Layout';
import PostList from '@/components/PostList';
import type { PostCardProps } from '@/components/PostCard';
import {useEffect, useState} from "react";
import {getPosts} from "@/lib/api.ts";

export default function Ideas() {
    const [form, setForm] = useState<"recent" | "top">("recent");
    const tmp = async () => {
        const res: {success: boolean, data: any[], message: string} = await getPosts(100, 0, "idea", form);
        setPosts(res.data);
    }
  const [posts, setPosts] = useState<PostCardProps[]>([]);
  useEffect(() => {
     tmp()
  }, [form]);
  return (
    <Layout>
        <div className="w-full justify-center items-start flex flex-col px-4">
            <h1 className="text-[36px] font-semibold text-center mb-[19px]">
            Ideas
            </h1>
        </div>
      <div className="flex justify-center mr-[200px] mt-[70px] mb-[40px]">
        <PostList posts={posts} allow={["New", "Top"]} onFormChange={(str) => {
            setForm(str as "recent" | "top");
        }}/>
      </div>
    </Layout>
  );
}
