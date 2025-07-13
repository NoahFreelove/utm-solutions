//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * Layout.tsx
 * Simple wrapper component that provides the Skeleton layout for all pages.
 */

import Skeleton from '@/components/Skeleton';

/**
 * Layout Component
 * Wraps child components with the Skeleton layout structure.
 */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Skeleton>{children}</Skeleton>;
}
