import ReactMarkdown from 'react-markdown'; // Install this package
import { ArrowUpIcon, EyeIcon, ChatBubbleOvalLeftIcon } from '@heroicons/react/24/outline'; // Ensure you have this package installed
// import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

/*
EXAMPLE USE CASE:
<PostCard
        author="Linuxoid"
        avatarUrl="images/city.png"
        timestamp="25 min ago"
        title="Creating a Centralized Mental Health Support Portal for Public Servants"
        body={`Many departments have their own EAP programs, but access and quality vary. What if we created a unified mental health portal with shared resources, anonymous chat, and self-service tools for all OPS employees? Anyone interested in prototyping this? I'd very much like to know the interested people who would like to join!`}
        type="project"
        views={125}
        comments={15}
        upvotes={155}
/>
*/
export interface PostCardProps {
  author?: string;
  avatarUrl?: string;
  timestamp?: string;
  title: string;
  body: string;
  type: 'idea' | 'challenge' | 'project';
  views?: number;
  comments?: number;
  upvotes?: number;
  needed_strengths?: Record<string, string>;
  joined?: boolean;
}

function truncateWords(text: string, maxWords: number) {
  const words = text.split(' ');
  return words.length > maxWords ? words.slice(0, maxWords).join(' ') + '...' : text;
}

export default function PostCard({
  author,
  avatarUrl,
  timestamp,
  title,
  body,
  type,
  views,
  comments,
  upvotes,
  needed_strengths,
  joined,
}: PostCardProps) {
  // const navigate = useNavigate();
  const [join, setJoin] = useState<boolean>(joined ? joined : false);
  const maxStrengthChars = 60;

  return (
    //insert route here
    <div
      className="bg-white hover:bg-gray-50 cursor-pointer rounded-xl p-5 shadow-md border md:max-w-2xl max-w-lg w-full"
      // onClick={() => navigate('/error')}
    >
      {type !== 'project' && (
        <div className="flex items-start gap-3">
          {/* Avatar Placeholder */}
          <img
            src={avatarUrl}
            alt={`${author}'s avatar`}
            className="w-10 h-10 rounded-full object-cover"
          />
          <div className="flex-1">
            <div className="text-sm font-medium text-gray-800">{author}</div>
            <div className="text-xs text-gray-500">{timestamp}</div>
          </div>

          {/* Menu Icon */}
          <button className="text-gray-400 hover:text-gray-600 text-xl">⋮</button>
        </div>
      )}

      <div className={`${type === 'project' ? '' : 'mt-3'}`}>
        <h2 className="font-semibold text-[15px] text-gray-900 leading-snug">{title}</h2>
        <div className="text-sm text-gray-700 mt-1 leading-relaxed prose prose-sm max-w-none">
          <ReactMarkdown>{truncateWords(body, 40)}</ReactMarkdown>
        </div>
      </div>

      <div className="flex justify-between mr-[20px] mt-3 w-full">
        <div className="flex items-center gap-2 w-full">
          <span className="text-xs bg-gray-100 text-gray-500 rounded px-3 py-[3px] capitalize">
            {type}
          </span>
          {type === 'project' && needed_strengths && (
            <div className="flex w-[85%] gap-2">
              {(() => {
                let totalChars = 0;
                const displayedStrengths: string[] = [];
                for (const key of Object.keys(needed_strengths)) {
                  if (totalChars + key.length > maxStrengthChars) break;
                  displayedStrengths.push(key);
                  totalChars += key.length;
                }
                return (
                  <>
                    {displayedStrengths.map((key) => (
                      <span
                        key={key}
                        style={{ backgroundColor: needed_strengths[key] }}
                        className="text-xs text-white rounded px-3 py-[3px] capitalize"
                      >
                        {key}
                      </span>
                    ))}
                    {Object.keys(needed_strengths).length > displayedStrengths.length && (
                      <span className="text-gray-500">. . .</span>
                    )}
                  </>
                );
              })()}
            </div>
          )}
        </div>
        {type !== 'project' && (
          <div className="mt-3 flex items-center gap-6 text-gray-500 text-sm">
            <div className="flex items-center gap-1">
              <EyeIcon className="h-5 w-5 text-[#64758B]"></EyeIcon>
              <span role="img" aria-label="views"></span>
              <span>{views}</span>
            </div>
            <div className="flex items-center gap-1">
              <ChatBubbleOvalLeftIcon className="h-5 w-5 text-[#64758B]"></ChatBubbleOvalLeftIcon>
              <span>{comments}</span>
            </div>
            <div className="flex items-center gap-1">
              <ArrowUpIcon className="h-5 w-5 text-[#64758B]"></ArrowUpIcon>
              <span>{upvotes}</span>
            </div>
          </div>
        )}
        {type === 'project' && (
          <button
            className={`text-xs px-3 py-[2px] rounded font-poppins hover:cursor-pointer ${
              join
                ? 'bg-[#5ec992] text-white font-medium hover:bg-[#78f0b2]'
                : 'border border-gray-600 hover:bg-gray-200'
            }`}
            onClick={() => setJoin(!join)}
          >{`${join ? 'Joined' : 'Join'}`}</button>
        )}
      </div>
    </div>
  );
}
