import ReactMarkdown from 'react-markdown';
import {ArrowUpIcon, EyeIcon, ChatBubbleOvalLeftIcon} from '@heroicons/react/24/outline';
import {type Post, type User} from "@/components/types.ts";
import {useNavigate} from "react-router-dom";


function truncateWords(text: string, maxWords: number) {
    const words = text.split(' ');
    return words.length > maxWords ? words.slice(0, maxWords).join(' ') + '...' : text;
}


function getName(author: User | null, isAnonymous: boolean): string {
    if (isAnonymous) {
        return author?.anonAlias || 'Anonymous';
    }
    return `${author?.first_name || ''} ${author?.last_name || ''}`.trim() || 'User';
}

function convertToFriendlyTime(updatedAt: string | undefined): string {
    if(!updatedAt)
        return "?"
    const prefix: string = "Updated ";
    const date = new Date(updatedAt);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const diffDays = Math.floor(diff / (1000 * 60 * 60 * 24));
    if(diffDays < 1)
        return prefix + "Today";
    return prefix + date.toLocaleDateString();
}

export default function PostCard({
    id,
                                     author,
                                     title,
                                     type,
                                     isAnonymous,
                                     bodyMd,
                                     createdAt,
                                     updatedAt,
                                     score,
                                     views,
                                     commentCount,
                                     categories
                                 }: Post) {
    const navigate = useNavigate()
    if (!categories) {
        categories = [];
    }
    return (
        <div
                className="bg-white hover:bg-gray-50 cursor-pointer rounded-xl p-5 shadow-md border md:max-w-2xl max-w-lg w-full min-w-[500px] relative"
                onClick={()=> {
                    if(type == "idea") {
                        navigate("/post/" + id)
                    }
                    else {
                        navigate("/challenge/" + id)
                    }

                }}
        >
            {/* Type Label */}
            <div className="absolute -top-3 left-5">
                <span className={`px-4 py-1 rounded-full text-sm font-medium ${
                    type === 'challenge' 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-green-500 text-white'
                }`}>
                    {type === 'challenge' ? 'Challenge' : 'Idea'}
                </span>
            </div>

            {author && (
                <div className="flex items-start gap-3">
                    <img
                        src={author.avatarUrl??  "/images/defaultpfp.png"}
                        alt={`${getName(author, isAnonymous)}'s avatar`}
                        className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="flex-1">
                        <div className="text-sm font-medium text-gray-800">
                            {getName(author, isAnonymous)}
                        </div>
                        <div className="text-xs text-gray-500">{convertToFriendlyTime(updatedAt??createdAt)}</div>
                    </div>

                    {/* Menu Icon */}
                    <button className="text-gray-400 hover:text-gray-600 text-xl">⋮</button>
                </div>
            )}

            <div className={`'mt-3'}`}>
                <h2 className="font-semibold text-[15px] text-gray-900 leading-snug">{title}</h2>
                <div className="text-sm text-gray-700 mt-1 leading-relaxed prose prose-sm max-w-none">
                    <ReactMarkdown>{truncateWords(bodyMd, 40)}</ReactMarkdown>
                </div>
            </div>

            <div className="flex justify-between mr-[20px] mt-3 w-full">
                <div className="flex items-center gap-2 w-full">
    
          {/* add categories, use readable colors but make it colourful */}
          {categories?.map((category, index) => (
              (index < 4) &&
              <span key={index} className={`text-xs bg-gray-100 text-black rounded px-3 py-[3px] capitalize`}>
              {category}
            </span>
          ))}
          {categories?.length > 4 && (
            <span className="text-xs bg-gray-100 text-black rounded px-3 py-[3px] capitalize">
              {categories.length - 4} more
            </span>
          )}

                </div>
                <div className="mt-3 flex items-center gap-6 text-gray-500 text-sm">
                    <div className="flex items-center gap-1">
                        <EyeIcon className="h-5 w-5 text-[#64758B]"></EyeIcon>
                        <span role="img" aria-label="views"></span>
                        <span>{views}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <ChatBubbleOvalLeftIcon className="h-5 w-5 text-[#64758B]"></ChatBubbleOvalLeftIcon>
                        <span>{commentCount}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <ArrowUpIcon className="h-5 w-5 text-[#64758B]"></ArrowUpIcon>
                        <span>{score}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
