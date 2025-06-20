import { Link } from 'react-router-dom';
import { useState } from 'react';
import SkillBlock from '@/components/SkillBlock';
import Layout from "@/components/Layout.tsx";

export type Skill = {
  id: number;
  name: string;
  description: string;
};

export default function StrengthsPage() {
  // @ts-ignore
  const [skills, setSkills] = useState<Skill[]>([
    {
      id: 1,
      name: 'Administrative Management',
      description: ' Organizing and overseeing daily operations.',
    },
    { id: 2, name: 'Data Analysis', description: 'Interpreting data to make informed decisions.' },
    {
      id: 3,
      name: 'Creative Design',
      description: 'Crafting visually appealing and original content.',
    },
    { id: 4, name: 'Tech Savy', description: 'Quickly adapting to and using new technologies.' },
    { id: 5, name: 'Communication', description: 'Clearly conveying ideas and information.' },
    { id: 6, name: 'Marketing', description: 'Promoting products to reach target audiences.' },
    {
      id: 7,
      name: 'Innovative Ideas',
      description: 'Generating unique, forward-thinking solutions.',
    },
    {
      id: 8,
      name: 'Numbers and Calculations',
      description: 'Working confidently with numerical data.',
    },
    {
      id: 9,
      name: 'Negotiation',
      description: 'Reaching agreements through persuasion and strategy.',
    },
    { id: 10, name: 'Public Speaking', description: 'Confidently presenting to an audience.' },
    {
      id: 11,
      name: 'Effective Writing',
      description: 'Crafting clear and compelling written content.',
    },
    {
      id: 12,
      name: 'Project Management',
      description: 'Planning and executing tasks to meet goals.',
    },
    {
      id: 13,
      name: 'Attention to Detail',
      description: 'Catching small errors and inconsistencies.',
    },
    {
      id: 14,
      name: 'Critical Thinking',
      description: 'Analyzing problems to find logical solutions.',
    },
    { id: 15, name: 'Resourcefulness', description: 'Solving problems with available tools.' },
    { id: 16, name: 'Hands on', description: 'Learning and working through direct action.' },
    { id: 17, name: 'Leadership', description: 'Guiding and inspiring others toward a goal.' },
  ]);
  // See comment at bottom for disabling reasoning
  /*const addSkill = (newSkill: Omit<Skill, 'id'>) => {
    const maxId = skills.length > 0 ? Math.max(...skills.map((s) => s.id)) : 0;
    setSkills([...skills, { ...newSkill, id: maxId + 1 }]);
  };*/

  return (
    <Layout>
      <div className="flex justify-end px-[50px] pt-[35px] pb-[15px]">
        <h1 className="mx-auto text-[40px] font-inter font-bold">Select Your Strengths</h1>
        <Link
          className="h-[45px] mt-[40px] w-[100px] flex justify-center items-center border bg-blue-600 text-white rounded-lg"
          to="/Profile"
        >
          Return
        </Link>
      </div>
      <div
        className="grid gap-6 px-[50px] 
          grid-cols-1 
          sm:grid-cols-2 
          md:grid-cols-3 
          lg:grid-cols-4"
        items-stretch
        style={{
          margin: '15px 0',
        }}
      >
        {skills.map((skill) => (
          <SkillBlock
            key={skill.id}
            name={skill.name}
            description={skill.description}
            adder={false}
          />
        ))}
       {/* Disabled temporarily as we figure out how we want custom skills to work - and how we will filter for bloat*/}
       {/* <SkillBlock
          name="Add Skill"
          description="Add a custom skill"
          adder={true}
          addSkill={addSkill}
        />*/}
      </div>
    </Layout>
  );
}
