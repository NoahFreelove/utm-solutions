import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    
    <div>
      <h1 className="bg-amber-100 text-xl">Welcome to the Landing Page</h1>
      <Link to="/login">Go to Login</Link>
    </div>
  );
}
