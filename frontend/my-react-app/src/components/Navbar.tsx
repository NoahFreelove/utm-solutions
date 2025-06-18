import { useState } from 'react';
import { Link } from 'react-router-dom';
import {useAuth} from "@/contexts/AuthContext.tsx";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  return (
    <nav className="border-b px-6 py-4 md:px-10 md:py-6  bg-white  border-neutral-300 shadow shadow-neutral-300">
      {/* Container */}
      <div className="flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="text-left">
          <div className="font-bold text-2xl md:text-3xl leading-tight">
            OPS
            <br />
            brainworks.
          </div>
        </Link>

        {/* Hamburger button - only shows on small screens */}
        <button
          className="md:hidden cursor-pointer flex items-center text-gray-700"
          onClick={() => setIsOpen(!isOpen)}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2"
            viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round"
              d={isOpen
                ? "M6 18L18 6M6 6l12 12" // X icon
                : "M4 6h16M4 12h16M4 18h16" // Hamburger
              }
            />
          </svg>
        </button>

        {/* Menu - desktop */}
        <div className="hidden md:flex items-center gap-6">
          <a href="/#Contact" className="text-sm hover:underline">Contact</a>
          <a href="/#About" className="text-sm hover:underline">About</a>

          {(isAuthenticated)?
              <Link
                  to="/dashboard"
                  className="px-3 py-2 border rounded-md text-sm hover:bg-gray-100 transition"
              >
                Dashboard
              </Link>
              :
         <div>
           <Link
               to="/login?tab=register"
               className="px-3 py-2 border rounded-md text-sm hover:bg-gray-100 transition"
           >
             Sign Up
           </Link>

           <Link
               to="/login?tab=login"
               className="px-3 py-2 border rounded-md bg-black text-white text-sm hover:bg-gray-800 transition"
           >
             Sign In
           </Link>
         </div>
          }
        </div>
      </div>

      {/* Menu - mobile */}
      {isOpen && (
        <div className="flex flex-col mt-4 gap-2 md:hidden">
          <a href="/#Contact" className="text-sm hover:underline">Contact</a>
          <a href="/#About" className="text-sm hover:underline">About</a>
          <Link to="/login?tab=register" className="text-sm hover:underline">Sign Up</Link>
          <Link to="/login?tab=login" className="text-sm hover:underline">Sign In</Link>
        </div>
      )}
    </nav>
  );
}
