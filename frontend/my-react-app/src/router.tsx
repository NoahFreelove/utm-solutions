// src/router.tsx
import {createBrowserRouter} from 'react-router-dom';
import App from './App';
import Home from './pages/Home';
import Login from './pages/Login';
import Error from './pages/Error';
import Profile from './pages/Profile';
import CreatePost from './pages/CreatePost';

const router = createBrowserRouter([
    {
        path: '/',
        element: <App/>,
        children: [
            {path: '', element: <Home/>},
            {path: 'login', element: <Login/>},
            {path: 'error', element: <Error/>},
            {path: 'profile', element: <Profile/>},
            {path: 'createpost', element: <CreatePost/>},
        ],
    },
]);

export default router;
