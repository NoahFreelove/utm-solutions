//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * SkillBlock.tsx
 * Interactive skill selection component with dialog for adding custom skills.
 */

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import NewSkillField from '@/components/NewSkillField';
import type { Skill } from '@/pages/Strengths';

interface SkillProps {
  name: string;
  description: string;
  adder: boolean;
  addSkill?: (skill: Omit<Skill, 'id'>) => void;
  selected?: boolean;
  onSelect?: () => void;
}

/**
 * SkillBlock Component
 * Displays skill cards with selection state or custom skill creation dialog.
 */
export default function SkillBlock({ name, description, adder, addSkill, selected, onSelect }: SkillProps) {
  const [skillAddOpen, setSkillAddOpen] = useState<boolean>(false);
  const [skillName, setSkillName] = useState('');
  const skillNameLen = 25;
  const [skillDesc, setSkillDesc] = useState('');
  const skillDescLen = 75;
  const [fillNameWarn, setFillNameWarn] = useState<boolean>(false);
  const [fillDescWarn, setFillDescWarn] = useState<boolean>(false);

  /**
   * Resets form state when dialog is closed.
   */
  useEffect(() => {
    if (!skillAddOpen) {
      setFillDescWarn(false);
      setFillNameWarn(false);
      setSkillName('');
      setSkillDesc('');
    }
  }, [skillAddOpen]);

  return (
    <div
      className={`h-full ${
        !adder
          ? `${
              selected ? 'border-blue-700 border-2' : 'border-2 border-transparent'
            } rounded-2xl p-[1px]`
          : 'border-2 p-[1px] rounded-2xl border-transparent'
      }`}
    >
      <div
        onClick={() => (!adder ? onSelect && onSelect() : setSkillAddOpen(true))}
        className={`h-full ${
          !adder
            ? `${selected ? 'bg-blue-100 border-blue-700 border-2' : 'border-2'}`
            : 'border-[2.5px] border-dashed hover:scale-101'
        } p-2 min-h-[102.2px] flex justify-between rounded-xl hover:cursor-pointer`}
      >
        <div>
          <h1 className="font-semibold font-inter text-[20px] select-none">{name}</h1>
          <p className="font-poppins pt-[5px] select-none">{description}</p>
        </div>
        {!adder && (
          <div
            className={`min-h-[35px] max-h-[35px] min-w-[35px] max-w-[35px] mr-[20px] rounded-full mt-[15px] border shadow-xs ${
              selected
                ? 'bg-blue-800 shadow-blue-700 border-blue-700'
                : 'bg-blue-100 shadow-blue-300 border-blue-300'
            }`}
          />
        )}
        {adder && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 448 512"
            height="35"
            width="35"
            className="mr-[20px] my-auto"
            fill="#666666"
          >
            <path d="M64 80c-8.8 0-16 7.2-16 16l0 320c0 8.8 7.2 16 16 16l320 0c8.8 0 16-7.2 16-16l0-320c0-8.8-7.2-16-16-16L64 80zM0 96C0 60.7 28.7 32 64 32l320 0c35.3 0 64 28.7 64 64l0 320c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96zM200 344l0-64-64 0c-13.3 0-24-10.7-24-24s10.7-24 24-24l64 0 0-64c0-13.3 10.7-24 24-24s24 10.7 24 24l0 64 64 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-64 0 0 64c0 13.3-10.7 24-24 24s-24-10.7-24-24z" />
          </svg>
        )}
      </div>
      <Dialog open={skillAddOpen} onOpenChange={setSkillAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[30px] font-inter">Add Skill</DialogTitle>
          </DialogHeader>
          <NewSkillField
            type="Name"
            val={skillName}
            length={skillNameLen}
            changeVal={setSkillName}
            warn={fillNameWarn}
          />
          <NewSkillField
            type="Description"
            val={skillDesc}
            length={skillDescLen}
            changeVal={setSkillDesc}
            warn={fillDescWarn}
          />
          <button
            className="bg-blue-800 shadow-xs shadow-blue-700 text-white w-[100px] h-[30px] mx-auto rounded-md"
            onClick={() => {
              if (!skillName && !skillDesc) {
                setFillNameWarn(true);
                setFillDescWarn(true);
              } else if (!skillName) {
                setFillNameWarn(true);
                setFillDescWarn(false);
              } else if (!skillDesc) {
                setFillDescWarn(true);
                setFillNameWarn(false);
              } else {
                if (addSkill) {
                  addSkill({ name: skillName, description: skillDesc });
                }
                setFillNameWarn(false);
                setFillDescWarn(false);
                setSkillAddOpen(false);
              }
            }}
          >
            Add
          </button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
