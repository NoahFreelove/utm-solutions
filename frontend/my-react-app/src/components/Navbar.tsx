// src/components/Navbar.tsx
import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between px-10 py-6 border-b">
      {/* Left side - Logo */}
      <Link to="/" className="text-left">
        <div className="font-bold text-3xl">OPS</div>
        <div className="font-bold text-3xl">brainworks.</div>
      </Link>

      {/* Right side - Navigation links and buttons */}
      <div className="flex items-center gap-4">
        <Link to="/contact" className="text-sm hover:underline">Contact</Link>
        <Link to="/about" className="text-sm hover:underline">About</Link>

        <Link
          to="/error"
          className="px-4 py-1 border rounded text-sm hover:bg-gray-100 transition"
        >
          Sign Up
        </Link>

        <Link
          to="/login"
          className="px-4 py-1 border rounded bg-black text-white  text-sm hover:bg-gray-800 transition"
        >
          Sign In
        </Link>
      </div>
    </nav>
  );
}
