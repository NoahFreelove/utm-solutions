import { useEffect, useState } from "react";
import Thread from "../components/Thread";
import type { Comment } from "../components/types";

export default function ThreadPage() {
    const [comments, setComments] = useState<Comment[]>([]);

    useEffect(() => {
        fetch('/SampleThreadData.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(data => setComments(data))
            .catch(error => console.error('Error fetching thread data:', error));
    }, []);

    return (
        <div className="p-8 bg-gray-50 min-h-screen">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Discussion</h1>
            <div className="flex flex-col items-center">
                {comments.map((comment: Comment) => (
                    <Thread key={comment.id} comment={comment} />
                ))}
            </div>
        </div>
    );
} 