import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import SkillBlock from '@/components/SkillBlock';
import Layout from "@/components/Layout.tsx";
import { getValidAttributes, updateUserAttributes } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

export type Skill = {
  id: number;
  name: string;
  description: string;
};

export default function StrengthsPage() {
  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<Set<string>>(new Set());
  const { user, checkLoggedIn } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAttributes = async () => {
      const res = await getValidAttributes();
      if (res.success) {
        setAllSkills(res.data);
      }
    };
    fetchAttributes();
  }, []);

  useEffect(() => {
    if (user?.attributes?.strengths) {
      setSelectedSkills(new Set(user.attributes.strengths));
    }
  }, [user]);

  const handleSelectSkill = (skillName: string) => {
    const newSelectedSkills = new Set(selectedSkills);
    if (newSelectedSkills.has(skillName)) {
      newSelectedSkills.delete(skillName);
    } else {
      newSelectedSkills.add(skillName);
    }
    setSelectedSkills(newSelectedSkills);
  };

  const handleReturn = async () => {
    const strengths = Array.from(selectedSkills).map(name => ({ name, isWeakness: false }));
    const weaknesses = user?.attributes?.weaknesses?.map((name: string) => ({ name, isWeakness: true })) || [];
    await updateUserAttributes([...strengths, ...weaknesses]);
    await checkLoggedIn();
    navigate('/profile');
  };

  return (
    <Layout>
      <div className="flex justify-end px-[50px] pt-[35px] pb-[15px]">
        <h1 className="mx-auto text-[40px] font-inter font-bold">Select Your Strengths</h1>
        <button
          className="h-[45px] mt-[40px] w-[100px] flex justify-center items-center border bg-blue-600 text-white rounded-lg"
          onClick={handleReturn}
        >
          Return
        </button>
      </div>
      <div
        className="grid gap-6 px-[50px] 
          grid-cols-1 
          sm:grid-cols-2 
          md:grid-cols-3 
          lg:grid-cols-4"
        style={{
          margin: '15px 0',
        }}
      >
        {allSkills.map((skill) => (
          <SkillBlock
            key={skill.id}
            name={skill.name}
            description={skill.description}
            adder={false}
            selected={selectedSkills.has(skill.name)}
            onSelect={() => handleSelectSkill(skill.name)}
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
