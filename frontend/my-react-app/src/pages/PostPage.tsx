//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * PostPage.tsx
 * Individual post page that displays a single post with comments and discussion.
 */

import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getPostById, logPostView } from '@/lib/api';
import type { Post } from '@/components/types';
import PostView from '@/components/PostView';
import Layout from '@/components/Layout';
import { Skeleton } from '@/components/ui/skeleton';
import ThreadView from "@/components/ThreadView.tsx";

/**
 * PostPage Component
 * Displays individual post with comments and logs post view to localStorage.
 */
const PostPage = () => {
    const { id } = useParams<{ id: string }>();
    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(true);

    /**
     * Fetches post data and logs view to localStorage for filtering.
     */
    useEffect(() => {
        if (id) {
            const fetchPost = async () => {
                setLoading(true);
                // @ts-ignore
                const { success, data } = await getPostById(id);
                if (success) {
                    // @ts-ignore
                    setPost(data); //The controller wraps the post in a post object
                    await logPostView(id);

                    // Record this post as viewed in localStorage so we can filter it later
                    try {
                        const viewedRaw = localStorage.getItem('viewedPostIds');
                        const viewed: number[] = viewedRaw ? JSON.parse(viewedRaw) : [];
                        const postIdNum = Number(id);
                        if (!isNaN(postIdNum) && !viewed.includes(postIdNum)) {
                            viewed.push(postIdNum);
                            localStorage.setItem('viewedPostIds', JSON.stringify(viewed));
                        }
                    } catch (e) {
                        console.error('Failed to record viewed post locally', e);
                    }
                }
                setLoading(false);
            };
            fetchPost();
        }
    }, [id]);

    if (loading) {
        return (
            <Layout>
                <div className="p-4 max-w-4xl mx-auto">
                    <Skeleton className="h-8 w-1/2 mb-4" />
                    <Skeleton className="h-4 w-1/4 mb-4" />
                    <Skeleton className="h-64 w-full" />
                </div>
            </Layout>
        );
    }

    if (!post) {
        return <Layout><div className="text-center p-8">Post not found</div></Layout>;
    }

    return (
        <Layout>
            <div className="max-w-4xl mx-auto p-4">
                <PostView post={post} />
                <div className="mt-8">
                    <h2 className="text-2xl font-bold mb-4">Discussion</h2>
                    <ThreadView id={post.id} type="post" />
                </div>
            </div>
        </Layout>
    );
};

export default PostPage;
