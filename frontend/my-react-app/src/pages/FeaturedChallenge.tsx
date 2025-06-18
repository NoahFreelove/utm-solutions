import Layout from '@/components/Layout';
import PostView from '@/components/PostView';
import type { PostViewProps } from '@/components/PostView';
import ThreadPage from './ThreadPage';
import {useEffect, useState} from 'react';
import {getFeaturedChallenge} from "@/lib/api.ts";


export default function FeaturedChallenge() {
  useEffect(() => {
    getFeaturedChallenge().then((res) => {
      if(res.success) {
        console.log(res.data)
      }
    })
  }, []);

  const [featuredPost, setFeaturedPost] = useState<PostViewProps>();

  return (
    <Layout>
      <div className="flex justify-center mt-[50px] mb-[20px]">
        <h1 className="text-5xl font-bold">Featured Challenge</h1>
      </div>

      {(!featuredPost?
          <div className="flex justify-center mb-[20px]">
           There is no featured challenge at the moment. Please check back later.
          </div>

              :
              <>
                <div className="flex justify-center items-center p-10">
                  <PostView {...featuredPost} />
                </div>
                <ThreadPage/>
              </>

      )}

    </Layout>
  );

}
