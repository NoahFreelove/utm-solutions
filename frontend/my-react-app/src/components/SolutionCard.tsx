import { useState, useEffect } from 'react';
import { ArrowUpIcon, ArrowDownIcon } from '@heroicons/react/24/outline';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import PromoteToProjectDialog from '@/components/PromoteToProjectDialog';
import PCList from '@/components/PCList';
import type { Solution, Challenge } from '@/components/types';
import {
  createComment,
  reactToComment,
  deleteSolution,
  getCommentsBySolutionId,
  getMyReactionForComment,
  checkIfAuthor,
  deleteCommentById,
} from '@/lib/api';
import SolutionDialog from './SolutionDialog';
import type { proCon } from '@/pages/ChallengePage';
import type { User } from '@/components/types.ts';
import { set } from 'date-fns';

type SolFeedback = {
  id: number;
  author_id: number;
  name: string | undefined;
  response: string;
  type: 'up' | 'down' | null;
};

interface SolutionCardProps {
  solution: Solution;
  user: User | null;
  challenge?: Challenge;
  initialProConList?: proCon[];
  onPromoteToProject?: (projectData: {
    title: string;
    description: string;
    solutionId: number;
  }) => void;
  onSolutionDeleted?: (solutionId: number) => void;
  challengeId: number;
  pros: proCon[];
  setPros: (val: proCon[]) => void;
  cons: proCon[];
  setCons: (val: proCon[]) => void;
  fetchChallengeData: () => Promise<void>;
  hasSolution?: boolean;
}

const SolutionCard = ({
  solution,
  user,
  challenge,
  initialProConList = [],
  onPromoteToProject,
  onSolutionDeleted,
  challengeId,
  pros,
  setPros,
  cons,
  setCons,
  fetchChallengeData,
  hasSolution = false,
}: SolutionCardProps) => {
  const [userVote, setUserVote] = useState<'up' | 'down' | null>(null);
  const [prosConsView, setProsConsView] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [openFeedbackDialog, setOpenFeedbackDialog] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [feedbackErr, setFeedbackErr] = useState<'response' | 'sentiment' | ''>('');
  const [anon, setAnon] = useState(false);
  const [solutionFeedback, setSolutionFeedback] = useState<SolFeedback[]>([]);
  const [proConList] = useState(initialProConList);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [currSol, setCurrSol] = useState<number | null>(null);
  const [amIAuthor, setAmIAuthor] = useState(false);
  const [hoverMessage, setHoverMessage] = useState<string>('');

  useEffect(() => {
    if (hoverMessage) {
      console.log('Cannot vote');
      const timer = setTimeout(() => setHoverMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [hoverMessage]);

  useEffect(() => {
    const loadFeedback = async () => {
      try {
        const comments = await getCommentsBySolutionId(solution.id);
        const feedbackData: SolFeedback[] = await Promise.all(
          comments.data.map(async (comment) => {
            const type = await getMyReactionForComment(comment.id);
            return {
              id: comment.id,
              author_id: comment.author.id,
              name:
                comment.author?.first_name || comment.author?.last_name
                  ? `${comment.author.first_name || ''} ${comment.author.last_name || ''}`.trim()
                  : 'Anonymous',
              response: comment.bodyMd,
              type:
                type.data?.kind === 'upvote'
                  ? 'up'
                  : type.data?.kind === 'downvote'
                  ? 'down'
                  : null,
            };
          })
        );
        setSolutionFeedback(feedbackData);
      } catch (error) {
        console.error('Error loading feedback:', error);
      }
    };

    const authorCheck = async () => {
      try {
        const res = await checkIfAuthor(challengeId);
        setAmIAuthor(res.data);
      } catch (error) {
        console.error('Error checking if user is author:', error);
        setAmIAuthor(false);
      }
    };

    loadFeedback();
    authorCheck();
  }, [solution.id]);

  // Reset state when feedback dialog closes
  useEffect(() => {
    const resetState = () => {
      if (openFeedbackDialog === false) {
        setFeedbackErr('');
        setFeedback('');
        if (!submitSuccess) {
          setUserVote(currSol ? null : userVote);
        }
        setSubmitSuccess(false);
        setCurrSol(null);
        setAnon(false);
      }
    };
    resetState();
  }, [openFeedbackDialog, submitSuccess, currSol, userVote]);

  const handleUpvote = () => {
    if (hasSolution) {
      setHoverMessage('Cannot vote on selected solution');
    } else {
      console.log('upvote clicked');
      setUserVote((prev) => (prev === 'up' ? null : 'up'));
      setOpenFeedbackDialog(true);
      setCurrSol(solution.id);
    }
  };

  const handleDownvote = () => {
    if (hasSolution) {
      setHoverMessage('Cannot vote on selected solution');
    } else {
      setUserVote((prev) => (prev === 'down' ? null : 'down'));
      setOpenFeedbackDialog(true);
      setCurrSol(solution.id);
    }
  };

  const handleFeedbackSubmit = async () => {
    if (feedback.trim() === '') {
      setFeedbackErr('response');
      return;
    }
    if (!userVote) {
      setFeedbackErr('sentiment');
      return;
    }

    try {
      setOpenFeedbackDialog(false);

      console.log('ANON Status:', anon);
      const res = await createComment({
        bodyMd: feedback.trim(),
        solutionId: solution.id,
        isAnonymous: anon,
      });
      setSolutionFeedback((prev) => [
        ...prev,
        {
          id: res.data.id,
          author_id: Number(user?.id),
          name: anon ? user?.anonAlias : `${user?.first_name} ${user?.last_name}`,
          response: feedback,
          type: userVote,
        },
      ]);

      if (userVote) {
        const response = await reactToComment(
          res.data.id,
          userVote === 'up' ? 'upvote' : 'downvote'
        );
        console.log('Voted', response.message);
      }

      setSubmitSuccess(true);
    } catch (error) {
      console.error('Error submitting feedback:', error);
    }
  };

  const handleDeleteSolution = async () => {
    try {
      await deleteSolution(solution.id);
      onSolutionDeleted?.(solution.id);
    } catch (error) {
      console.error('Error deleting solution:', error);
    }
  };

  const handleDeleteFeedback = async (feedback_id: number) => {
    try {
      await deleteCommentById(feedback_id);
      fetchChallengeData();
    } catch (error) {
      console.error('Error deleteing solution feedback');
    }
  };

  const handlePromoteToProject = (projectData: { title: string; description: string }) => {
    onPromoteToProject?.({ ...projectData, solutionId: solution.id });
  };
  // console.log('solution author:', solution.author.id);
  // console.log('user:', user.id);

  return (
    <div>
      <div className={`p-4 border shadow-xs ${prosConsView ? 'rounded-t-lg' : 'rounded-lg'}`}>
        <div className="flex justify-between">
          <div className="flex-1">
            <MarkdownRenderer content={solution.bodyMd} />
            {/* Accepted Solution Badge */}
            {challenge?.acceptedSolutionId === solution.id && (
              <div className="mt-3">
                <Badge variant="default" className="bg-green-600 text-white">
                  ✓ Accepted Solution
                </Badge>
              </div>
            )}
          </div>
          {solution.author.id === user?.id && (
            <div className="flex">
              {!hasSolution && (
                <SolutionDialog
                  type="edit"
                  id={challengeId}
                  pros={pros}
                  setPros={setPros}
                  cons={cons}
                  setCons={setCons}
                  fetchChallengeData={fetchChallengeData}
                  text={solution.bodyMd}
                  anonymous={solution.isAnonymous}
                  existingProsCons={solution.prosCons}
                  solutionId={solution.id}
                />
              )}
              <div
                className="mx-3 hover:bg-red-700 rounded-md min-h-7 max-h-7 min-w-7 max-w-7 flex items-center justify-center hover:fill-white cursor-pointer"
                onClick={handleDeleteSolution}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 15 15"
                  xmlns="http://www.w3.org/2000/svg"
                  className="fill-red-700 hover:fill-white w-full h-full p-1"
                >
                  <path
                    d="M5.5 1C5.22386 1 5 1.22386 5 1.5C5 1.77614 5.22386 2 5.5 2H9.5C9.77614 2 10 1.77614 10 1.5C10 1.22386 9.77614 1 9.5 1H5.5ZM3 3.5C3 3.22386 3.22386 3 3.5 3H5H10H11.5C11.7761 3 12 3.22386 12 3.5C12 3.77614 11.7761 4 11.5 4H11V12C11 12.5523 10.5523 13 10 13H5C4.44772 13 4 12.5523 4 12V4L3.5 4C3.22386 4 3 3.77614 3 3.5ZM5 4H10V12H5V4Z"
                    fillRule="evenodd"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          )}
        </div>
        <div className="flex max-lg:flex-col max-lg:space-y-2 justify-between mt-2 mr-4 relative">
          <div className="flex space-x-6">
            <p className="text-sm text-gray-500">
              Submitted by:{' '}
              {solution.isAnonymous
                ? solution.author.anonAlias
                : `${solution.author.first_name} ${solution.author.last_name}`}
            </p>
            <button
              className={`text-sm border rounded-xl px-3 shadow-xs hover:bg-gray-100 select-none ${
                prosConsView ? 'bg-gray-100' : ''
              }`}
              onClick={() => setProsConsView(!prosConsView)}
            >
              Pros & Cons
            </button>
          </div>
          {hoverMessage && (
            <div
              className="absolute -top-8 right-0 -translate-x-1/2 px-3 py-1 rounded bg-gray-100 text-red-700 text-xs rounded-lg pointer-events-none transition-opacity duration-500 opacity-100"
              style={{ zIndex: 1000 }}
            >
              {hoverMessage}
            </div>
          )}
          <div className="flex items-center gap-2">
            {!hasSolution && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleUpvote}
                  className={`flex items-center gap-1 px-3 py-1 rounded-full transition ${
                    userVote === 'up'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <ArrowUpIcon className="w-3 h-3" />
                  <span className="text-[13px]">Up</span>
                </button>
                <button
                  onClick={handleDownvote}
                  className={`flex items-center gap-1 px-3 py-1 rounded-full transition ${
                    userVote === 'down'
                      ? 'bg-red-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <ArrowDownIcon className="w-3 h-3" />
                  <span className="text-[13px]">Down</span>
                </button>
              </div>
            )}
            <div className="pl-5 flex">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 520 512"
                height={17}
                width={17}
                onClick={() => setShowFeedback(!showFeedback)}
                className={`cursor-pointer ${showFeedback ? 'fill-blue-500' : 'fill-black'}`}
              >
                <path d="M123.6 391.3c12.9-9.4 29.6-11.8 44.6-6.4c26.5 9.6 56.2 15.1 87.8 15.1c124.7 0 208-80.5 208-160s-83.3-160-208-160S48 160.5 48 240c0 32 12.4 62.8 35.7 89.2c8.6 9.7 12.8 22.5 11.8 35.5c-1.4 18.1-5.7 34.7-11.3 49.4c17-7.9 31.1-16.7 39.4-22.7zM21.2 431.9c1.8-2.7 3.5-5.4 5.1-8.1c10-16.6 19.5-38.4 21.4-62.9C17.7 326.8 0 285.1 0 240C0 125.1 114.6 32 256 32s256 93.1 256 208s-114.6 208-256 208c-37.1 0-72.3-6.4-104.1-17.9c-11.9 8.7-31.3 20.6-54.3 30.6c-15.1 6.6-32.3 12.6-50.1 16.1c-.8 .2-1.6 .3-2.4 .5c-4.4 .8-8.7 1.5-13.2 1.9c-.2 0-.5 .1-.7 .1c-5.1 .5-10.2 .8-15.3 .8c-6.5 0-12.3-3.9-14.8-9.9c-2.5-6-1.1-12.8 3.4-17.4c4.1-4.2 7.8-8.7 11.3-13.5c1.7-2.3 3.3-4.6 4.8-6.9l.3-.5z" />
              </svg>
              <p
                className={`text-sm ml-1 select-none ${
                  showFeedback ? 'text-blue-500' : 'text-black'
                }`}
              >
                {solutionFeedback?.length || 0}
              </p>
              <Dialog open={openFeedbackDialog} onOpenChange={setOpenFeedbackDialog}>
                <DialogContent>
                  <DialogHeader className="mb-6">
                    <DialogTitle>Thoughts and Feedback</DialogTitle>
                    <DialogDescription>Solution: {solution.bodyMd}</DialogDescription>
                  </DialogHeader>
                  <div className="flex justify-between">
                    <h3>Response:</h3>
                    <div className="flex space-x-2">
                      <h4>Sentiment:</h4>
                      <button
                        onClick={() => setUserVote('up')}
                        className={`flex items-center gap-1 px-3 py-[2px] rounded-full transition ${
                          userVote === 'up'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        <ArrowUpIcon className="h-3 w-3" />
                        <span className="text-[13px]">Up</span>
                      </button>
                      <button
                        onClick={() => setUserVote('down')}
                        className={`flex items-center gap-1 px-3 py-[2px] rounded-full transition ${
                          userVote === 'down'
                            ? 'bg-red-600 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        <ArrowDownIcon className="h-3 w-3" />
                        <span className="text-[13px]">Down</span>
                      </button>
                    </div>
                  </div>
                  <textarea
                    className="border p-2 rounded-lg w-full min-h-[42px] max-h-[350px]"
                    placeholder="Enter thoughts and feedback"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                  />
                  <div className="flex">
                    {feedbackErr && (
                      <p className="text-red-500 text-sm">Cannot submit empty {feedbackErr}</p>
                    )}
                    <div className="flex justify-between w-full items-center">
                      <div className="flex space-x-2">
                        <p className="text-sm">Anonymous</p>
                        <Switch className="mt-[2px]" checked={anon} onCheckedChange={setAnon} />
                      </div>
                      <button
                        className="ml-auto mr-3 bg-gray-100 shadow-sm hover:bg-blue-600 hover:text-white px-6 py-[3px] rounded-lg"
                        onClick={handleFeedbackSubmit}
                      >
                        Send
                      </button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      {/* Promote Action Bar */}
      {amIAuthor && (
        <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-t-0 px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex flex-col">
              <span className="text-sm font-medium text-gray-700">Like this solution?</span>
              <span className="text-xs text-gray-500">
                Turn it into a project and start building!
              </span>
            </div>
            <PromoteToProjectDialog
              solution={solution}
              trigger={
                <button className="flex items-center gap-2 px-6 py-3 rounded-lg transition bg-gradient-to-r from-green-600 to-blue-600 text-white hover:from-green-700 hover:to-blue-700 font-medium shadow-sm">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.293l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="text-sm">Promote to Project</span>
                </button>
              }
              onPromote={handlePromoteToProject}
            />
          </div>
        </div>
      )}

      {/* Pros & Cons Section */}
      {prosConsView && (
        <div className="flex w-full border border-t-0 rounded-b-lg p-4 bg-gray-50">
          <div className="w-[50%] pl-2">
            <PCList lst={proConList} type={'pro'} />
          </div>
          <div className="w-[50%]">
            <PCList lst={proConList} type={'con'} />
          </div>
        </div>
      )}

      {/* Feedback Section */}
      {showFeedback &&
        solutionFeedback?.map((feedback, idx) => (
          <div key={idx} className="border border-t-0 rounded-b-lg w-[97%] ml-auto p-3 bg-white">
            <div className="flex justify-between">
              <p className="mb-2">{feedback.response}</p>
              {feedback.author_id === Number(user?.id) && (
                <div
                  className="mx-3 hover:bg-red-700 rounded-md min-h-7 max-h-7 min-w-7 max-w-7 flex items-center justify-center hover:fill-white cursor-pointer"
                  onClick={() => handleDeleteFeedback(feedback.id)}
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 15 15"
                    xmlns="http://www.w3.org/2000/svg"
                    className="fill-red-700 hover:fill-white w-full h-full p-1"
                  >
                    <path
                      d="M5.5 1C5.22386 1 5 1.22386 5 1.5C5 1.77614 5.22386 2 5.5 2H9.5C9.77614 2 10 1.77614 10 1.5C10 1.22386 9.77614 1 9.5 1H5.5ZM3 3.5C3 3.22386 3.22386 3 3.5 3H5H10H11.5C11.7761 3 12 3.22386 12 3.5C12 3.77614 11.7761 4 11.5 4H11V12C11 12.5523 10.5523 13 10 13H5C4.44772 13 4 12.5523 4 12V4L3.5 4C3.22386 4 3 3.77614 3 3.5ZM5 4H10V12H5V4Z"
                      fillRule="evenodd"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              )}
            </div>
            <div className="flex space-x-1">
              {feedback.type === 'up' && (
                <div className="bg-blue-600 items-center justify-center flex p-1 rounded-full text-white">
                  <ArrowUpIcon className="w-3 h-3" />
                </div>
              )}
              {feedback.type === 'down' && (
                <div className="bg-red-600 items-center justify-center flex p-1 rounded-full text-white">
                  <ArrowDownIcon className="w-3 h-3" />
                </div>
              )}
              <p className="text-sm text-gray-500">Submitted by: {feedback.name}</p>
            </div>
          </div>
        ))}
    </div>
  );
};

export default SolutionCard;
