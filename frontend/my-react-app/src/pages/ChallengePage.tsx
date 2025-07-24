//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * ChallengePage.tsx
 * Page for viewing individual challenges with solutions and discussion.
 */

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { getPostById, logPostView, createSolution, createProCon, getProsCons } from '@/lib/api';
import type { Post, Solution, proConsType } from '@/components/types';
import PostView from '@/components/PostView';
import Layout from '@/components/Layout';
import { Skeleton } from '@/components/ui/skeleton';
import ThreadView from '@/components/ThreadView.tsx';
import MarkdownRenderer from '@/components/MarkdownRenderer.tsx';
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

type proCon = {
  title: string;
  body: string;
  type: 'pro' | 'con';
};

/**
 * ChallengePage Component
 * Displays individual challenge with solutions and discussion thread.
 */
const ChallengePage = () => {
  const { id } = useParams<{ id: string }>();
  const [challenge, setChallenge] = useState<Post | null>(null);
  const [solutions, setSolutions] = useState<Solution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [prosConsView, setProsConsView] = useState<Record<number, boolean>>({});
  const [userVote, setUserVote] = useState<Record<number, 'up' | 'down' | null>>({});
  const [openFeedbackDialog, setOpenFeedbackDialog] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string>('');
  const [feedbackErr, setFeedbackErr] = useState<'response' | 'sentiment' | ''>('');
  type solFeedback = { name: string | undefined; response: string; type: 'up' | 'down' | null };
  const [solutionFeedback, setSolutionFeedback] = useState<Record<number, solFeedback[]>>({});
  const [showFeedback, setShowFeedback] = useState<Record<number, boolean>>({});
  const [currSol, setCurrSol] = useState<number | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);
  const [anon, setAnon] = useState<boolean>(false);
  const [solutionText, setSolutionText] = useState<string>('');
  const [solutionErr, setSolutionErr] = useState<boolean>(false);
  const [openSolutionDialog, setOpenSolutionDialog] = useState<boolean>(false);
  const [pros, setPros] = useState<proCon[]>([]);
  const [proConErr, setProConErr] = useState<'pro' | 'con' | 'procon' | null>(null);
  const [proConList, setProConList] = useState<Record<number, proCon[]>>({});

  // const temp_pro_con = [
  //   {
  //     id: 1,
  //     title: 'Feasability',
  //     bodyMd:
  //       'This solution is very doable, just requires some govermental attention and a weeks worth of work',
  //     type: 'pro',
  //     isAnonymous: true,
  //   },
  //   {
  //     id: 2,
  //     title: 'Too Brief',
  //     bodyMd:
  //       'This solution scratches the surface and does not provide a clear strategy for solving the problem',
  //     type: 'con',
  //     isAnonymous: true,
  //   },
  // ];

  function handleFeedbackSubmit(
    num: number,
    person: string | undefined,
    sentiment: 'up' | 'down' | null
  ) {
    if (feedback.trim() === '') {
      setFeedbackErr('response');
    } else if (userVote === '') {
      setFeedbackErr('sentiment');
    } else {
      setOpenFeedbackDialog(null);
      console.log(feedback);
      setSolutionFeedback((prev) => ({
        ...prev,
        [num]: [...(prev[num] || []), { name: person, response: feedback, type: sentiment }],
      }));
      setSubmitSuccess(true);
    }
  }

  useEffect(() => {
    const resetState = () => {
      if (openFeedbackDialog === null) {
        setFeedbackErr('');
        setOpenFeedbackDialog(null);
        setFeedback('');
        if (!submitSuccess) {
          setUserVote((prev) => (currSol ? { ...prev, [currSol]: null } : userVote));
        }
        setSubmitSuccess(false);
        setCurrSol(null);
      }
    };
    resetState();
  }, [openFeedbackDialog]);

  function handleUpvote(solution: Solution) {
    setUserVote((prev) => ({
      ...userVote,
      [solution.id]: prev[solution.id] === 'up' ? null : 'up',
    }));
    setOpenFeedbackDialog(solution.id);
    setCurrSol(solution.id);
    return;
  }

  function handleDownvote(solution: Solution) {
    setUserVote((prev) => ({
      ...userVote,
      [solution.id]: prev[solution.id] === 'down' ? null : 'down',
    }));
    setOpenFeedbackDialog(solution.id);
    setCurrSol(solution.id);
    return;
  }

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
                    title: item.title,
                    body: item.bodyMd,
                    type: item.type,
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
    const submitSolution = await createSolution(Number(id), solutionText, anon);
    for (const pro of pros) {
      if (pro.title && pro.body) {
        await createProCon(Number(submitSolution.id), pro.title, pro.body, 'pro', anon);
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
      setSolutionErr(false);
      setProConErr(null);
      setAnon(false);
    }
  }, [openSolutionDialog]);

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
                <div className="flex space-x-5">
                  <p className="font-semibold text-lg">Pros:</p>
                  <button
                    className="bg-gray-100 hover:bg-blue-600 hover:text-white shadow rounded-lg text-sm p-[1px] w-fit px-3"
                    onClick={() =>
                      setPros((prev) => [
                        ...prev,
                        {
                          title: '',
                          body: '',
                          type: 'pro',
                        },
                      ])
                    }
                  >
                    + Add
                  </button>
                </div>
                {pros.map((pro, key) => {
                  return (
                    <div key={key}>
                      <div className="flex justify-between items-center">
                        <div className="w-full mr-5">
                          <p className="text-sm">Title:</p>
                          <input
                            placeholder="Enter title"
                            value={pro.title}
                            onChange={(e) => {
                              const updatedPros = [...pros];
                              updatedPros[key] = { ...updatedPros[key], title: e.target.value };
                              setPros(updatedPros);
                            }}
                            className="border px-2 py-1 w-[50%] mr-5 rounded-md mb-3 text-[14px] shadow-xs"
                          />
                          <p className="text-sm">Description:</p>
                          <input
                            placeholder="Enter pro description"
                            value={pro.body}
                            className="border px-2 py-1 w-full mr-5 rounded-md text-[14px] shadow-xs"
                            onChange={(e) => {
                              const updatedPros = [...pros];
                              updatedPros[key] = { ...updatedPros[key], body: e.target.value };
                              setPros(updatedPros);
                            }}
                          />
                        </div>
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 15 15"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          className="fill-red-600 hover:fill-white hover:bg-red-600 border-red-700 border rounded p-[3px] h-[28px] w-[28px]"
                          onClick={() => setPros(pros.filter((_, idx) => key !== idx))}
                        >
                          <path
                            d="M5.5 1C5.22386 1 5 1.22386 5 1.5C5 1.77614 5.22386 2 5.5 2H9.5C9.77614 2 10 1.77614 10 1.5C10 1.22386 9.77614 1 9.5 1H5.5ZM3 3.5C3 3.22386 3.22386 3 3.5 3H5H10H11.5C11.7761 3 12 3.22386 12 3.5C12 3.77614 11.7761 4 11.5 4H11V12C11 12.5523 10.5523 13 10 13H5C4.44772 13 4 12.5523 4 12V4L3.5 4C3.22386 4 3 3.77614 3 3.5ZM5 4H10V12H5V4Z"
                            fillRule="evenodd"
                            clipRule="evenodd"
                          ></path>
                        </svg>
                      </div>
                      {proConErr === 'pro' && (!pros[key].title || !pros[key].body) && (
                        <p className="text-sm text-red-600 mt-2">Must fill out all fields</p>
                      )}
                    </div>
                  );
                })}
              </DialogContent>
            </Dialog>
          </div>
          {solutions.length > 0 ? (
            <div className="space-y-4">
              {solutions.map((solution) => {
                return (
                  <div key={solution.id}>
                    <div
                      className={`p-4 border shadow-xs ${
                        prosConsView[solution.id] ? 'rounded-t-lg' : 'rounded-lg'
                      }`}
                    >
                      <MarkdownRenderer content={solution.bodyMd} />
                      <div className="flex justify-between mt-2 mr-4">
                        <div className="flex space-x-6">
                          <p className="text-sm text-gray-500">
                            Submitted by:{' '}
                            {solution.isAnonymous
                              ? solution.author.anonAlias
                              : `${solution.author.first_name} ${solution.author.last_name}`}
                          </p>
                          <button
                            className={`text-sm border rounded-xl px-3 shadow-xs hover:bg-gray-100 select-none ${
                              prosConsView[solution.id] ? 'bg-gray-100' : ''
                            }`}
                            onClick={() =>
                              setProsConsView((prev) => ({
                                ...prosConsView,
                                [solution.id]: !prev[solution.id],
                              }))
                            }
                          >
                            Pros & Cons
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleUpvote(solution)}
                            className={`flex items-center gap-1 px-3 py-1 rounded-full transition ${
                              userVote[solution.id] === 'up'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            <ArrowUpIcon className="w-3 h-3" />
                            <span className="text-[13px]">Up</span>
                          </button>
                          <button
                            onClick={() => handleDownvote(solution)}
                            className={`flex items-center gap-1 px-3 py-1 rounded-full transition ${
                              userVote[solution.id] === 'down'
                                ? 'bg-red-500 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            <ArrowDownIcon className="w-3 h-3" />
                            <span className="text-[13px]">Down</span>
                          </button>
                          <div className="pl-5 flex">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 520 512"
                              height={17}
                              width={17}
                              onClick={() =>
                                setShowFeedback((prev) => ({
                                  ...prev,
                                  [solution.id]: !prev[solution.id],
                                }))
                              }
                              className={`${
                                showFeedback[solution.id] ? 'fill-blue-500' : 'fill-black'
                              }`}
                            >
                              <path
                                d="M123.6 391.3c12.9-9.4 29.6-11.8 44.6-6.4c26.5 9.6 56.2 15.1 87.8 15.1c124.7 0 208-80.5 208-160s-83.3-160-208-160S48 160.5 48 240c0 32 12.4 62.8 
                    35.7 89.2c8.6 9.7 12.8 22.5 11.8 35.5c-1.4 18.1-5.7 34.7-11.3 49.4c17-7.9 31.1-16.7 39.4-22.7zM21.2 431.9c1.8-2.7 3.5-5.4 5.1-8.1c10-16.6 19.5-38.4 21.4-62.9C17.7 
                    326.8 0 285.1 0 240C0 125.1 114.6 32 256 32s256 93.1 256 208s-114.6 208-256 208c-37.1 0-72.3-6.4-104.1-17.9c-11.9 8.7-31.3 20.6-54.3 30.6c-15.1 6.6-32.3 12.6-50.1 16.1c-.8 
                    .2-1.6 .3-2.4 .5c-4.4 .8-8.7 1.5-13.2 1.9c-.2 0-.5 .1-.7 .1c-5.1 .5-10.2 .8-15.3 .8c-6.5 0-12.3-3.9-14.8-9.9c-2.5-6-1.1-12.8 3.4-17.4c4.1-4.2 7.8-8.7 11.3-13.5c1.7-2.3 
                    3.3-4.6 4.8-6.9l.3-.5z"
                              />
                            </svg>
                            <p
                              className={`text-sm ml-1 select-none ${
                                showFeedback[solution.id] ? 'text-blue-500' : 'text-black'
                              }`}
                            >
                              {solutionFeedback[solution.id]?.length}
                            </p>
                            <Dialog
                              open={openFeedbackDialog === solution.id}
                              onOpenChange={(open) =>
                                setOpenFeedbackDialog(open ? solution.id : null)
                              }
                            >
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
                                      onClick={() =>
                                        setUserVote((prev) => ({
                                          ...prev,
                                          [solution.id]: 'up',
                                        }))
                                      }
                                      className={`flex items-center gap-1 px-3 py-[2px] rounded-full transition ${
                                        userVote[solution.id] === 'up'
                                          ? 'bg-blue-600 text-white'
                                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                      }`}
                                    >
                                      <ArrowUpIcon className="h-3 w-3" />
                                      <span className="text-[13px]">Up</span>
                                    </button>

                                    <button
                                      onClick={() =>
                                        setUserVote((prev) => ({
                                          ...prev,
                                          [solution.id]: 'down',
                                        }))
                                      }
                                      className={`flex items-center gap-1 px-3 py-[2px] rounded-full transition ${
                                        userVote[solution.id] === 'down'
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
                                  onChange={(e) => setFeedback(e.target.value)}
                                />
                                <div className="flex">
                                  {feedbackErr && (
                                    <p className="text-red-500 text-sm">
                                      Cannot submit empty {feedbackErr}
                                    </p>
                                  )}
                                  <button
                                    className="ml-auto mr-3 bg-gray-100 shadow-sm hover:bg-blue-600 hover:text-white px-6 py-[3px] rounded-lg"
                                    onClick={() =>
                                      handleFeedbackSubmit(
                                        solution.id,
                                        solution.isAnonymous
                                          ? solution.author.anonAlias
                                          : `${solution.author.first_name} ${solution.author.last_name}`,
                                        userVote[solution.id]
                                      )
                                    }
                                  >
                                    Send
                                  </button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div>
                      {prosConsView[solution.id] && (
                        <div className="flex w-full border rounded-b-lg p-2">
                          <div className="w-[50%] pl-2">
                            <h2 className="font-bold mb-3 bg-gradient-to-r from-green-500 to-green-700 bg-clip-text text-transparent w-fit">
                              Pros
                            </h2>
                            {/* {solution.prosCons.map((point, idx) => {
                          return (
                            <div key={idx}>{point.type === 'pro' && <p>{point.bodyMd}</p>}</div>
                          );
                        })} */}
                            {proConList[solution.id].map((point, idx) => {
                              return (
                                <div key={idx} className="text-green-800">
                                  {point.type === 'pro' && (
                                    <>
                                      <p className="font-medium text-[14px]">{point.title}</p>
                                      <p className="text-[13px]">- {point.body}</p>
                                    </>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                          <div className="w-[50%]">
                            <h2 className="font-bold mb-3 bg-gradient-to-r from-red-700 to-red-500 bg-clip-text text-transparent w-fit">
                              Cons
                            </h2>
                            {/* {solution.prosCons.map((point, idx) => {
                          return (
                            <div key={idx}>{point.type === 'pro' && <p>{point.bodyMd}</p>}</div>
                          );
                        })} */}
                            {proConList[solution.id].map((point, idx) => {
                              return (
                                <div key={idx} className="text-red-800">
                                  {point.type === 'con' && (
                                    <>
                                      <p className="font-medium text-[14px]">{point.title}</p>
                                      <p className="text-[13px]">- {point.body}</p>
                                    </>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {showFeedback[solution.id] &&
                        solutionFeedback[solution.id]?.map((feedback, idx) => (
                          <div
                            key={idx}
                            className="border shadow-xs rounded-lg w-[97%] ml-auto p-2 bg-white"
                          >
                            <p className="mb-2">{feedback.response}</p>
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
                  </div>
                );
              })}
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
