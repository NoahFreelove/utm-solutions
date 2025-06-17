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
import FeaturedChallenge from './pages/FeaturedChallenge';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    errorElement: <Error />,
    children: [
      { path: '', element: <Home /> },
      { path: 'login', element: <Login /> },
      { path: 'error', element: <Error /> },
      { path: 'profile', element: <Profile /> },
      { path: 'createpost', element: <CreatePost /> },
      { path: 'strengths', element: <StrengthsPage /> },
      { path: 'threads', element: <ThreadPage /> },
      { path: 'markdown-demo', element: <MarkdownDemo /> },
      { path: '/projects', element: <Projects /> },
      { path: '/ide as', element: <Ideas /> },
      { path: '/featured', element: <FeaturedChallenge /> },

    ],
  },
]);

export default router;
