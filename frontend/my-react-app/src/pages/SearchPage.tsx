//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * SearchPage.tsx
 * Search page with tabbed results for ideas, challenges, people, and projects.
 */

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '@/components/Layout';
import { searchAll } from '@/lib/api';
import type { Post } from '@/components/types';
import PostCard from '@/components/PostCard';
import PeopleCard from '@/components/PeopleCard';

type TabKey = 'ideas' | 'challenges' | 'people' | 'projects';

/**
 * SearchPage Component
 * Displays search interface with tabbed results for different content types.
 */
export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<TabKey>('ideas');
  const [ideasResults, setIdeasResults] = useState<Post[]>([]);
  const [challengesResults, setChallengesResults] = useState<Post[]>([]);
  const [peopleResults, setPeopleResults] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [searched, setSearched] = useState<boolean>(false);

  /**
   * Executes search API call and processes results into appropriate format.
   */
  const executeSearch = useCallback(async (searchTerm: string) => {
    if (!searchTerm.trim()) return;
    setQuery(searchTerm);
    setLoading(true);

    const res = await searchAll(searchTerm.trim(), 100, 0);
    if (res.success) {
      const mapPost = (p: any): Post => ({
        id: p.id,
        author: p.author ?? { id: 0, first_name: null, last_name: null, avatarUrl: null, anonAlias: p.author?.anonAlias ?? 'Anonymous', followersCount: 0, followingCount: 0, createdAt: '', email: undefined, language: null, region: null, adminLevel: 0 },
        title: p.title,
        type: p.type,
        isAnonymous: p.author == null || p.author.id == null,
        bodyMd: p.bodyMd ?? '',
        createdAt: p.createdAt ?? new Date().toISOString(),
        updatedAt: p.updatedAt ?? new Date().toISOString(),
        score: p.score ?? 0,
        views: p.views ?? 0,
        commentCount: p.commentCount ?? 0,
        categories: p.categories ?? [],
      });

      setIdeasResults(res.data.ideas.map(mapPost));
      setChallengesResults(res.data.challenges.map(mapPost));
      setPeopleResults(res.data.people);
    }
    setSearched(true);
    setLoading(false);
  }, []);

  /**
   * Handles URL search parameters and executes search on component mount.
   */
  useEffect(() => {
    const queryFromUrl = searchParams.get('query');
    if (queryFromUrl) {
      executeSearch(queryFromUrl);
    }
  }, [searchParams, executeSearch]);

  /**
   * Handles Enter key press in search input.
   */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      executeSearch(query);
    }
  };

  /**
   * Renders content based on active tab and search state.
   */
  const renderTabContent = () => {
    if (loading) {
      return <p className="text-center mt-10">Loading...</p>;
    }
    if (!searched) {
      return <p className="text-center mt-10">Enter a search query to see results.</p>;
    }

    switch (activeTab) {
      case 'ideas':
        return ideasResults.length ? (
          <div className="space-y-4 flex flex-col items-center">
            {ideasResults.map((post) => (
              <PostCard key={`idea-${post.id}`} {...post} />
            ))}
          </div>
        ) : (
          <p className="text-center mt-10">No ideas found.</p>
        );
      case 'challenges':
        return challengesResults.length ? (
          <div className="space-y-4 flex flex-col items-center">
            {challengesResults.map((post) => (
              <PostCard key={`chal-${post.id}`} {...post} />
            ))}
          </div>
        ) : (
          <p className="text-center mt-10">No challenges found.</p>
        );
      case 'people':
        return peopleResults.length ? (
          <div className="space-y-4 flex flex-col items-center">
            {peopleResults.map((user) => (
              <PeopleCard key={`user-${user.id}`} user={user} />
            ))}
          </div>
        ) : (
          <p className="text-center mt-10">No people found.</p>
        );
      case 'projects':
        return <p className="text-center mt-10">Projects coming soon.</p>;
      default:
        return null;
    }
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'ideas', label: 'Ideas' },
    { key: 'challenges', label: 'Challenges' },
    { key: 'people', label: 'People' },
    { key: 'projects', label: 'Projects' },
  ];

  return (
    <Layout>
      <div className="w-full flex flex-col items-center px-4 mt-10">
        <h1 className="text-4xl font-bold mb-6">Search</h1>

        {/* Search input */}
        <div className="w-full max-w-xl mb-8 flex gap-2">
          <input
            type="text"
            placeholder="Search Ideas, Challenges, Projects, and People..."
            className="flex-1 border rounded-lg px-4 py-2 focus:outline-none"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            onClick={() => executeSearch(query)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 cursor-pointer"
          >
            Search
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b mb-6 space-x-4">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              className={`py-2 px-4 cursor-pointer border-b-2 transition-colors ${
                activeTab === tab.key
                  ? 'border-blue-700 text-blue-800'
                  : 'border-transparent text-black'
              }`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="w-full flex justify-center mb-20">
          {renderTabContent()}
        </div>
      </div>
    </Layout>
  );
}
