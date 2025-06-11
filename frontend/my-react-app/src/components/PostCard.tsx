import ReactMarkdown from 'react-markdown'; // Install this package
import { ArrowUpIcon, EyeIcon, ChatBubbleOvalLeftIcon } from '@heroicons/react/24/outline'; // Ensure you have this package installed
import { useNavigate } from 'react-router-dom';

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
interface PostCardProps {
  author: string;
  avatarUrl: string;
  timestamp: string;
  title: string;
  body: string;
  type: 'idea' | 'challenge' | 'project';
  views: number;
  comments: number;
  upvotes: number;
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
}: PostCardProps) {
  const navigate = useNavigate();

  return (
    //insert route here
    <div
      className="bg-white hover:bg-gray-50 cursor-pointer rounded-xl p-4 shadow-sm md:max-w-2xl max-w-lg w-full"
      onClick={() => navigate('/error')}
    >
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

      <div className="mt-3">
        <h2 className="font-semibold text-[15px] text-gray-900 leading-snug">{title}</h2>
        <div className="text-sm text-gray-700 mt-1 leading-relaxed prose prose-sm max-w-none">
          <ReactMarkdown>{truncateWords(body, 40)}</ReactMarkdown>
        </div>
      </div>

      <div className="flex justify-between mr-[20px]">
        <div className="mt-3 flex items-center gap-2">
          <span className="text-xs bg-gray-100 text-gray-500 rounded px-2 py-0.5 capitalize">
            {type}
          </span>
        </div>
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
      </div>
    </div>
  );
}
