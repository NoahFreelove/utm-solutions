
import { Link } from "react-router-dom";

export default function LoginPage() {
  return (
    <div>
      <h1>Login</h1>
      <form>
        <input type="email" placeholder="Email" /><br />
        <input type="password" placeholder="Password" /><br />
        <button type="submit">Log In</button>
      </form>
      <Link to="/">Back to Home</Link>
    </div>
  );
}
