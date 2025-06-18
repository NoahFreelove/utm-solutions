//DISCLAIMER: The featured post aspect of this file was generated partly by AI using Cursor running the model Gemini 2.5 Pro.
import Layout from '@/components/Layout';
import PostCard, { type PostCardProps } from '@/components/PostCard';
import PostList from '@/components/PostList';

export default function Dashboard() {
  const featuredPost: PostCardProps = {
    title: 'Challenge of the Week: Modernizing ServiceOntario',
    bodyMd: 'ServiceOntario is a critical public service, but many of its processes are still paper-based and inefficient. How can we leverage technology to create a seamless, user-friendly experience for all Ontarians? Share your ideas for a mobile app, self-service kiosks, or other digital solutions.',
    type: 'challenge',
    author: {
        first_name: "John",
        last_name: "Rep",
        avatarUrl: "images/johnrep.png"
    },
    views: 120,
    comments: 45,
    score: 95
  };

  const posts: PostCardProps[] = [
    {
        author: {
            first_name: "Jane",
            last_name: "Doe",
            avatarUrl: "https://randomuser.me/api/portraits/women/68.jpg"
        },
        updatedAt: "2024-07-29T12:05:21.831Z",
        title: 'AI-Powered Document Summarization for Policy Briefs',
        bodyMd: "Policy analysts spend countless hours reading through dense reports. An AI tool that automatically generates concise summaries could free up valuable time for analysis and strategic thinking. Let's explore open-source models we could adapt for government use.",
        type: 'idea',
        views: 42,
        comments: 12,
        score: 28,
    },
    {
        author: {
            first_name: "Peter",
            last_name: "Jones",
            avatarUrl: "https://randomuser.me/api/portraits/men/46.jpg"
        },
        updatedAt: "2024-07-28T12:05:21.831Z",
        title: 'Gamified Onboarding for New Public Servants',
        bodyMd: 'The current onboarding process is overwhelming. What if we created a gamified app that guides new hires through their first few months, with quests, points, and rewards for completing training modules and meeting colleagues? This could make the experience more engaging and effective.',
        type: 'idea',
        views: 89,
        comments: 23,
        score: 45,
    },
    {
        author: {
            first_name: "Mary",
            last_name: "Smith",
            avatarUrl: "https://randomuser.me/api/portraits/women/44.jpg"
        },
        updatedAt: "2024-07-27T12:05:21.831Z",
        title: 'Virtual Reality Training for Emergency Responders',
        bodyMd: "VR can simulate high-stakes scenarios that are difficult and expensive to replicate in real life. Let's develop a VR training program for firefighters, paramedics, and police officers to improve their decision-making skills under pressure.",
        type: 'challenge',
        views: 154,
        comments: 33,
        score: 78,
    },
  ];

  return (
    <Layout>
        <div className="w-full flex flex-col items-center font-inter pt-8">
            <h1 className="text-[36px] font-semibold text-center mb-[19px]">
                Dashboard
            </h1>
        </div>
        <div className="flex flex-col items-center gap-8 px-4">
            <div className='w-full max-w-2xl p-6 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl shadow-lg'>
                <h2 className='text-2xl font-bold text-white mb-4'>Challenge of the Week</h2>
                <PostCard {...featuredPost} />
            </div>
            <div className="w-full max-w-2xl">
                <PostList posts={posts} onFormChange={(str) => {console.log(str)}} allow={[]}/>
            </div>
        </div>
    </Layout>
  );
}
