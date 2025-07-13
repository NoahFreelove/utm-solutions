//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * ChallengePage.tsx
 * Page for viewing individual challenges with solutions and discussion.
 */

import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getPostById, logPostView } from '@/lib/api';
import type { Post, Solution } from '@/components/types';
import PostView from '@/components/PostView';
import Layout from '@/components/Layout';
import { Skeleton } from '@/components/ui/skeleton';
import ThreadView from "@/components/ThreadView.tsx";
import MarkdownRenderer from "@/components/MarkdownRenderer.tsx";

/**
 * ChallengePage Component
 * Displays individual challenge with solutions and discussion thread.
 */
const ChallengePage = () => {
    const { id } = useParams<{ id: string }>();
    const [challenge, setChallenge] = useState<Post | null>(null);
    const [solutions, setSolutions] = useState<Solution[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    /**
     * Fetches challenge data, validates it's a challenge type, and logs view.
     */
    useEffect(() => {
        if (id) {
            const fetchChallengeData = async () => {
                setLoading(true);
                setError(null);
                try {
                    const challengeRes = await getPostById(id);
                    if (challengeRes.success) {
                        if (challengeRes.data.type !== 'challenge') {
                            setError("This is not a challenge post.");
                        } else {
                            setChallenge(challengeRes.data);
                            await logPostView(id);

                            // Record viewed post id locally
                            try {
                                const viewedRaw = localStorage.getItem('viewedPostIds');
                                const viewed: number[] = viewedRaw ? JSON.parse(viewedRaw) : [];
                                const postIdNum = Number(id);
                                if (!isNaN(postIdNum) && !viewed.includes(postIdNum)) {
                                    viewed.push(postIdNum);
                                    localStorage.setItem('viewedPostIds', JSON.stringify(viewed));
                                }
                            } catch (e) {
                                console.error('Failed to record viewed challenge locally', e);
                            }
                            setSolutions(challengeRes.data.solutions);
                        }
                    } else {
                        setError(challengeRes.message);
                    }
                } catch (e) {
                    throw e;
                    setError("An unexpected error occurred.");
                } finally {
                    setLoading(false);
                }
            };
            fetchChallengeData();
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

    if (error) {
        return <Layout><div className="text-center p-8 text-red-500">{error}</div></Layout>;
    }

    if (!challenge) {
        return <Layout><div className="text-center p-8">Challenge not found</div></Layout>;
    }

    return (
        <Layout>
            <div className="max-w-4xl mx-auto p-4">
                <PostView post={challenge} />

                <div className="mt-8">
                    <h2 className="text-2xl font-bold mb-4">Solutions</h2>
                    {solutions.length > 0 ? (
                        <div className="space-y-4">
                            {solutions.map((solution) => (
                                <div key={solution.id} className="p-4 border rounded-lg">
                                    <MarkdownRenderer content={solution.bodyMd} />
                                    <p className="text-sm text-black mt-2">Submitted by: {solution.isAnonymous ? solution.author.anonAlias : `${solution.author.first_name} ${solution.author.last_name}`}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p>No solutions have been submitted yet.</p>
                    )}
                </div>

                <div className="mt-8">
                    <h2 className="text-2xl font-bold mb-4">Discussion</h2>
                    <ThreadView id={challenge.id} type="post" />
                </div>
            </div>
        </Layout>
    );
};

export default ChallengePage; 