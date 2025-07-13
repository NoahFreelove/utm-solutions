//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * ReportDialog.tsx
 * Dialog component for reporting posts, comments, projects, or users.
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { createReport } from '@/lib/api';

interface ReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reportData: {
    postId?: number;
    commentId?: number;
    projectId?: number;
    reportedUserId?: number;
  };
}

/**
 * ReportDialog Component
 * Renders modal dialog for submitting content reports with reason textarea.
 */
export default function ReportDialog({ open, onOpenChange, reportData }: ReportDialogProps) {
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  /**
   * Handles report submission and shows success/error states.
   */
  const handleSubmit = async () => {
    if (!reason.trim()) {
      setError('Please provide a reason for the report.');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    const res = await createReport({ ...reportData, reason });
    setIsSubmitting(false);
    if (res.success) {
      setSuccess(true);
    } else {
      setError(res.message);
    }
  };

  /**
   * Handles dialog close and resets state with delay for transition.
   */
  const handleClose = () => {
    onOpenChange(false);
    // Reset state after a delay to allow the dialog to fade out
    setTimeout(() => {
      setReason('');
      setError(null);
      setSuccess(false);
    }, 300);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{success ? 'Report Submitted' : 'Submit a Report'}</DialogTitle>
        </DialogHeader>
        {success ? (
          <div className="py-4">
            <DialogDescription>
              Thank you for your report. We will review it shortly.
            </DialogDescription>
          </div>
        ) : (
          <>
            <DialogDescription>
              Please provide a detailed reason for your report. This will help our moderators understand the issue.
            </DialogDescription>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter report reason here..."
              className="mt-2"
              rows={5}
            />
            {error && <p className="text-sm text-red-500 mt-2">{error}</p>}
          </>
        )}
        <DialogFooter>
          {success ? (
            <Button onClick={handleClose}>Close</Button>
          ) : (
            <>
              <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit Report'}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
} 