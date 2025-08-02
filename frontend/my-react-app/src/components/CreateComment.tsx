//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * CreateComment.tsx
 * Form component for creating comments on posts or projects with optional anonymity.
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { createComment } from '@/lib/api.ts';
import { Textarea } from '@/components/ui/textarea.tsx';

interface CreateCommentProps {
  postId?: number;
  projectId?: number;
  parentId?: number;
  solutionId?: number;
  onCommentCreated: () => void;
  showAnonSwitch?: boolean;
}

/**
 * CreateComment Component
 * Renders comment form with textarea, anonymous toggle, and submit button.
 */
export default function CreateComment({
  postId,
  projectId,
  parentId,
  solutionId,
  onCommentCreated,
  showAnonSwitch = false,
}: CreateCommentProps) {
  const [body, setBody] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const uniqueId = `anonymous-${Math.random().toString(36).substring(2, 9)}`;

  /**
   * Handles comment submission and resets form on success.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;

    setIsSubmitting(true);
    const res = await createComment({
      bodyMd: body,
      postId,
      projectId,
      parentId,
      solutionId,
      isAnonymous: showAnonSwitch ? isAnonymous : false,
    });
    setIsSubmitting(false);

    if (res.success) {
      onCommentCreated();
      setBody('');
    } else {
      console.error('Failed to create comment:', res.message);
      alert(`Failed to post comment: ${res.message}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 my-4 w-full">
      <Textarea
        value={body}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setBody(e.target.value)}
        placeholder="Add a comment..."
        disabled={isSubmitting}
        className={'w-full'}
      />
      <div className="flex justify-between items-center">
        {showAnonSwitch ? (
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              className="cursor-pointer"
              id={uniqueId}
              checked={isAnonymous}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setIsAnonymous(e.target.checked)
              }
              disabled={isSubmitting}
            />
            <label className="cursor-pointer" htmlFor={uniqueId}>Post anonymously</label>
          </div>
        ) : (
          <div />
        )}
        <Button type="submit" disabled={isSubmitting || !body.trim()} className={`self-end ${isSubmitting || !body.trim() ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
          {isSubmitting ? 'Posting...' : 'Post Comment'}
        </Button>
      </div>
    </form> 
  );
}
