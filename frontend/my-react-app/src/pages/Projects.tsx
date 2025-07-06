import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import ProjectList from '@/components/ProjectList';
import { type Project, ProjectStage } from '@/components/types';

// Dummy data for projects
const dummyProjects: Project[] = [
  {
    id: 1,
    name: "Student Mental Health Support Platform",
    description: "A comprehensive platform to connect UTM students with mental health resources, peer support groups, and counseling services. Features include mood tracking, crisis intervention, and community forums.",
    stage: ProjectStage.DEVELOPMENT,
    updated_at: "2024-01-15T10:30:00Z",
    team: {
      id: 1,
      name: "WellnessTech",
      description: "Focused on mental health tech solutions",
      revealed: true,
      created_at: "2024-01-01T00:00:00Z",
      member_count: 5
    },
    task_completion_percentage: 67,
    idea_count: 12
  },
  {
    id: 2,
    name: "Sustainable Campus Initiative",
    description: "An eco-friendly project aimed at reducing UTM's carbon footprint through smart waste management, energy monitoring, and student engagement programs.",
    stage: ProjectStage.BRAINSTORMING,
    updated_at: "2024-01-14T14:20:00Z",
    team: {
      id: 2,
      name: "EcoWarriors",
      description: "Environmental sustainability advocates",
      revealed: true,
      created_at: "2024-01-10T00:00:00Z",
      member_count: 3
    },
    task_completion_percentage: 0,
    idea_count: 8
  },
  {
    id: 3,
    name: "Course Planning Assistant",
    description: "AI-powered tool to help students plan their academic journey, suggesting optimal course sequences, identifying prerequisites, and predicting graduation timelines.",
    stage: ProjectStage.DONE,
    updated_at: "2024-01-13T09:15:00Z",
    team: {
      id: 3,
      name: "AcademicAI",
      description: "AI solutions for academic success",
      revealed: true,
      created_at: "2023-12-15T00:00:00Z",
      member_count: 4
    },
    task_completion_percentage: 100,
    idea_count: 15
  },
  {
    id: 4,
    name: "Campus Safety Network",
    description: "Real-time safety monitoring system with emergency alerts, safe walk companions, and incident reporting for the UTM campus community.",
    stage: ProjectStage.DEVELOPMENT,
    updated_at: "2024-01-12T16:45:00Z",
    team: {
      id: 4,
      name: "SafeGuard",
      description: "Campus safety technology team",
      revealed: true,
      created_at: "2024-01-05T00:00:00Z",
      member_count: 6
    },
    task_completion_percentage: 45,
    idea_count: 9
  },
  {
    id: 5,
    name: "Digital Student Services Hub",
    description: "Centralized portal for all student services including registration, financial aid, housing applications, and academic advising appointments.",
    stage: ProjectStage.BRAINSTORMING,
    updated_at: "2024-01-11T11:30:00Z",
    team: {
      id: 5,
      name: "ServiceSync",
      description: "Streamlining student services",
      revealed: true,
      created_at: "2024-01-08T00:00:00Z",
      member_count: 7
    },
    task_completion_percentage: 0,
    idea_count: 6
  },
  {
    id: 6,
    name: "Research Collaboration Platform",
    description: "Platform connecting undergraduate students with research opportunities, faculty mentors, and peer researchers across different departments.",
    stage: ProjectStage.DEVELOPMENT,
    updated_at: "2024-01-10T13:20:00Z",
    team: {
      id: 6,
      name: "ResearchConnect",
      description: "Bridging research gaps",
      revealed: true,
      created_at: "2023-12-20T00:00:00Z",
      member_count: 4
    },
    task_completion_percentage: 78,
    idea_count: 11
  }
];

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>(dummyProjects);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>(dummyProjects);
  const [loading, setLoading] = useState(false);

  const handleStageFilter = (filter: string) => {
    setLoading(true);
    
    // Simulate API call delay
    setTimeout(() => {
      let filtered = [...projects];
      
      switch (filter) {
        case 'brainstorming':
          filtered = projects.filter(p => p.stage === ProjectStage.BRAINSTORMING);
          break;
        case 'development':
          filtered = projects.filter(p => p.stage === ProjectStage.DEVELOPMENT);
          break;
        case 'done':
          filtered = projects.filter(p => p.stage === ProjectStage.DONE);
          break;
        case 'recent':
          filtered = projects.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
          break;
        case 'top':
          filtered = projects.sort((a, b) => b.idea_count - a.idea_count);
          break;
        case 'all':
        default:
          filtered = projects;
          break;
      }
      
      setFilteredProjects(filtered);
      setLoading(false);
    }, 300);
  };

  return (
    <Layout>
      <div className="w-full justify-center items-start flex flex-col px-4">
        <h1 className="text-[36px] font-semibold text-center mb-[19px]">
          Projects
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Explore and join existing projects or start your own collaborative initiative
        </p>
      </div>

      <div className="mt-4">
        {loading && filteredProjects.length === 0 ? (
          <div className="flex justify-center mt-8">
            <p>Loading projects...</p>
          </div>
        ) : (
          <div className="flex justify-center mr-[200px] mt-[70px] mb-[40px] min-w-[500px]">
            <ProjectList
              projects={filteredProjects}
              allowFilters={['All Projects', 'Brainstorming', 'Development', 'Completed', 'Recent', 'Most Active']}
              onStageFilter={handleStageFilter}
            />
          </div>
        )}
      </div>
    </Layout>
  );
}
