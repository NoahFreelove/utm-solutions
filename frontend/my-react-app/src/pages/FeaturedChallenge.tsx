import Layout from '@/components/Layout';
import PostView from '@/components/PostView';
import type { PostViewProps } from '@/components/PostView';
import ThreadPage from './ThreadPage';


export default function FeaturedChallenge() {
  const posts: PostViewProps[] = [
    {
      authorName: 'Golanginya',
      authorAvatarUrl: 'images/johnrep.png',
      timestamp: '12 November 2020 19:35',
      postTitle: 'Breaking Down Departmental Silos – Let’s Share What Works',
      paragraphs: [
        "As a policy advisor in one of the ministries, I've consistently run into the same roadblock: when we try to launch joint initiatives with other departments, communication breaks down.",
        "There’s often a lack of shared tools, inconsistent timelines, or unclear ownership of deliverables. Everyone has good intentions, but progress stalls without alignment.",
        "I'm looking to crowdsource strategies or tools that have actually worked for your teams to improve cross-departmental collaboration.",
      ],
      bulletPoints: [
        'Have you used specific platforms or rituals that made a difference?',
        'Any playbooks or onboarding materials that help bridge team culture gaps?',
        'What helped build trust across silos?',
      ],
      tags: ['Featured Challenge'],
      voteCount: 0,
    },
  ];


  return (
    <Layout>
      <div className="flex justify-center items-center p-10">
        {posts.map((post, idx) => (
          <PostView key={idx} {...post} />
        ))}
      </div>
      <ThreadPage></ThreadPage>
    
      
    </Layout>
  );

}
