//OPTIONAL
import { Outlet } from 'react-router-dom';

export default function App() {
  return (
    <div>
      {/* Optional: Header, Nav, etc. */}
      <Outlet /> {/* This is where each page goes */}
    </div>
  );
}
