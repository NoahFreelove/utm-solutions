import PostCard from '@/components/PostCard';
import Layout from '@/components/Layout';

export default function Projects() {
  return (
    <Layout>
      <div className="flex justify-center mr-[200px] mt-[70px]">
        <PostCard
          title="Creating a Centralized Mental Health Support Portal for Public Servants"
          body={`Many departments have their own EAP programs, but access and quality vary. What if we created a unified mental health portal with shared resources, anonymous chat, and self-service tools for all OPS employees? Anyone interested in prototyping this? I'd very much like to know the interested people who would like to join!`}
          type="project"
          needed_strengths={{
            'Data Analysis': '#32a852',
            'Creative Design': '#1c45c9',
            'Tech Savy': '#c91cbe',
            'Critical Thinking': '#bf0020',
            'Project Management': '#c45002',
            'Project Mangement': '#c45002',
            'Project Manageent': '#c45002',
          }}
        />
      </div>
    </Layout>
  );
}
