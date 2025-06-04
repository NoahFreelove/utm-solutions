// src/components/Navbar.tsx
import {Link} from 'react-router-dom';

export default function Navbar() {
    return (
        <nav className="flex items-center justify-between px-10 py-6 border-b">
            {/* Left side - Logo */}
            <Link to="/" className="text-left">
                <div className="font-bold text-3xl">OPS</div>
                <div className="font-bold text-3xl">brainworks.</div>
            </Link>

            {/* Right side - Navigation links and buttons */}
            <div className="flex items-center gap-6">
                <a href="/#Contact"
                   className="text-sm hover:underline">Contact</a>
                <a href="/#About" className="text-sm hover:underline">About</a>

                <Link
                    to="/login?tab=register"
                    className="px-3 py-2 border-1 rounded-md text-sm hover:bg-gray-100 transition"
                >
                    Sign Up
                </Link>

                <Link
                    to="/login?tab=login"
                    className="px-3 py-2 border rounded-md bg-black text-white  text-sm hover:bg-gray-800 transition"
                >
                    Sign In
                </Link>
            </div>
        </nav>
    );
}
