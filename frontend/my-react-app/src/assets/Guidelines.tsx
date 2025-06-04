import React from 'react';
import {Star} from 'lucide-react';

interface GuidelineItemProps {
    title: string;
    description: string;
}

const GuidelineItem: React.FC<GuidelineItemProps> = ({title, description}) => (
    <div className="flex items-start gap-3 mb-4 last:mb-0">
        <div className="w-2 h-2 bg-black rounded-full mt-2 flex-shrink-0"></div>
        <div>
            <span className="font-semibold text-gray-900">{title}</span>
            <span className="text-gray-700"> – {description}</span>
        </div>
    </div>
);

const Guidelines: React.FC = () => {
    const guidelines = [
        {
            title: "No Complaining",
            description: "Share challenges only if you're seeking solutions."
        },
        {
            title: "Bring Ideas, Not Problems",
            description: "If you spot a flaw, propose a fix or improvement."
        },
        {
            title: "Don't Vent",
            description: "Turn frustration into feature suggestions or prototypes."
        },
        {
            title: "Check Before You Post",
            description: "Always search the channel or doc before posting. If it exists, contribute there."
        }
    ];

    return (
        <div className="w-full lg:w-[270px] h-[298px]">
            <div className="bg-white p-6 rounded-[5px] shadow-lg">

                <div className="flex items-center gap-2 mb-6">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500"/>
                    <h2 className="text-[13px] text-gray-900">Guidelines</h2>
                </div>

                <div className="space-y-0 text-[11px]">
                    {guidelines.map((guideline, index) => (
                        <GuidelineItem
                            key={index}
                            title={guideline.title}
                            description={guideline.description}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Guidelines;