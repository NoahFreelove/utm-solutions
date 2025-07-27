//DISCLAIMER: The featured post aspect of this file was generated partly by AI using Cursor running the model Gemini 2.5 Pro.
//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * Dashboard.tsx
 * 
 * User's personalized dashboard displaying a featured challenge and new posts from their interests.
 * Filters out previously viewed posts and provides navigation links when no content is available.
 */

import Layout from '@/components/Layout';
import PostCard from '@/components/PostCard';
import {useEffect, useState} from "react";
import type {Challenge} from "@/components/types.ts";
import {getFeaturedChallenge, getPosts} from "@/lib/api.ts";
import {useNavigate} from "react-router-dom";
import { TourProvider, useTour } from '@reactour/tour';
import { useDashboardTutorial } from '@/utils/tutorialTracker';

// Tour steps configuration
const steps = [
  {
    selector: '[data-tour="dashboard-title"]',
    content:
      'Welcome to the Dashboard! This is your home base for discovering challenges and staying updated.',
  },
  {
    selector: '[data-tour="sidebar"]',
    content:
      "Here's your main navigation sidebar! Use these sections to explore different parts of the platform.",
  },
  {
    selector: '[data-tour="sidebar-featured"]',
    content:
      'Featured Challenge - Participate in the featured challenge that members are currently working to find a solution for.',
  },
  {
    selector: '[data-tour="sidebar-explore"]',
    content: 'Explore - Discover new threads, challenges, and connect with the community.',
  },
  {
    selector: '[data-tour="sidebar-projects"]',
    content:
      'Projects - Join existing projects or see solutions that have become real collaborative projects.',
  },
  {
    selector: '[data-tour="sidebar-following"]',
    content: 'Following - Explore ideas or challenges from people you are following.',
  },
  {
    selector: '[data-tour="sidebar-create"]',
    content: 'Create a New Post - Share your own ideas or challenges with the community.',
  },
  {
    selector: '[data-tour="sidebar-me"]',
    content: 'Me - View your profile and manage your account settings.',
  },
  {
    selector: '[data-tour="featured-challenge"]',
    content:
      'This is the Featured Challenge section on your dashboard - the same content you can access from the sidebar.',
  },
  {
    selector: '[data-tour="profile-dropdown"]',
    content: 'Profile - View your profile and manage your account settings, or log out.',
  },
];

/**
 * DashboardContent Component
 * The main dashboard content without tour wrapper
 */
function DashboardContent() {
    const [featuredPost, setFeaturedPost] = useState<Challenge | null>(null);
    const [interestPosts, setInterestPosts] = useState<any[]>([]);
    const [interestLoading, setInterestLoading] = useState<boolean>(true);
    const navigate = useNavigate();
    const { setIsOpen } = useTour();
    const { incrementVisit, shouldShowTutorial, dismissTutorial } = useDashboardTutorial();

    /**
     * Fetches featured challenge and user's interest posts, filtering out viewed posts from localStorage.
     * Also handles tutorial display logic for first-time visitors.
     */
    useEffect(() => {
        // Check if tutorial should be shown
        if (shouldShowTutorial()) {
            // Small delay to ensure DOM elements are rendered
            setTimeout(() => setIsOpen(true), 500);
        }
        incrementVisit(); // Count this visit

        getFeaturedChallenge().then((res) => {
            if (res.success && res.data) {
                setFeaturedPost(res.data);
            }
        });

        // Fetch posts matching user's interests and remove already-viewed ones
        const fetchInterestPosts = async () => {
            setInterestLoading(true);
            try {
                const res = await getPosts(100, 0, 'any', 'interests', 'recent');
                if (res.success) {
                    const viewedRaw = localStorage.getItem('viewedPostIds');
                    const viewed: number[] = viewedRaw ? JSON.parse(viewedRaw) : [];
                    const filtered = (res.data as any[]).filter(p => !viewed.includes(p.id));
                    setInterestPosts(filtered);
                }
            } catch (e) {
                console.error('Failed to fetch interest posts', e);
            } finally {
                setInterestLoading(false);
            }
        };

        fetchInterestPosts();
    }, []);

    /**
     * Renders dashboard with featured challenge section and interest posts with loading/empty states.
     */
    return (
        <Layout>
            <div className="w-full flex flex-col items-center font-inter pt-8">
                <h1 data-tour="dashboard-title" className="text-[36px] font-semibold text-center mb-[19px]">
                    Dashboard
                </h1>
            </div>
            <div className="flex flex-col items-center gap-8 px-4">
                <div data-tour="featured-challenge" className='w-full max-w-2xl p-6 bg-gradient-to-r from-blue-950 to-indigo-800 rounded-xl shadow-lg'  onClick={() => navigate('/featured')}>
                    <h2 className='text-2xl font-bold text-white mb-4'>Featured Challenge</h2>
                    {featuredPost&&<div className="flex justify-center items-center p-10">
                        <PostCard {...featuredPost}/>
                    </div>}
                </div>

                <div className="w-full max-w-2xl p-6 bg-white border rounded-xl shadow-lg">
                    <h2 className="text-2xl font-bold text-black mb-4">New Posts From Your Interests</h2>
                    {interestLoading ? (
                        <p className="text-center">Loading...</p>
                    ) : interestPosts.length > 0 ? (
                        <div className="flex flex-col gap-4 items-center">
                            {interestPosts.slice(0, 5).map(post => (
                                <PostCard key={post.id} {...post} />
                            ))}
                        </div>
                    ) : (
                        <div>
                            <p className="text-center text-black">You're all caught up! - There are no new posts matching your interests.</p>
                            <br/>
                            <p> Want to explore more? <a href="/explore" className="text-blue-500 hover:underline">Check out the Explore page</a>.</p> <br/>
                            <p> Alternatively you can <a href="/createpost" className="text-blue-500 hover:underline">click here create a new post</a>.</p> <br/>
                            <p> You can also <a href="/profile" className="text-blue-500 hover:underline">change your interests here</a> to see more diverse content.</p>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
}

export default function Dashboard() {
    const { dismissTutorial } = useDashboardTutorial();

    return (
        <TourProvider 
            steps={steps}
            onClickClose={({ setIsOpen }) => {
                setIsOpen(false);
                dismissTutorial();
            }}
            styles={{
                popover: (base) => ({
                    ...base,
                    '--reactour-accent': '#3b82f6',
                    borderRadius: 10,
                }),
                maskArea: (base) => ({ ...base, rx: 10 }),
                badge: (base) => ({ ...base, left: 'auto', right: '-0.8125em' }),
            }}
        >
            <DashboardContent />
        </TourProvider>
    );
}
