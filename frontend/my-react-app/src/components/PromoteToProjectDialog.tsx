import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import type { Solution } from '@/components/types';

interface PromoteToProjectDialogProps {
  solution: Solution;
  trigger: React.ReactNode;
  onPromote?: (projectData: { title: string; description: string; solutionId: number }) => void;
}

const PromoteToProjectDialog = ({ solution, trigger, onPromote }: PromoteToProjectDialogProps) => {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [titleError, setTitleError] = useState(false);
  const [descriptionError, setDescriptionError] = useState(false);

  const handleAccept = () => {
    // Reset errors
    setTitleError(false);
    setDescriptionError(false);

    // Validate inputs
    let hasError = false;
    if (title.trim() === '') {
      setTitleError(true);
      hasError = true;
    }
    if (description.trim() === '') {
      setDescriptionError(true);
      hasError = true;
    }

    if (!hasError) {
      // Call the onPromote callback if provided
      onPromote?.({
        title: title.trim(),
        description: description.trim(),
        solutionId: solution.id,
      });

      // Reset form and close dialog
      setTitle('');
      setDescription('');
      setOpen(false);
    }
  };

  const handleCancel = () => {
    setTitle('');
    setDescription('');
    setTitleError(false);
    setDescriptionError(false);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Promote Solution to Project
          </DialogTitle>
          <DialogDescription>
            Create a new project based on this solution. Fill in the project details below.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 mt-4">
          {/* Solution Preview */}
          <div className="border rounded-lg p-4 bg-gray-50">
            <h3 className="font-medium text-sm text-gray-700 mb-2">Solution Preview:</h3>
            <div className="max-h-32 overflow-y-auto">
              <MarkdownRenderer content={solution.bodyMd} />
            </div>
            <p className="text-xs text-gray-500 mt-2">
              By: {solution.isAnonymous 
                ? solution.author.anonAlias 
                : `${solution.author.first_name} ${solution.author.last_name}`}
            </p>
          </div>

          {/* Project Title */}
          <div className="space-y-2">
            <Label htmlFor="project-title" className="text-sm font-medium">
              Project Title *
            </Label>
            <Input
              id="project-title"
              placeholder="Enter a descriptive project title..."
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (titleError) setTitleError(false);
              }}
              className={titleError ? 'border-red-500 focus:border-red-500' : ''}
            />
            {titleError && (
              <p className="text-red-500 text-xs">Project title is required</p>
            )}
          </div>

          {/* Project Description */}
          <div className="space-y-2">
            <Label htmlFor="project-description" className="text-sm font-medium">
              Project Description *
            </Label>
            <Textarea
              id="project-description"
              placeholder="Describe the project goals, scope, and implementation details..."
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (descriptionError) setDescriptionError(false);
              }}
              rows={4}
              className={descriptionError ? 'border-red-500 focus:border-red-500' : ''}
            />
            {descriptionError && (
              <p className="text-red-500 text-xs">Project description is required</p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button
              variant="outline"
              onClick={handleCancel}
              className="px-6 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAccept}
              className="px-6 bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
            >
              Create Project
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PromoteToProjectDialog;
