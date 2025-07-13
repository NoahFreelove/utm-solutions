//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * FollowingListPage.tsx
 * Page displaying a user's followers and following lists with pagination.
 */

import Layout from '@/components/Layout';
import type { User } from '@/components/types';
import { useEffect, useState } from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import {getFollowers, getFollowing, getUserById} from '@/lib/api';
import PageController from '@/components/PageController';

/**
 * UserList Component
 * Displays a collapsible, paginated list of users.
 */
const UserList = ({ users, title }: { users: Partial<User>[], title: string }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [pageNum, setPageNum] = useState(0);
    const usersPerPage = 10;
    const totalPages = Math.ceil(users.length / usersPerPage);
    const displayedUsers = users.slice(pageNum * usersPerPage, pageNum * usersPerPage + usersPerPage);
    const navigate = useNavigate();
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
                    <div className="flex flex-col gap-4">
                        {displayedUsers.map(user => (
                            <div key={user.id} className="flex items-center gap-4 p-2 border cursor-pointer rounded-md" onClick={() => navigate(`/user/${user.id}`)}>
                                <img src={user.avatarUrl ??  "/images/defaultpfp.png"} alt="avatar" className="w-10 h-10 rounded-full" />
                                <span>{user.first_name} {user.last_name}</span>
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
                <h1 className="text-3xl font-bold mb-8">Follow Lists for {(user?.first_name?? "") + (user?.last_name?? "")}</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <UserList users={followers} title="Followers" />
                    <UserList users={following} title="Following" />
                </div>
            </div>
        </Layout>
    );
} 