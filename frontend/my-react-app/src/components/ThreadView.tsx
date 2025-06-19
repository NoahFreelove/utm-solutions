import {useEffect, useState} from 'react';
import Thread from './Thread.tsx';
import type {Comment} from './types.ts';
import {getCommentsByPostId, getCommentsByProjectId} from "@/lib/api.ts";

// @ts-ignore
export default function ThreadView({id, type}) {
    const [comments, setComments] = useState<Comment[]>([]);

    useEffect(() => {
        const fetchComments = async () => {
            if (type === 'post') {
                const res = await getCommentsByPostId(id);
                if (res.success) {
                    setComments(res.data)
                } else {
                    console.error("Failed to fetch comments for post:", res.message);
                }
            }
            else {
                const res = await getCommentsByProjectId(id);
                if (res.success) {
                    setComments(res.data)
                } else {
                    console.error("Failed to fetch comments for project:", res.message);
                }
            }
        };

        fetchComments()
    }, []);

    return (
        <div className="p-8  min-h-screen">
            <h1 className="text-3xl font-bold mb-6 text-gray-800 text-center">Discussion</h1>
            <div className="flex flex-col items-center">
                {comments.map((comment: Comment) => (
                    <Thread key={comment.id} comment={comment}/>
                ))}
            </div>
        </div>
    );
}
