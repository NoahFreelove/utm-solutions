import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getPostById, logPostView } from '@/lib/api';
import type { Post } from '@/components/types';
import PostView from '@/components/PostView';
import Layout from '@/components/Layout';
import { Skeleton } from '@/components/ui/skeleton';
import ThreadView from "@/components/ThreadView.tsx";

const PostPage = () => {
    const { id } = useParams<{ id: string }>();
    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(true);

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
