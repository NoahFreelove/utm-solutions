import ReactMarkdown from 'react-markdown';
import { UserGroupIcon, CheckCircleIcon, LightBulbIcon } from '@heroicons/react/24/outline';
import { type Project, type ProjectStage } from "@/components/types.ts";
import { useNavigate } from "react-router-dom";

function truncateWords(text: string, maxWords: number) {
    const words = text.split(' ');
    return words.length > maxWords ? words.slice(0, maxWords).join(' ') + '...' : text;
}

function convertToFriendlyTime(updatedAt: string): string {
    const prefix: string = "Updated ";
    const date = new Date(updatedAt);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const diffDays = Math.floor(diff / (1000 * 60 * 60 * 24));
    if(diffDays < 1)
        return prefix + "Today";
    return prefix + date.toLocaleDateString();
}

function getStageColor(stage: ProjectStage) {
    switch(stage) {
        case 'brainstorming':
            return 'bg-yellow-500 text-white';
        case 'development':
            return 'bg-blue-600 text-white';
        case 'done':
            return 'bg-green-600 text-white';
        default:
            return 'bg-gray-500 text-white';
    }
}

function getStageDisplayName(stage: ProjectStage) {
    switch(stage) {
        case 'brainstorming':
            return 'Brainstorming';
        case 'development':
            return 'Development';
        case 'done':
            return 'Completed';
        default:
            return stage;
    }
}

export default function ProjectCard({
    id,
    name,
    description,
    stage,
    updated_at,
    team,
    task_completion_percentage,
    idea_count
}: Project) {
    const navigate = useNavigate();
    
    return (
        <div
            className="bg-white hover:bg-gray-50 cursor-pointer rounded-xl p-5 shadow-md border md:max-w-2xl max-w-lg w-full min-w-[500px] relative"
            onClick={() => {
                navigate("/project/" + id);
            }}
        >
            {/* Stage Label */}
            <div className="absolute -top-3 left-5">
                <span className={`px-4 py-1 rounded-full text-sm font-medium ${getStageColor(stage)}`}>
                    {getStageDisplayName(stage)}
                </span>
            </div>

            {/* Team Info */}
            {team && (
                <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <UserGroupIcon className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                        <div className="text-sm font-medium text-gray-800">
                            {team.name}
                        </div>
                        <div className="text-xs text-gray-600">
                            {team.member_count} member{team.member_count !== 1 ? 's' : ''}
                        </div>
                    </div>
                    <div className="text-xs text-black">{convertToFriendlyTime(updated_at)}</div>
                </div>
            )}

            {/* Project Details */}
            <div className="mt-3">
                <h2 className="font-semibold text-[15px] text-gray-900 leading-snug">{name}</h2>
                {description && (
                    <div className="text-sm text-gray-700 mt-1 leading-relaxed prose prose-sm max-w-none">
                        <ReactMarkdown>{truncateWords(description, 30)}</ReactMarkdown>
                    </div>
                )}
            </div>

            {/* Progress Bar for Tasks */}
            {stage !== 'brainstorming' && (
                <div className="mt-3">
                    <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                        <span>Task Progress</span>
                        <span>{Math.round(task_completion_percentage)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                            style={{ width: `${task_completion_percentage}%` }}
                        ></div>
                    </div>
                </div>
            )}

            {/* Stats */}
            <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-4 text-black text-sm">
                    <div className="flex items-center gap-1">
                        <LightBulbIcon className="h-5 w-5 text-[#64758B]" />
                        <span>{idea_count} idea{idea_count !== 1 ? 's' : ''}</span>
                    </div>
                    {stage !== 'brainstorming' && (
                        <div className="flex items-center gap-1">
                            <CheckCircleIcon className="h-5 w-5 text-[#64758B]" />
                            <span>{Math.round(task_completion_percentage)}% complete</span>
                        </div>
                    )}
                </div>
                
                {/* Menu Icon */}
                <button className="text-gray-400 hover:text-gray-600 text-xl">⋮</button>
            </div>
        </div>
    );
} 