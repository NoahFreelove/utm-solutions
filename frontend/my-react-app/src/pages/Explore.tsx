import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import PostList from '@/components/PostList';
import { getPosts } from '@/lib/api';
import type { Post } from '@/components/types';


export default function Explore() {
  const [activeTab, setActiveTab] = useState<'ideas' | 'challenges'>('ideas');

  const [ideasPosts, setIdeasPosts] = useState<Post[]>([]);
  const [challengesPosts, setChallengesPosts] = useState<Post[]>([]);

  const [ideasForm, setIdeasForm] = useState<'recent' | 'top'>('recent');
  const [challengesForm, setChallengesForm] = useState<'recent' | 'top'>('recent');

  const [ideasLoading, setIdeasLoading] = useState(true);
  const [challengesLoading, setChallengesLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      const isIdeas = activeTab === 'ideas';
      const type = isIdeas ? 'idea' : 'challenge';
      const form = isIdeas ? ideasForm : challengesForm;
      const setPosts = isIdeas ? setIdeasPosts : setChallengesPosts;
      const setLoading = isIdeas ? setIdeasLoading : setChallengesLoading;

      setLoading(true);
      try {
        const res = await getPosts(100, 0, type, form);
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
  }, [activeTab, ideasForm, challengesForm]);

  const handleFormChange = (form: string) => {
    const newForm = form.toLowerCase() as 'recent' | 'top';
    if (activeTab === 'ideas') {
      setIdeasForm(newForm);
    } else {
      setChallengesForm(newForm);
    }
  };

  const currentPosts = activeTab === 'ideas' ? ideasPosts : challengesPosts;
  const isLoading = activeTab === 'ideas' ? ideasLoading : challengesLoading;

  return (
    <Layout>
      <div className="w-full justify-center items-start flex flex-col px-4">
        <h1 className="text-[36px] font-semibold text-center mb-[19px]">
          Explore
        </h1>
        <div className="flex border-b">
          <button
            className={`py-2 px-4 cursor-pointer border-1 border-black ${
              activeTab === 'ideas'
                ? 'border-b-2 border-blue-700 text-blue-800'
                : 'text-black'
            }`}
            onClick={() => setActiveTab('ideas')}
          >
            Ideas
          </button>
          <button
            className={`py-2 px-4 cursor-pointer border-1 border-black ${
              activeTab === 'challenges'
                ? 'border-b-2 border-blue-700 text-blue-800'
                : 'text-black'
            }`}
            onClick={() => setActiveTab('challenges')}
          >
            Challenges
          </button>
        </div>
      </div>

      <div className="mt-4">
        {isLoading && currentPosts.length === 0 ? (
          <div className="flex justify-center mt-8">
            <p>Loading posts...</p>
          </div>
        ) : (
          // set min width to be larger
          <div className="flex justify-center mr-[200px] mt-[70px] mb-[40px] min-w-[500px]">
          <PostList
            posts={currentPosts}
            allow={['New', 'Top']}
            onFormChange={handleFormChange}
          />
          </div>
        )}
      </div>
    </Layout>
  );
} 