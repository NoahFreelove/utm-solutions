//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * Explore.tsx
 * Page for exploring posts with tabs for ideas, challenges, and user interests.
 */

import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import PostList from '@/components/PostList';
import { getPosts } from '@/lib/api';
import type { Post } from '@/components/types';

/**
 * Explore Component
 * Displays tabbed interface for exploring different types of posts with sorting options.
 */
export default function Explore() {
  const [activeTab, setActiveTab] = useState<'ideas' | 'challenges' | 'interests'>('ideas');

  const [ideasPosts, setIdeasPosts] = useState<Post[]>([]);
  const [challengesPosts, setChallengesPosts] = useState<Post[]>([]);
  const [interestsPosts, setInterestsPosts] = useState<Post[]>([]);

  const [ideasSort, setIdeasSort] = useState<'recent' | 'top'>('recent');
  const [challengesSort, setChallengesSort] = useState<'recent' | 'top'>('recent');
  const [interestsSort, setInterestsSort] = useState<'recent' | 'top'>('recent');

  const [ideasLoading, setIdeasLoading] = useState(true);
  const [challengesLoading, setChallengesLoading] = useState(true);
  const [interestsLoading, setInterestsLoading] = useState(false);

  /**
   * Fetches posts based on active tab and sort preferences.
   */
  useEffect(() => {
    const fetchPosts = async () => {
      const isIdeas = activeTab === 'ideas';
      const isInterests = activeTab === 'interests';
      const isChallenges = activeTab === 'challenges';

      let type: 'idea' | 'challenge' | 'any' = 'any';
      if (isIdeas) {
        type = 'idea';
      } else if (isChallenges) {
        type = 'challenge';
      }

      const form = isInterests ? 'interests' : isIdeas ? ideasSort : challengesSort;
      const interestSort = isInterests ? interestsSort : undefined;

      const setPosts = isIdeas
        ? setIdeasPosts
        : isInterests
        ? setInterestsPosts
        : setChallengesPosts;
      const setLoading = isIdeas
        ? setIdeasLoading
        : isInterests
        ? setInterestsLoading
        : setChallengesLoading;

      setLoading(true);
      try {
        const res = await getPosts(100, 0, type, form, interestSort);
        if (res.success) {
          setPosts(res.data);
        }
      } catch (error) {
        console.error(`Failed to fetch ${type}s`, error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [activeTab, ideasSort, challengesSort, interestsSort]);

  /**
   * Handles sort order changes for the active tab.
   */
  const handleFormChange = (form: string) => {
    const newSort = form.toLowerCase();
    if (activeTab === 'ideas') {
      setIdeasSort(newSort as 'recent' | 'top');
    } else if (activeTab === 'challenges') {
      setChallengesSort(newSort as 'recent' | 'top');
    } else if (activeTab === 'interests') {
      setInterestsSort(newSort as 'recent' | 'top');
    }
  };

  const currentPosts =
    activeTab === 'ideas'
      ? ideasPosts
      : activeTab === 'interests'
      ? interestsPosts
      : challengesPosts;
  const isLoading =
    activeTab === 'ideas'
      ? ideasLoading
      : activeTab === 'interests'
      ? interestsLoading
      : challengesLoading;
  const currentSort =
    activeTab === 'ideas' ? ideasSort : activeTab === 'interests' ? interestsSort : challengesSort;
  const allowOptions = ['Recent', 'Top'];

  return (
    <Layout>
      <div className="w-full justify-center items-start flex flex-col sssm:px-4 max-ssm:mx-[-13px]">
        <h1 className="text-[36px] font-semibold text-center mb-[19px]">Explore</h1>
        <div className="flex border-b">
          <button
            className={`py-2 px-4 cursor-pointer border-1 border-black rounded-l-md ${
              activeTab === 'ideas' ? 'border-b-2 border-blue-700 text-blue-800' : 'text-black'
            }`}
            onClick={() => setActiveTab('ideas')}
          >
            Ideas
          </button>
          <button
            className={`py-2 px-4 cursor-pointer border-1 border-black ${
              activeTab === 'challenges' ? 'border-b-2 border-blue-700 text-blue-800' : 'text-black'
            }`}
            onClick={() => setActiveTab('challenges')}
          >
            Challenges
          </button>
          <button
            className={`py-2 px-4 max-xxs:mr-[-20px] rounded-r-md cursor-pointer border-1 border-black ${
              activeTab === 'interests' ? 'border-b-2 border-blue-700 text-blue-800' : 'text-black'
            }`}
            onClick={() => setActiveTab('interests')}
          >
            Your Interests
          </button>
        </div>
      </div>

      <div className="mt-4 max-xs:mx-[-13px]">
        {isLoading && currentPosts.length === 0 ? (
          <div className="flex justify-center mt-8">
            <p>Loading posts...</p>
          </div>
        ) : (
          // set min width to be larger
          <div className="flex justify-center md:mr-[30px] lgr:mr-[200px] mt-[70px] mb-[40px]">
            <PostList
              posts={currentPosts}
              allow={allowOptions}
              onFormChange={handleFormChange}
              currentForm={currentSort}
            />
          </div>
        )}
      </div>
    </Layout>
  );
}
