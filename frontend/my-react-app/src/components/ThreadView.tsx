import {useEffect, useState} from 'react';
import Thread from './Thread.tsx';
import type {Comment} from './types.ts';
import {getCommentsByPostId, getCommentsByProjectId} from "@/lib/api.ts";
import CreateComment from "@/components/CreateComment.tsx";

// @ts-ignore
export default function ThreadView({id, type}) {
    const [comments, setComments] = useState<Comment[]>([]);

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

    useEffect(() => {
        if (id) {
            fetchComments();
        }
    }, [id, type]);

    const handleCommentCreated = () => {
        fetchComments();
    };

    return (
        <div className="p-8 min-h-screen">
            <div className="flex flex-col items-start w-full">
                <div className="w-[500px]">
                    <CreateComment
                        postId={type === 'post' ? id : undefined}
                        projectId={type === 'project' ? id : undefined}
                        onCommentCreated={handleCommentCreated}
                        showAnonSwitch={type === 'post'}
                    />
                </div>
                {comments.map((comment: Comment) => (
                    <Thread key={comment.id} comment={comment} onCommentCreated={handleCommentCreated} type={type}/>
                ))}
                {comments.length === 0 && (

                    <div className="text-gray-500 text-center mt-4">
                        No comments yet. Start the discussion!
                    </div>

                )}
            </div>
        </div>
    );
}
