// @ts-ignore
import { Comment, User } from "./types";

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

export default function Thread({ comment }: ThreadProps) {
    const authorName = getAuthorDisplayName(comment.author);

    return (
        <div className="my-4">
            <div className="flex flex-row w-[725px] bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="w-1 bg-blue-400 rounded-full mr-4"></div>
                <div className="flex flex-col w-full">
                    <div className="text-gray-800 mb-4">
                        {comment.body}
                    </div>
                    <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-200">
                        <span className="text-gray-500 text-sm">by @{authorName}</span>
                        <button className="text-blue-600 font-semibold flex items-center hover:text-blue-800">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l-2 5L8 9l11-4-6 10z" />
                            </svg>
                            Reply
                        </button>
                    </div>
                </div>
            </div>
            <div className="ml-8 mt-4 pl-4 border-l-2 border-gray-300">
                {comment.children && comment.children.map((childComment: Comment) => (
                    <Thread key={childComment.id} comment={childComment} />
                ))}
            </div>
        </div>
    );
}