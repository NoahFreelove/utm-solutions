// src/App.tsx
import { Outlet, Link } from 'react-router-dom';

export default function App() {
  return (
    <div>
      <nav className="p-4 border-b flex gap-4">
        <Link to="/">Home</Link>
        <Link to="/login">Login</Link>
      </nav>
      <div className="p-4">
        <Outlet />
      </div>
    </div>
  );
}
