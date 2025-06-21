import { Outlet } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';


export default function App() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <main className="">
        <Outlet />    
      </main>
    </div>
  );
}
