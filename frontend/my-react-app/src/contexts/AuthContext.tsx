import { createContext, useContext, useState, useEffect, type ReactNode, type Dispatch, type SetStateAction } from 'react';
import { login as apiLogin, register as apiRegister } from '../lib/api';
import axiosInstance from '../lib/axios';
import type {User} from "@/components/types.ts";


interface AuthContextType {
  user: User | null;
  setUser: Dispatch<SetStateAction<User | null>>;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; failureReason: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; failureReason: string }>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkLoggedIn = async () => {
      setIsLoading(true);
      try {
        const response = await axiosInstance.get('/auth/me');
        if (response.data) {
          setUser(response.data);
        }
      } catch (error) {
        // Not logged in, or some other error
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkLoggedIn();
  }, []);

  const login = async (email: string, password: string) => {
    const result = await apiLogin(email, password);
    if (result.success && result.user) {
      setUser(result.user);
    }
    return { success: result.success, failureReason: result.failureReason };
  };

  const register = async (name: string, email: string, password: string) => {
    return apiRegister(name, email, password);
  };

  const logout = async () => {
    try {
        // This endpoint should invalidate the HttpOnly cookie
        await axiosInstance.post('/auth/logout');
    } catch (error) {
        console.error("Logout failed", error);
    } finally {
        setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, isAuthenticated: !!user, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 