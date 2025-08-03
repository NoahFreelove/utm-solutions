import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import ProConInputs from '@/components/ProConInputs';
import type { proCon } from '@/pages/ChallengePage';
import type { proConsType } from '@/components/types';
import { useState, useEffect } from 'react';
import {
  createSolution,
  createProCon,
  updateSolution,
  updateProCon,
  deleteProCon,
} from '@/lib/api';

interface SolutionDialogProps {
  type: 'create' | 'edit';
  id: number;
  pros: proCon[];
  setPros: (val: proCon[]) => void;
  cons: proCon[];
  setCons: (val: proCon[]) => void;
  fetchChallengeData: () => Promise<void>;
  anonymous?: boolean;
  text?: string;
  existingProsCons?: proCon[];
  solutionId?: number;
}

export default function SolutionDialog({
  type,
  id,
  pros,
  setPros,
  cons,
  setCons,
  fetchChallengeData,
  anonymous,
  text,
  existingProsCons,
  solutionId,
}: SolutionDialogProps) {
  // console.log('anonymous:', anonymous);
  const [openSolutionDialog, setOpenSolutionDialog] = useState<boolean>(false);
  const [anon, setAnon] = useState<boolean>(anonymous ? anonymous : false);
  const [solutionErr, setSolutionErr] = useState<boolean>(false);
  const [proConErr, setProConErr] = useState<'pro' | 'con' | 'procon' | null>(null);
  const [solutionText, setSolutionText] = useState<string>(text ? text : '');
  const [existingProsConsData, setExistingProsConsData] = useState<proCon[]>([]);
  const [originalProsCons, setOriginalProsCons] = useState<proCon[]>([]);
  // console.log('solution dialog procon:', pros, cons);

  useEffect(() => {
    if (type === 'edit' && existingProsCons && openSolutionDialog) {
      const existingPros = existingProsCons
        .filter((item) => item.type === 'pro')
        .map((item) => ({
          title: item.title,
          body: item.body,
          type: item.type as 'pro' | 'con',
          id: item.id,
          author_name: item.author_name,
          author_id: item.author_id,
        }));

      const existingCons = existingProsCons
        .filter((item) => item.type === 'con')
        .map((item) => ({
          title: item.title,
          body: item.body,
          type: item.type as 'pro' | 'con',
          id: item.id,
          author_name: item.author_name,
          author_id: item.author_id,
        }));

      setPros(existingPros);
      setCons(existingCons);
      setExistingProsConsData(existingProsCons);
      setOriginalProsCons(existingProsCons);

      if (anonymous !== undefined) {
        setAnon(anonymous);
      }
    }
  }, [type, existingProsCons, openSolutionDialog, setPros, setCons, anonymous]);

  const handleSolutionSubmit = async () => {
    if (!solutionText) {
      setSolutionErr(true);
      return;
    }
    const incompleteProFields = pros.some((pro) => !pro.title.trim() || !pro.body.trim());
    if (incompleteProFields) {
      setProConErr('pro');
      return;
    }
    const incompleteConFields = cons.some((con) => !con.title.trim() || !con.body.trim());
    if (incompleteConFields) {
      setProConErr('con');
      return;
    }

    if (type === 'create') {
      const submitSolution = await createSolution(Number(id), solutionText, anon);
      const mergedProCon = pros.concat(cons);
      for (const procon of mergedProCon) {
        if (procon.title && procon.body) {
          await createProCon(
            Number(submitSolution.id),
            procon.title,
            procon.body,
            procon.type,
            anon
          );
        }
      }
      if (submitSolution.success) {
        setOpenSolutionDialog(false);
        setSolutionText('');
        setAnon(false);
        await fetchChallengeData();
        console.log('solution submitted', submitSolution);
      } else {
        console.log('failed to submit solution');
      }
    } else if (type === 'edit' && solutionId) {
      const updateResult = await updateSolution(solutionId, solutionText, anon);
      if (updateResult.success) {
        const mergedProCon = pros.concat(cons);

        const originalPros = originalProsCons.filter((item) => item.type === 'pro');
        const originalCons = originalProsCons.filter((item) => item.type === 'con');

        for (let i = 0; i < pros.length; i++) {
          const pro = pros[i];
          if (pro.title && pro.body) {
            if (i < originalPros.length) {
              await updateProCon(originalPros[i].id, pro.title, pro.body, pro.type, anon);
            } else {
              await createProCon(solutionId, pro.title, pro.body, pro.type, anon);
            }
          }
        }

        for (let i = 0; i < cons.length; i++) {
          const con = cons[i];
          if (con.title && con.body) {
            if (i < originalCons.length) {
              await updateProCon(originalCons[i].id, con.title, con.body, con.type, anon);
            } else {
              await createProCon(solutionId, con.title, con.body, con.type, anon);
            }
          }
        }

        for (let i = pros.length; i < originalPros.length; i++) {
          await deleteProCon(originalPros[i].id);
        }

        for (let i = cons.length; i < originalCons.length; i++) {
          await deleteProCon(originalCons[i].id);
        }

        setOpenSolutionDialog(false);
        setSolutionText('');
        setAnon(false);
        await fetchChallengeData();
        console.log('solution updated', updateResult);
      } else {
        console.log('failed to update solution');
      }
    }
    return;
  };

  useEffect(() => {
    if (openSolutionDialog === false) {
      setPros([]);
      setCons([]);
      setSolutionErr(false);
      setProConErr(null);
      setAnon(false);
      setSolutionText(type === 'create' ? '' : text ? text : '');
    }
  }, [openSolutionDialog]);

  return (
    <Dialog open={openSolutionDialog} onOpenChange={setOpenSolutionDialog}>
      <DialogTrigger
        className={`cursor-pointer ${
          type === 'create'
            ? 'px-4 h-[38px] border rounded-lg text-sm shadow hover:bg-blue-600 hover:text-white'
            : 'border text-sm px-4 h-[25px] text-center items-center flex justify-center rounded-full shadow-xs cursor-pointer hover:bg-blue-600 hover:text-white'
        }`}
      >
        {type === 'create' ? 'Add Solution' : 'Edit'}
      </DialogTrigger>
      <DialogContent className="overflow-y-auto max-h-[600px]">
        <DialogHeader className="font-semibold text-xl">
          <DialogTitle className="text-xl">
            {type === 'create' ? 'Propose a Solution' : 'Edit Solution'}
          </DialogTitle>
          <DialogDescription>
            {type === 'create'
              ? 'Submit your thoughts to help solve this challenge.'
              : 'Update your thoughts to help solve this challenge.'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center space-x-2">
          <p className="text-sm">Anonymous</p>
          <Switch checked={anon} onCheckedChange={setAnon} />
        </div>

        <textarea
          className="border p-2 rounded-lg w-full min-h-[42px] max-h-[350px]"
          placeholder="Enter thoughts and feedback"
          value={solutionText}
          onChange={(e) => setSolutionText(e.target.value)}
        />

        <div className="flex">
          {solutionErr && <p className="text-red-500 text-sm">Cannot submit empty solution</p>}
          <button
            className="ml-auto mr-3 bg-gray-100 shadow-sm hover:bg-blue-600 hover:text-white px-6 py-[3px] rounded-lg cursor-pointer"
            onClick={handleSolutionSubmit}
          >
            Send
          </button>
        </div>

        <ProConInputs lst={pros} setLst={setPros} err={proConErr} PorC="Pro" />
        <div className="h-2" />
        <ProConInputs lst={cons} setLst={setCons} err={proConErr} PorC="Con" />
      </DialogContent>
    </Dialog>
  );
}
