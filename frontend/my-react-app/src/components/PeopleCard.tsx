//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * PeopleCard.tsx
 * Card component for displaying user information with avatar and name.
 */

import type { User } from './types';
import { useNavigate } from 'react-router-dom';

interface PeopleCardProps {
  user: Partial<User> & { id: number };
}

/**
 * PeopleCard Component
 * Displays user card with avatar and name, navigates to user profile on click.
 */
export default function PeopleCard({ user }: PeopleCardProps) {
  const navigate = useNavigate();

  /**
   * Gets display name from user data, falling back to anonymous alias.
   */
  const getDisplayName = () => {
    if (!user.first_name && !user.last_name) {
      return user.anonAlias ?? 'Anonymous';
    }
    return `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim();
  };

  return (
    <div
      className="flex items-center gap-4 p-4 bg-white hover:bg-gray-50 cursor-pointer rounded-xl shadow-md border w-full max-w-md"
      onClick={() => navigate(`/user/${user.id}`)}
    >
      <img
        src={user.avatarUrl ?? '/images/defaultpfp.png'}
        alt={getDisplayName() + "'s avatar"}
        className="w-12 h-12 rounded-full object-cover"
      />
      <span className="font-medium text-gray-800 truncate">{getDisplayName()}</span>
    </div>
  );
} 