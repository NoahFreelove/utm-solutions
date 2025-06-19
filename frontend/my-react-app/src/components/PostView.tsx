import {
  EllipsisHorizontalIcon,
  HeartIcon,
  ArrowUpIcon,
  ArrowDownIcon,
} from '@heroicons/react/24/solid';

import { useState } from 'react';
import { type Post } from './types';
import MarkdownRenderer from './MarkdownRenderer';


export type PostViewProps = {
  post: Post;
  onVoteChange?: (newVoteCount: number) => void;
  showReportButton?: boolean;
};

export default function PostView({
  post,
  onVoteChange,
    showReportButton = true,
}: PostViewProps) {
  const { author, createdAt, title, bodyMd, categories, score, isAnonymous } =
    post;

  const authorName = isAnonymous
    ? author.anonAlias || 'Anonymous'
    : `${author.first_name || ''} ${author.last_name || ''}`.trim() || 'User';

  const authorAvatarUrl =
    !isAnonymous && author.avatarUrl
      ? author.avatarUrl
      : 'https://via.placeholder.com/40';

  const [currentVoteCount, setCurrentVoteCount] = useState(score);
  const [userVote, setUserVote] = useState<'up' | 'down' | null>(null);

  const handleUpvote = () => {
    let newVoteCount = currentVoteCount;
    let newUserVote: 'up' | 'down' | null = null;

    if (userVote === 'up') {
      // Remove upvote
      newVoteCount = currentVoteCount - 1;
      newUserVote = null;
    } else if (userVote === 'down') {
      // Change from downvote to upvote
      newVoteCount = currentVoteCount + 2;
      newUserVote = 'up';
    } else {
      // Add upvote
      newVoteCount = currentVoteCount + 1;
      newUserVote = 'up';
    }

    setCurrentVoteCount(newVoteCount);
    setUserVote(newUserVote);
    onVoteChange?.(newVoteCount);
  };

  const handleDownvote = () => {
    let newVoteCount = currentVoteCount;
    let newUserVote: 'up' | 'down' | null = null;

    if (userVote === 'down') {
      // Remove downvote
      newVoteCount = currentVoteCount + 1;
      newUserVote = null;
    } else if (userVote === 'up') {
      // Change from upvote to downvote
      newVoteCount = currentVoteCount - 2;
      newUserVote = 'down';
    } else {
      // Add downvote
      newVoteCount = currentVoteCount - 1;
      newUserVote = 'down';
    }

    setCurrentVoteCount(newVoteCount);
    setUserVote(newUserVote);
    onVoteChange?.(newVoteCount);
  };

  return (
    <div className="mx-auto p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="flex items-center space-x-3">
          <img
            src={authorAvatarUrl}
            alt={authorName}
            className="w-10 h-10 rounded-full object-cover"
          />
          <div>
            <p className="text-sm font-medium text-gray-800">@{authorName}</p>
            <p className="text-xs text-gray-500">
              {new Date(createdAt).toLocaleString()}
            </p>
          </div>
        </div>
        <button className="text-gray-400 hover:text-gray-600">
          <EllipsisHorizontalIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Title */}
      <h1 className="mt-4 text-xl font-bold text-gray-900">{title}</h1>

      {/* Body */}
      <div className="mt-4 text-gray-800 text-sm space-y-3">
        <MarkdownRenderer content={bodyMd} />
      </div>

      {/* Tags */}
      <div className="mt-5 flex flex-wrap gap-2">
        {categories?.map((tag, index) => (
          <span
            key={index}
            className={`text-xs px-3 py-1 rounded-full ${
              tag === 'Featured Challenge'
                ? 'bg-green-100 text-green-800 font-semibold'
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Footer */}
      <div className="mt-6 flex justify-between items-center text-sm text-gray-500">
        {showReportButton && <button className="border border-gray-300 px-4 py-1 rounded-full hover:bg-gray-50">
          Report
        </button>}

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <HeartIcon className="w-4 h-4 text-gray-400" />
            <span className="font-medium">{currentVoteCount}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={handleUpvote}
              className={`flex items-center gap-1 px-3 py-1 rounded-full transition ${
                userVote === 'up' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <ArrowUpIcon className="w-4 h-4" />
              <span className="text-sm">Up</span>
            </button>
            
            <button 
              onClick={handleDownvote}
              className={`flex items-center gap-1 px-3 py-1 rounded-full transition ${
                userVote === 'down' 
                  ? 'bg-red-500 text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <ArrowDownIcon className="w-4 h-4" />
              <span className="text-sm">Down</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}