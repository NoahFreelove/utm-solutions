import Footer from './Footer';
import SkeletonSidebar from './SkeletonSidebar';
import SkeletonTopBar from './SkeletonTopBar';
import { Outlet } from 'react-router-dom';

export default function Skeleton() {
  return (

    <div className="flex flex-col min-h-screen">
  <SkeletonTopBar />
  <div className="flex flex-1 overflow-hidden">
    <SkeletonSidebar />
    <main className="flex-1 overflow-y-auto">
      <Outlet />
    </main>
  </div>
    < Footer />

</div>

  );
}
