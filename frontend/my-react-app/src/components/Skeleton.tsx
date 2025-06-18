import Footer from './Footer';
import SkeletonSidebar from './SkeletonSidebar';
import SkeletonTopBar from './SkeletonTopBar';

export default function Skeleton({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Fixed Top Bar */}
      <div className="fixed top-0 left-0 right-0 min-h-screen">
        <SkeletonTopBar />
      </div>

      <div className="flex flex-1 pt-32 overflow-hidden">
        {/* Fixed Sidebar */}
        <div className="w-64 fixed top-32 bottom-0 z-40">
          <SkeletonSidebar />
        </div>

        {/* Main Content Area */}
        <main className="flex-1 ml-64 overflow-y-auto">
          {children}
        </main>
      </div>

      <Footer />
    </div>
  );
}
