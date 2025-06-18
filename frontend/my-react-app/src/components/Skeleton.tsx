import Footer from './Footer';
import SkeletonSidebar from './SkeletonSidebar';
import SkeletonTopBar from './SkeletonTopBar';

export default function Skeleton({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <SkeletonTopBar />
      <div className="flex flex-1 overflow-hidden">
        <SkeletonSidebar />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
      <Footer />
    </div>
  );
}
