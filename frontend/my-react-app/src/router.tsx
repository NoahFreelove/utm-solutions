// src/router.tsx
import { createBrowserRouter } from 'react-router-dom';
import App from './App';
import Home from './pages/Home';
import Login from './pages/Login';
import Error from './pages/Error';
import Profile from './pages/Profile';
import CreatePost from './pages/CreatePost';
import StrengthsPage from './pages/Strengths';
import ThreadPage from './pages/ThreadPage';
import MarkdownDemo from './pages/MarkdownDemo';
import Projects from './pages/Projects';
import Ideas from './pages/Ideas';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from "@/pages/Dashboard.tsx";
import Following from "@/pages/Following.tsx";
import FeaturedChallenge from './pages/FeaturedChallenge';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    errorElement: <Error />,
    children: [
      // Unprotected routes
      { path: 'login', element: <Login /> },
      { path: '', element: <Home /> },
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
            { path: 'threads', element: <ThreadPage /> },
            { path: 'markdown-demo', element: <MarkdownDemo /> },
            { path: '/projects', element: <Projects /> },
            { path: '/ideas', element: <Ideas /> },
            { path: '/featured', element: <FeaturedChallenge /> },

        ]
      }
    ],
  },
]);

export default router;
