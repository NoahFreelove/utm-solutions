import type { Comment, User } from "./types";
import { useState } from "react";
import { ThumbsUp, ThumbsDown, MessageSquare, MoreHorizontal, ChevronDown } from "lucide-react";
import MarkdownRenderer from "./MarkdownRenderer";

interface ThreadProps {
  comment: Comment;
}

const getAuthorDisplayName = (author: User) => {
    if (author.isAnonymous) {
        return author.alias;
    }
    if (author.alias) {
        return author.alias;
    }
    return `${author.firstName} ${author.lastName}`;
}

const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

export default function Thread({ comment }: ThreadProps) {
    const authorName = getAuthorDisplayName(comment.author);
    const [showReplies, setShowReplies] = useState(true);
    const [score, setScore] = useState(comment.score);
    const [vote, setVote] = useState<'up' | 'down' | null>(null);

    const handleVote = (newVote: 'up' | 'down') => {
        let scoreChange = 0;

        if (vote === newVote) {
            // Undoing the vote
            scoreChange = newVote === 'up' ? -1 : 1;
            setVote(null);
        } else if (vote) {
            // Changing the vote
            scoreChange = newVote === 'up' ? 2 : -2;
            setVote(newVote);
        } else {
            // New vote
            scoreChange = newVote === 'up' ? 1 : -1;
            setVote(newVote);
        }
        setScore(score + scoreChange);
    };

    return (
        <div className="my-2">
            <div className="flex flex-row w-[725px] bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="w-1.5 bg-orange-400 rounded-full mr-4"></div>
                <div className="flex-shrink-0 mr-4">
                    <img src={comment.author.avatarUrl} alt={`${authorName}'s avatar`} className="w-10 h-10 rounded-full" />
                </div>
                <div className="flex flex-col w-full">
                    <div className="flex justify-between items-start">
                        <div>
                            <span className="font-semibold text-gray-800">@{authorName}</span>
                            <span className="text-gray-500 text-sm ml-2">{formatDate(comment.created_at as unknown as string)}</span>
                        </div>
                        <button className="text-gray-500 hover:text-gray-700">
                            <MoreHorizontal size={20} />
                        </button>
                    </div>
                    <div className="text-gray-800 my-2">
                        {comment.body}
                    </div>
                    <div className="flex justify-between items-center mt-2 pt-2 text-sm">
                        <div className="flex items-center text-gray-500">
                            <button onClick={() => handleVote('up')} className={`flex items-center mr-2 ${vote === 'up' ? 'text-blue-600' : 'hover:text-blue-600'}`}>
                                <ThumbsUp size={16} />
                            </button>
                            <span className="font-semibold w-5 text-center">{score}</span>
                            <button onClick={() => handleVote('down')} className={`flex items-center ml-2 ${vote === 'down' ? 'text-red-600' : 'hover:text-red-600'}`}>
                                <ThumbsDown size={16} />
                            </button>
                        </div>
                        <div className="flex items-center">
                            {comment.children && comment.children.length > 0 && (
                                <button
                                    onClick={() => setShowReplies(!showReplies)}
                                    className="text-blue-600 font-semibold flex items-center hover:text-blue-800 hover:cursor-pointer mr-4"
                                >
                                    <ChevronDown size={20} className={`mr-1 transition-transform ${!showReplies ? '-rotate-90' : ''}`} />
                                    {showReplies ? 'Hide' : 'Show'} All Replies ({comment.children.length})
                                </button>
                            )}
                            <button className="text-blue-600 font-semibold flex items-center hover:text-blue-800 hover:cursor-pointer">
                                <MessageSquare size={16} className="mr-1" />
                                Reply
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            {showReplies && (
                <div className="ml-8 mt-2 pl-4 border-l-2 border-gray-300">
                    {comment.children && comment.children.map((childComment: Comment) => (
                        <Thread key={childComment.id} comment={childComment} />
                    ))}
                </div>
            )}
        </div>
    );
}