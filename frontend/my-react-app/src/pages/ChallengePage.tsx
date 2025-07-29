//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * ChallengePage.tsx
 * Page for viewing individual challenges with solutions and discussion.
 */

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { redirect, useNavigate, useParams } from 'react-router-dom';
import {
  getPostById,
  logPostView,
  createSolution,
  createProCon,
  deleteSolution,
  promoteSolutionToProject,
} from '@/lib/api';
import type { Post, Solution, proConsType } from '@/components/types';
import PostView from '@/components/PostView';
import Layout from '@/components/Layout';
import { Skeleton } from '@/components/ui/skeleton';
import ThreadView from '@/components/ThreadView.tsx';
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
import SolutionCard from '@/components/SolutionCard';

export type proCon = {
  id: number;
  title: string;
  body: string;
  type: 'pro' | 'con';
  author_name: string;
  author_id: string;
};

/**
 * ChallengePage Component
 * Displays individual challenge with solutions and discussion thread.
 */
const ChallengePage = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [challenge, setChallenge] = useState<Post | null>(null);
  const [solutions, setSolutions] = useState<Solution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [promotionError, setPromotionError] = useState<string | null>(null);
  const navigate = useNavigate();
  const [solutionText, setSolutionText] = useState<string>('');
  const [solutionErr, setSolutionErr] = useState<boolean>(false);
  const [openSolutionDialog, setOpenSolutionDialog] = useState<boolean>(false);
  const [pros, setPros] = useState<proCon[]>([]);
  const [cons, setCons] = useState<proCon[]>([]);
  const [proConErr, setProConErr] = useState<'pro' | 'con' | 'procon' | null>(null);
  const [proConList, setProConList] = useState<Record<number, proCon[]>>({});
  const [anon, setAnon] = useState<boolean>(false);

  const fetchChallengeData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (id) {
        const challengeRes = await getPostById(id);
        if (challengeRes.success) {
          if (challengeRes.data.type !== 'challenge') {
            setError('This is not a challenge post.');
          } else {
            setChallenge(challengeRes.data);
            if (id) {
              await logPostView(id);
            }

            // Record viewed post id locally
            try {
              const viewedRaw = localStorage.getItem('viewedPostIds');
              const viewed: number[] = viewedRaw ? JSON.parse(viewedRaw) : [];
              const postIdNum = Number(id);
              if (!isNaN(postIdNum) && !viewed.includes(postIdNum)) {
                viewed.push(postIdNum);
                localStorage.setItem('viewedPostIds', JSON.stringify(viewed));
              }
            } catch (e) {
              console.error('Failed to record viewed challenge locally', e);
            }
            setSolutions(challengeRes.data.solutions);
            console.log(challengeRes.data.solutions);
            for (const solution of challengeRes.data.solutions) {
              if (Array.isArray(solution.prosCons)) {
                setProConList((prev) => ({
                  ...prev,
                  [solution.id]: solution.prosCons.map((item: proConsType) => ({
                    id: item.id,
                    title: item.title,
                    body: item.bodyMd,
                    type: item.type,
                    author_name: item.author.first_name && item.author.last_name
                      ? `${item.author.first_name} ${item.author.last_name}`
                      : item.author.anonAlias,
                    author_id: item.author.id,
                  })),
                }));
              }

            }
          }
        } else {
          setError(challengeRes.message);
        }
      }
    } catch (e) {
      setError('An unexpected error occurred.');
      throw e;
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchChallengeData();
    }
  }, [id, fetchChallengeData]);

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
    const submitSolution = await createSolution(Number(id), solutionText, anon);
    const mergedProCon = pros.concat(cons);
    for (const procon of mergedProCon) {
      if (procon.title && procon.body) {
        await createProCon(Number(submitSolution.id), procon.title, procon.body, procon.type, anon);
      }
    }
    if (submitSolution.success) {
      setOpenSolutionDialog(false);
      setSolutionText('');
      setAnon(false);
      fetchChallengeData();
      console.log('solution submitted', submitSolution);
    } else {
      console.log('failed to submit solution');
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
    }
  }, [openSolutionDialog]);

  const handleDeleteSolution = async (id: number) => {
    try {
      await deleteSolution(id);
      setSolutions((prev) => prev.filter((solution) => solution.id !== id));
    } catch (error) {
      console.error('Error deleting solution:', error);
    }
  };

  const handlePromoteToProject = async (projectData: { title: string; description: string; solutionId: number }) => {
    try {
      setPromotionError(null); // Clear any previous promotion errors
      const result = await promoteSolutionToProject(projectData.solutionId, projectData.title, projectData.description);
      if (result.success) {
        navigate(`/project/${result.data?.id}`);
      } else {
        setPromotionError(`Failed to promote solution to project: ${result.message}`);
      }
    } catch (error) {
      console.error('Error promoting solution to project:', error);
      setPromotionError('An unexpected error occurred while promoting the solution to a project.');
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="p-4 max-w-4xl mx-auto">
          <Skeleton className="h-8 w-1/2 mb-4" />
          <Skeleton className="h-4 w-1/4 mb-4" />
          <Skeleton className="h-64 w-full" />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="text-center p-8 text-red-500">{error}</div>
      </Layout>
    );
  }

  if (!challenge) {
    return (
      <Layout>
        <div className="text-center p-8">Challenge not found</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto p-4">
        <PostView post={challenge} />
        
        {/* Promotion Error Display */}
        {promotionError && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <p className="text-red-700 font-medium">Promotion Error</p>
            </div>
            <p className="text-red-600 mt-1">{promotionError}</p>
            <button 
              onClick={() => setPromotionError(null)}
              className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="mt-8">
          <div className="flex justify-between w-full">
            <h2 className="text-2xl font-bold mb-4">Solutions</h2>
            <Dialog
              open={openSolutionDialog}
              onOpenChange={(isOpen) => setOpenSolutionDialog(isOpen)}
            >
              <DialogTrigger className="px-4 h-[38px] border rounded-lg text-sm shadow hover:bg-blue-600 hover:text-white">
                Add Solution
              </DialogTrigger>
              <DialogContent>
                <DialogHeader className="font-semibold text-xl">
                  <DialogTitle className="text-xl">Propose a Solution</DialogTitle>
                  <DialogDescription>
                    Submit your thoughts to help solve this challenge.
                  </DialogDescription>
                </DialogHeader>
                <div className="flex items-center space-x-2">
                  <p className="text-sm">Anonymous</p>
                  <Switch className="mt-[1px]" checked={anon} onCheckedChange={setAnon} />
                </div>
                <textarea
                  className="border p-2 rounded-lg w-full min-h-[42px] max-h-[350px]"
                  placeholder="Enter thoughts and feedback"
                  onChange={(e) => setSolutionText(e.target.value)}
                />
                <div className="flex">
                  {solutionErr && (
                    <p className="text-red-500 text-sm">Cannot submit empty solution</p>
                  )}
                  <button
                    className="ml-auto mr-3 bg-gray-100 shadow-sm hover:bg-blue-600 hover:text-white px-6 py-[3px] rounded-lg"
                    onClick={() => handleSolutionSubmit()}
                  >
                    Send
                  </button>
                </div>
                <ProConInputs lst={pros} setLst={setPros} err={proConErr} PorC={'Pro'} />
                <div className="h-2" />
                <ProConInputs lst={cons} setLst={setCons} err={proConErr} PorC={'Con'} />
              </DialogContent>
            </Dialog>
          </div>
          {solutions.length > 0 ? (
            <div className="space-y-6">
              {solutions.map((solution) => (
                <SolutionCard
                  key={solution.id}
                  challengeId={Number(id)}
                  solution={solution}
                  initialProConList={proConList[solution.id] || []}
                  onPromoteToProject={handlePromoteToProject}
                  onSolutionDeleted={handleDeleteSolution}
                />
              ))}
            </div>
          ) : (
            <p>No solutions have been submitted yet.</p>
          )}
        </div>

        <div className="mt-8">
          <h2 className="text-2xl font-bold mb-4">Discussion</h2>
          <ThreadView id={challenge.id} type="post" />
        </div>
      </div>
    </Layout>
  );
};

export default ChallengePage;
