//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * UserPage.tsx
 * User profile page displaying user information and tabbed content for ideas, challenges, and projects.
 */

import Layout from '@/components/Layout';
import type { User, Post } from '@/components/types';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PostCard from '@/components/PostCard';
import {
    getUserById,
    getFollowerCount,
    getFollowingCount,
    getUserPosts,
    getUserProjects,
    followUser,
    unfollowUser
} from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';

interface Project {
    id: string;
    name: string;
    description: string;
    stage: string;
}

/**
 * UserPage Component
 * Displays user profile with avatar, stats, follow functionality, and tabbed content.
 */
export default function UserPage() {
    const { id } = useParams<{ id: string }>();
    const { user: currentUser } = useAuth();

    const [user, setUser] = useState<User | null>(null);
    const [posts, setPosts] = useState<Post[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [followerCount, setFollowerCount] = useState(0);
    const [followingCount, setFollowingCount] = useState(0);
    const [isFollowing, setIsFollowing] = useState<boolean | undefined>(undefined);
    const [activeTab, setActiveTab] = useState<'ideas' | 'challenges' | 'projects'>('ideas');

    /**
     * Fetches user data including profile, posts, projects, and follow counts.
     */
    useEffect(() => {
        const fetchUserData = async () => {
            if (id) {
                getUserById(id).then(res => {
                    if (res.success) {
                        setUser(res.data);
                        setIsFollowing(res.data.isFollowing);
                    } else {
                        console.error(res.message);
                    }
                });
                getFollowerCount(id).then(res => {
                    if (res.success) setFollowerCount(res.data.count);
                });
                getFollowingCount(id).then(res => {
                    if (res.success) setFollowingCount(res.data.count);
                });
                getUserPosts(id).then(res => {
                    if (res.success) setPosts(res.data);
                });
                getUserProjects(id).then(res => {
                    if (res.success) setProjects(res.data);
                });
            }
        };
        fetchUserData();
    }, [id]);

    /**
     * Handles follow/unfollow functionality and updates state accordingly.
     */
    const handleFollowToggle = async () => {
        if (!id || !currentUser || currentUser.id === user?.id) return;

        if (isFollowing) {
            const res = await unfollowUser(id);
            if (res.success) {
                setIsFollowing(false);
                setFollowerCount(prev => prev - 1);
            }
        } else {
            const res = await followUser(id);
            if (res.success) {
                setIsFollowing(true);
                setFollowerCount(prev => prev + 1);
            }
        }
    };

    if (!user) {
        return <Layout><div>Loading...</div></Layout>;
    }

    const ideas = posts.filter(p => p.type === 'idea');
    const challenges = posts.filter(p => p.type === 'challenge');

    return (
        <Layout>
            <div className="container mx-auto p-4">
                <div className="flex flex-col items-center md:flex-row md:items-start gap-8">
                    <div className="flex flex-col items-center">
                        <img src={user.avatarUrl ??  "/images/defaultpfp.png"} alt="avatar" className="w-40 h-40 rounded-full mb-4" />
                        <h1 className="text-3xl font-bold">{user.first_name} {user.last_name}</h1>
                        {currentUser && user && currentUser.id !== user.id && isFollowing !== undefined && (
                            <Button onClick={handleFollowToggle} className="mt-4 cursor-pointer">
                                {isFollowing ? 'Following' : 'Follow'}
                            </Button>
                        )}
                        <div className="flex gap-4 my-2">
                            <Link to={`/user/${id}/follow-lists`} className="text-blue-500 hover:underline">
                                <strong>{followerCount}</strong> Followers
                            </Link>
                            <Link to={`/user/${id}/follow-lists`} className="text-blue-500 hover:underline">
                                <strong>{followingCount}</strong> Following
                            </Link>
                        </div>
                    </div>

                    <div className="w-full">
                        <div className="mb-4 border-b border-gray-200">
                            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                                <button
                                    onClick={() => setActiveTab('ideas')}
                                    className={`${
                                        activeTab === 'ideas'
                                            ? 'border-indigo-500 text-indigo-600'
                                            : 'border-transparent text-black hover:text-gray-700 hover:border-gray-300 cursor-pointer'
                                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                                >
                                    Ideas
                                </button>
                                <button
                                    onClick={() => setActiveTab('challenges')}
                                    className={`${
                                        activeTab === 'challenges'
                                            ? 'border-indigo-500 text-indigo-600'
                                            : 'border-transparent text-black hover:text-gray-700 hover:border-gray-300 cursor-pointer'
                                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                                >
                                    Challenges
                                </button>
                                <button
                                    onClick={() => setActiveTab('projects')}
                                    className={`${
                                        activeTab === 'projects'
                                            ? 'border-indigo-500 text-indigo-600'
                                            : 'border-transparent text-black hover:text-gray-700 hover:border-gray-300 cursor-pointer'
                                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                                >
                                    Projects
                                </button>
                            </nav>
                        </div>

                        <div>
                            {activeTab === 'ideas' && (
                                <div className="flex flex-col gap-4">
                                    {ideas.length > 0 ? (
                                        ideas.map(post => <PostCard key={post.id} {...post} />)
                                    ) : (
                                        <p>No ideas yet.</p>
                                    )}
                                </div>
                            )}

                            {activeTab === 'challenges' && (
                                <div className="flex flex-col gap-4">
                                    {challenges.length > 0 ? (
                                        challenges.map(post => <PostCard key={post.id} {...post} />)
                                    ) : (
                                        <p>No challenges yet.</p>
                                    )}
                                </div>
                            )}

                            {activeTab === 'projects' && (
                                <div>
                                    {projects.length > 0 ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {projects.map(p => (
                                                <Link 
                                                    to={`/project/${p.id}`} 
                                                    key={p.id} 
                                                    className="block transition-all hover:shadow-lg hover:bg-gray-50 transform duration-200"
                                                >
                                                    <div className="bg-white p-5 border border-gray-300 rounded-md shadow-sm h-full flex flex-col">
                                                        <h3 className="text-xl font-bold text-black mb-3 truncate">{p.name}</h3>
                                                        <p className="text-gray-700 mb-4 flex-grow line-clamp-3">{p.description}</p>
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-sm bg-gray-200 text-gray-800 font-medium rounded-full px-3 py-1">{p.stage}</span>
                                                            <span className="text-black font-medium text-sm">View Project →</span>
                                                        </div>
                                                    </div>
                                                </Link>
                                            ))}
                                        </div>
                                    ) : (
                                        <p>Not part of any projects yet.</p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
