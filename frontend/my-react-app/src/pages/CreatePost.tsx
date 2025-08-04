//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * CreatePost.tsx
 * Page for creating new posts or challenges with responsive guidelines sidebar.
 */

'use client';
import PostCreation from '../components/PostCreation.tsx';
import Guidelines from '../assets/Guidelines.tsx';
import Layout from '@/components/Layout';

/**
 * CreatePost Component
 * Renders post creation page with responsive layout showing guidelines.
 */
export default function CreatePost() {
  return (
    <Layout>
      <div className="w-full justify-center items-start flex flex-col px-4">
        <div className="w-full flex flex-col items-center font-inter py-8">
          <h1 className="text-[36px] font-semibold text-center mb-[19px]">
            Post an Idea or Challenge
          </h1>
        </div>
        <div className="block lg:hidden">
          <Guidelines />
        </div>
        <div className="flex flex-col lg:flex-row justify-center w-full gap-4 lgsr:gap-8">
          <PostCreation />
          <div className="hidden lg:block">
            <Guidelines />
          </div>
        </div>
      </div>
    </Layout>
  );
}
