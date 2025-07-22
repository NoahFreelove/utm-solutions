// src/router.tsx
import { createBrowserRouter } from 'react-router-dom';
import App from './App';
import Home from './pages/Home';
import Login from './pages/Login';
import Error from './pages/Error';
import Profile from './pages/Profile';
import CreatePost from './pages/CreatePost';
import StrengthsPage from './pages/Strengths';
import MarkdownDemo from './pages/MarkdownDemo';
import Projects from './pages/Projects';
import Explore from './pages/Explore';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from '@/pages/Dashboard.tsx';
import Following from '@/pages/Following.tsx';
import FeaturedChallenge from './pages/FeaturedChallenge';
import PostPage from './pages/PostPage';
import ChallengePage from './pages/ChallengePage';
import UserPage from '@/pages/UserPage.tsx';
import FollowingListPage from '@/pages/FollowingListPage.tsx';
import SearchPage from '@/pages/SearchPage.tsx';
import ProjectOverview from './pages/ProjectOverview';
import Verify from './pages/Verify';
import ProjectManagement from './pages/ProjectManagement';
import SuperAdminPage from './pages/SuperAdminPage';


const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    errorElement: <Error />,
    children: [
      // Unprotected routes
      { path: 'login', element: <Login /> },
      { path: '', element: <Home /> },
      { path: 'verify', element: <Verify /> },
      // Protected routes
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'error', element: <Error /> },
          { path: 'profile', element: <Profile /> },
          { path: 'dashboard', element: <Dashboard /> },
          { path: 'createpost', element: <CreatePost /> },
          { path: 'following', element: <Following /> },

          { path: 'strengths', element: <StrengthsPage /> },
          { path: 'markdown-demo', element: <MarkdownDemo /> },
          { path: '/projects', element: <Projects /> },
          { path: '/explore', element: <Explore /> },
          { path: '/featured', element: <FeaturedChallenge /> },
          { path: '/user/:id', element: <UserPage /> },
          { path: '/user/:id/follow-lists', element: <FollowingListPage /> },
          { path: 'search', element: <SearchPage /> },
          { path: 'post/:id', element: <PostPage /> },
          { path: 'challenge/:id', element: <ChallengePage /> },
          { path: 'project-overview', element: <ProjectOverview /> },
          { path: 'project/:id', element: <ProjectManagement /> },
          { path: 'super-admin', element: <SuperAdminPage /> },
        ],
      },
    ],
  },
]);

export default router;
