import ProjectCard from './ProjectCard';
import { useState } from 'react';
import PageController from './PageController';
import { type Project, ProjectStage } from "@/components/types.ts";

interface ProjectListProps {
  projects: Project[];
  onStageFilter: (stage: string) => void;
  allowFilters: string[] | undefined;
}

export default function ProjectList({ projects, onStageFilter, allowFilters }: ProjectListProps) {
  const [pageNum, setPageNum] = useState<number>(0);

  return (
    <div>
      <div className="mb-10">
        <ProjectFilterCategories onStageFilter={onStageFilter} allowFilters={allowFilters} />
      </div>
      {(projects?.length === 0) && (
        <div className="text-center text-black">
          No projects available...
        </div>
      )}
      <div className="space-y-4">
        {projects
          .map((project, key) => (
            <div key={key}>
              <ProjectCard {...project} />
            </div>
          ))
          .slice(pageNum * 4, pageNum * 4 + 4)}
      </div>
      <div className="mt-10 flex justify-center">
        <PageController
          pages={Math.ceil(projects.length / 4)}
          currPage={pageNum}
          setPages={setPageNum}
        />
      </div>
    </div>
  );
}

function ProjectFilterCategories({ onStageFilter, allowFilters }: { onStageFilter: (stage: string) => void, allowFilters: string[] | undefined }) {
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter);
    onStageFilter(filter);
  };

  const filters = [
    { key: 'all', label: 'All Projects' },
    { key: 'brainstorming', label: 'Brainstorming' },
    { key: 'development', label: 'Development' },
    { key: 'done', label: 'Completed' },
    { key: 'recent', label: 'Recent' },
    { key: 'top', label: 'Most Active' }
  ];

  const availableFilters = allowFilters 
    ? filters.filter(filter => allowFilters.includes(filter.label) || filter.key === 'all')
    : filters;

  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {availableFilters.map((filter) => (
        <button
          key={filter.key}
          onClick={() => handleFilterChange(filter.key)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            activeFilter === filter.key
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
} 