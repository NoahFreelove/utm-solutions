import PostCard from '@/components/PostCard';
import Layout from '@/components/Layout';

export default function Projects() {
  return (
    <Layout>
      <div className="flex justify-center mr-[200px] mt-[70px]">
        <PostCard
          author="Linuxoid"
          avatarUrl="images/city.png"
          timestamp="25 min ago"
          title="Creating a Centralized Mental Health Support Portal for Public Servants"
          body={`Many departments have their own EAP programs, but access and quality vary. What if we created a unified mental health portal with shared resources, anonymous chat, and self-service tools for all OPS employees? Anyone interested in prototyping this? I'd very much like to know the interested people who would like to join!`}
          type="project"
          views={125}
          comments={15}
          upvotes={155}
        />
      </div>
    </Layout>
  );
}
