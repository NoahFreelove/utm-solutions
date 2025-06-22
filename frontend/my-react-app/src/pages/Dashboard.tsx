//DISCLAIMER: The featured post aspect of this file was generated partly by AI using Cursor running the model Gemini 2.5 Pro.
import Layout from '@/components/Layout';
import PostCard from '@/components/PostCard';
import {useEffect, useState} from "react";
import type {Challenge} from "@/components/types.ts";
import {getFeaturedChallenge} from "@/lib/api.ts";
import {useNavigate} from "react-router-dom";

export default function Dashboard() {

    const [featuredPost, setFeaturedPost] = useState<Challenge | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        getFeaturedChallenge().then((res) => {
            if (res.success && res.data) {
                setFeaturedPost(res.data);
            }
        });
    }, []);

  return (
    <Layout>
        <div className="w-full flex flex-col items-center font-inter pt-8">
            <h1 className="text-[36px] font-semibold text-center mb-[19px]">
                Dashboard
            </h1>
        </div>
        <div className="flex flex-col items-center gap-8 px-4">
            <div className='w-full max-w-2xl p-6 bg-gradient-to-r from-blue-950 to-indigo-800 rounded-xl shadow-lg'  onClick={() => navigate('/featured')}>
                <h2 className='text-2xl font-bold text-white mb-4'>Featured Challenge</h2>
                {featuredPost&&<div className="flex justify-center items-center p-10">
                    <PostCard {...featuredPost}/>
                </div>}
            </div>
            <h3 className='text-2xl font-bold text-black'>Recommended posts are currently a work in progress!</h3>
            <h5 className='text-black'>When we have posts that you may like - they'll show up here</h5>

        </div>
    </Layout>
  );
}
