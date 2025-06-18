import Skeleton from '@/components/Skeleton';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Skeleton>{children}</Skeleton>;
}
