import Footer from './Footer';
import SkeletonSidebar from './SkeletonSidebar';
import SkeletonTopBar from './SkeletonTopBar';

export default function Skeleton({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <SkeletonTopBar />
      <div className="flex flex-1">
        <SkeletonSidebar />
        <main className="flex-1 overflow-y-auto p-8 ml-20 md:ml-64">{children}</main>
      </div>
        <div className="ml-20 md:ml-64">
            <Footer />

        </div>
    </div>
  );
}
