import Layout from '@/components/Layout';
import type { PostCardProps } from '@/components/PostCard';
import PostList from '@/components/PostList';

export default function Projects() {
  // Setup the backend route here later
  const posts: PostCardProps[] = [
    {
      title: 'Creating a Centralized Mental Health Support Portal for Public Servants',
      bodyMd: "Many departments have their own EAP programs, but access and quality vary. What if we created a unified mental health portal with shared resources, anonymous chat, and self-service tools for all OPS employees? Anyone interested in prototyping this? I'd very much like to know the interested people who would like to join!",
      type: 'project',
      needed_strengths: {
        'Data Analysis': '#32a852',
        'Creative Design': '#1c45c9',
        'Tech Savy': '#c91cbe',
        'Critical Thinking': '#bf0020',
        'Project Management': '#c45002',
        'Project Mangement': '#c45002',
        'Project Manageent': '#c45002',
      },
      joined: false,
    },
    {
      title: 'Digital Literacy Campaign for Seniors',
      bodyMd: "We need a public outreach initiative that helps Ontario's senior citizens navigate essential online services — from booking medical appointments to accessing tax documents. This would involve workshops, printed guides, and community volunteer programs. Looking for people who can help organize and lead this effort.",
      type: 'project',
      needed_strengths: {
        Communication: '#1c45c9',
        Leadership: '#c91cbe',
        'Administrative Management': '#32a852',
        'Effective Writing': '#ff9500',
        'Hands on': '#ff3b30',
      },
      joined: false,
    },
    {
      title: 'Streamlining Public Housing Application Processes',
      bodyMd: "Ontario's public housing applications are often slow and confusing. Let's build a cross-departmental task force to propose improvements in how information is gathered, verified, and processed to make the system more efficient for applicants and administrators.",
      type: 'project',
      needed_strengths: {
        'Administrative Management': '#ffcc00',
        'Critical Thinking': '#c45002',
        'Attention to Detail': '#5ac8fa',
        'Project Management': '#af52de',
      },
      joined: false,
    },
    {
      title: 'Green Infrastructure Awareness Drive',
      bodyMd: 'We want to raise public awareness about Ontario’s investments in green infrastructure like stormwater systems and green roofs. This would involve posters, videos, and in-person events in key urban areas. Looking for marketers, designers, and public speakers.',
      type: 'project',
      needed_strengths: {
        Marketing: '#ff9500',
        'Public Speaking': '#007aff',
        'Creative Design': '#af52de',
        'Innovative Ideas': '#34c759',
      },
      joined: false,
    },
    {
      title: 'Data-Driven Anti-Littering Initiative',
      bodyMd: 'Littering hotspots in Ontario can be better addressed with data. Help build a project to collect and analyze data on litter-prone areas and develop strategic interventions based on patterns. We’ll collaborate with municipalities and school boards to educate as well.',
      type: 'project',
      needed_strengths: {
        'Data Analysis': '#5ac8fa',
        'Numbers and Calculations': '#ffcc00',
        Resourcefulness: '#ff3b30',
        Leadership: '#5856d6',
      },
      joined: false,
    },
    {
      title: 'Civic Engagement Toolkit for High School Students',
      bodyMd: 'Let’s create a toolkit to help high school teachers integrate civic education into classrooms using real-world government projects. It could include lesson plans, mini-challenges, and links to volunteering opportunities.',
      type: 'project',
      needed_strengths: {
        'Innovative Ideas': '#34c759',
        'Effective Writing': '#af52de',
        'Public Speaking': '#ff2d55',
        'Project Management': '#c45002',
        Communication: '#007aff',
      },
      joined: false,
    },
  ];

  return (
    <Layout>
      <div className="flex justify-center mt-[50px] mb-[20px]">
        <h1 className="text-5xl font-bold">Projects</h1>
      </div>
      <div className="flex justify-center mb-[20px]">
        <h4>Explore and join existing projects.</h4>
      </div>
      <div className="flex justify-center mt-[50px] mb-[20px]">
        <PostList posts={posts} onFormChange={(str) => {console.log(str)}} allow={[]}/>
      </div>
    </Layout>
  );
}
