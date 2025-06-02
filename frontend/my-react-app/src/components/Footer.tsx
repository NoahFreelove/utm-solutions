import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-100  mt-12">
      <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 text-sm text-gray-700">
        
        {/* Company Info */}
        <div>
          <h4 className="font-bold mb-2">OPS Brainworks</h4>
          <p>Building better ideas, together.</p>
        </div>

        {/* Navigation Links */}
        <div>
          <h4 className="font-bold mb-2">Navigation</h4>
          <ul className="space-y-1">
            <li><Link to="/" className="hover:underline">Home</Link></li>
            <li><a href="#About" className="hover:underline">About</a></li>
            <li><a href="#Contact" className="hover:underline">Contact</a></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="font-bold mb-2">Contact</h4>
          <p>Email: <a href="mailto:brainworks.support@ontario.ca" className="underline">brainworks.support@ontario.ca</a></p>
          <p>Phone: 905-000-0000</p>
        </div>
      </div>

      <div className="text-center text-xs text-gray-500 py-4 ">
        &copy; {new Date().getFullYear()} OPS Brainworks. All rights reserved.
      </div>
    </footer>
  );
}
