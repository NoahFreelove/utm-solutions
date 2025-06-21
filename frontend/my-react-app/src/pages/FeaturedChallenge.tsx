import Layout from '@/components/Layout';
import PostView from '@/components/PostView';
import { useEffect, useState } from 'react';
import { getFeaturedChallenge } from '@/lib/api.ts';
import { type Challenge } from '@/components/types';
import ThreadView from "@/components/ThreadView.tsx";

export default function FeaturedChallenge() {
  const [featuredPost, setFeaturedPost] = useState<Challenge | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getFeaturedChallenge().then((res) => {
      if (res.success && res.data) {
        setFeaturedPost(res.data);
      }
      setLoading(false);
    });
  }, []);

  return (
    <Layout>
      <div className="flex justify-center mt-[50px] mb-[20px]">
        <h1 className="text-5xl font-bold">Featured Challenge</h1>
      </div>

      {loading ? (
        <div className="flex justify-center mb-[20px]">Loading...</div>
      ) : !featuredPost ? (
        <div className="flex justify-center mb-[20px]">
          There is no featured challenge at the moment. Please check back later.
        </div>
      ) : (
        <>
          <div className="flex justify-center items-center p-10 ">
            <PostView post={featuredPost} showReportButton={false} minWidth={"min-w-[500px]"}/>
          </div>
          {featuredPost &&           <div className="flex justify-center items-center p-10 ">

          <div className="mt-8">
              <h2 className="text-2xl font-bold mb-4">Discussion</h2>
              <ThreadView id={featuredPost.id} type="post" />
            </div>
          </div>}
        </>
      )}
    </Layout>
  );
}
