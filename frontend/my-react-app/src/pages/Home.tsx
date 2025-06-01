import { Link } from "react-router-dom";
import Navbar from '../components/Navbar';

export default function LandingPage() {
  return (
    <div>
      <Navbar />
      <h1 className="bg-amber-100 text-xl">Welcome to the Landing Page</h1>
      <Link to="/login">Go to Login</Link>
    </div>
  );
}