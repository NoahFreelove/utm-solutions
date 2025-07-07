import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { login as apiLogin, register as apiRegister } from '../lib/api';
import axiosInstance from '../lib/axios';
import type {User} from "@/components/types.ts";


interface AuthContextType {

  user: User | null;
  setUser: (user: User | null) => void;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; failureReason: string }>;
  register: (first_name: string, last_name:string, email: string, password: string) => Promise<{ success: boolean; failureReason: string, token: string }>;
  logout: () => void;
  isLoading: boolean;
  checkLoggedIn: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkLoggedIn = async () => {
    setIsLoading(true);
    try {
      const response = await axiosInstance.get('/auth/me');
      if (response.data) {
        setUser(response.data.data);
      }
    } catch (error) {
      // Not logged in
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkLoggedIn();
  }, []);

  const login = async (email: string, password: string) => {
    const result = await apiLogin(email, password);
    if (result.success && result.user) {
      setUser(result.user.data);
    }
    return { success: result.success, failureReason: result.failureReason };
  };

  const register = async (first_name: string, last_name: string, email: string, password: string) => {
    return apiRegister(first_name, last_name, email, password);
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
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, isLoading, setUser, checkLoggedIn }}>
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