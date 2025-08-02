//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * FollowingListPage.tsx
 * Page displaying a user's followers and following lists with pagination.
 */

import Layout from '@/components/Layout';
import type { User } from '@/components/types';
import { useEffect, useState } from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import {getFollowers, getFollowing, getUserById, unfollowUser} from '@/lib/api';
import PageController from '@/components/PageController';

/**
 * UserList Component
 * Displays a collapsible, paginated list of users.
 */
const UserList = ({ users, title, showUnfollowButton = false, onUnfollow }: { 
    users: Partial<User>[], 
    title: string,
    showUnfollowButton?: boolean,
    onUnfollow?: (userId: string) => void
}) => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [pageNum, setPageNum] = useState(0);
    const usersPerPage = 10;
    const totalPages = Math.ceil(users.length / usersPerPage);
    const displayedUsers = users.slice(pageNum * usersPerPage, pageNum * usersPerPage + usersPerPage);
    const navigate = useNavigate();
    
    const handleUnfollow = (e: React.MouseEvent, userId: string) => {
        e.stopPropagation(); // Prevent navigation when clicking unfollow
        if (onUnfollow) {
            onUnfollow(userId);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">{title}</h2>
                <button onClick={() => setIsCollapsed(!isCollapsed)} className="text-blue-500 hover:underline">
                    {isCollapsed ? 'Show' : 'Collapse'}
                </button>
            </div>
            {!isCollapsed && (
                <>
                    <div className="flex flex-col gap-3">
                        {displayedUsers.map(user => (
                            <div key={user.id} className="flex items-center gap-4 p-4 bg-white border border-gray-200 hover:border-gray-300 cursor-pointer rounded-lg shadow-sm hover:shadow-md transition-all duration-200" onClick={() => navigate(`/user/${user.id}`)}>
                                <img src={user.avatarUrl ??  "/images/defaultpfp.png"} alt="avatar" className="w-12 h-12 rounded-full object-cover border-2 border-gray-100" />
                                <div className="flex-1 min-w-0">
                                    <span className="font-medium text-gray-900 text-base">{user.first_name} {user.last_name}</span>
                                </div>
                                {showUnfollowButton && (
                                    <button
                                        onClick={(e) => handleUnfollow(e, user.id!)}
                                        className="px-4 py-2 text-sm font-medium bg-gradient-to-r from-red-500 to-red-600 text-white rounded-full hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                                    >
                                        Unfollow
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                    {totalPages > 1 && (
                        <div className="mt-4 flex justify-center">
                            <PageController pages={totalPages} currPage={pageNum} setPages={setPageNum} />
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

/**
 * FollowingListPage Component
 * Displays followers and following lists for a specific user.
 */
export default function FollowingListPage() {
    const { id } = useParams<{ id: string }>();
    const [followers, setFollowers] = useState<Partial<User>[]>([]);
    const [following, setFollowing] = useState<Partial<User>[]>([]);
    const [user, setUser] = useState<User | null>(null);

    const handleUnfollow = async (userId: string) => {
        try {
            const res = await unfollowUser(userId);
            if (res.success) {
                setFollowing(following.filter(user => user.id !== userId));
            }
        } catch (error) {
            console.error('Failed to unfollow user', error);
        }
    };

    /**
     * Fetches follower lists and user data for the specified user.
     */
    useEffect(() => {
        const fetchLists = async () => {
            if (id) {
                const followersRes = await getFollowers(id);
                if (followersRes.success) setFollowers(followersRes.data);
                const followingRes = await getFollowing(id);
                if (followingRes.success) setFollowing(followingRes.data);

                const userRes = await getUserById(id);
                if (userRes.success) setUser(userRes.data);
            }
        }
        fetchLists();
    }, [id]);

    return (
        <Layout>
            <div className="container mx-auto p-4">
                <h1 className="text-3xl font-bold mb-8">Follow Lists for {(user?.first_name?? "") + " " + (user?.last_name?? "")}</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <UserList users={followers} title="Followers" />
                    <UserList users={following} title="Following" showUnfollowButton onUnfollow={handleUnfollow} />
                </div>
            </div>
        </Layout>
    );
} 