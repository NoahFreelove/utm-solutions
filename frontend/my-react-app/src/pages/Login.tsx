import loginImage from '../assets/login_image.png';
import { useState, useEffect } from 'react';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/solid';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, register, isAuthenticated, isLoading } = useAuth();

  const initialTabFromQuery = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    initialTabFromQuery === 'Login' ? 'Login' : 'Register'
  );

  const [showPassword, setShowPassword] = useState(false);
  const [first_name, set_first_name] = useState('');
  const [last_name, set_last_name] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, isLoading, navigate]);

  useEffect(() => {
    const getInitialTab = () => {
      if (initialTabFromQuery?.toLowerCase() === 'login' || !initialTabFromQuery) {
        return 'Login';
      }
      return 'Register';
    };
    setActiveTab(getInitialTab());
    setError(''); // Clear error on tab change
  }, [searchParams, initialTabFromQuery]);

  const handleTabChange = (tab: 'Login' | 'Register') => {
    setActiveTab(tab);
    setSearchParams({ tab: tab.toLowerCase() });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (activeTab === 'Login') {
      setLoggingIn(true);
      const result = await login(email, password);
      if (result.success) {
        navigate('/profile');
      } else {
        setError(result.failureReason);
      }
      setLoggingIn(false);
    } else {
      setLoggingIn(true);
      const result = await register(first_name, last_name, email, password);
      if (result.success) {
        console.log(result.token);
        navigate(`/verify?token=${result.token}`);
        // Clear fields after registration
        set_first_name('');
        set_last_name('');
        setEmail('');
        setPassword('');
      } else {
        setError(result.failureReason);
      }
      setLoggingIn(false);
    }
  };

  if (isLoading || isAuthenticated) {
    return <div>Loading...</div>;
  }

  return (
    <div className="font-poppins flex">
      <div className="hidden lg:flex lg:w-[50%]">
        <img src={loginImage} alt="Login" className="p-8 pl-10 mt-20" />
      </div>
      <div className="w-full lg:w-[50%]">
        <div className="text-center lg:text-right mb-8 lg:mr-8 mt-8">
          <h3 className="text-[26px] font-bold">OPS Brainworks</h3>
        </div>
        <div className="mt-[82px] justify-center lg:pl-40 lg:pr-40">
          <div className="text-center mb-[24px]">
            <h2 className="text-[16px] mb-3">Welcome to OPS Brainworks!</h2>
          </div>
          <div className="flex mb-[52px] justify-center">
            <div className="bg-[#BDDCFF] px-[12px] py-[10px] rounded-[33px] flex w-[329px] justify-center">
              <button
                onClick={() => handleTabChange('Login')}
                className={`py-3 px-8 rounded-[33px] transition-all duration-300 focus:outline-none w-[146px]
                                ${
                                  activeTab === 'Login'
                                    ? 'bg-[#4182F9] text-white shadow-lg'
                                    : 'bg-transparent text-[#4182F9] hover:cursor-pointer'
                                }`}
              >
                Login
              </button>
              <button
                onClick={() => handleTabChange('Register')}
                className={`py-1 px-8 rounded-[33px] transition-all duration-300 focus:outline-none w-[146px]
                                ${
                                  activeTab === 'Register'
                                    ? 'bg-[#4182F9] text-white shadow-lg'
                                    : 'bg-transparent text-[#4182F9] hover:cursor-pointer'
                                }`}
              >
                Register
              </button>
            </div>
          </div>
          <p className="mb-8 text-[16px] text-center text-[#5B5B5B]">
            Sign in to your account using your username and password to continue.
          </p>
          {error && <p className="text-red-500 text-center mb-4">{error}</p>}
          <form className="items-center justify-center flex flex-col" onSubmit={handleSubmit}>
            <div className="mb-[30px]">
              <label className="block mb-[12px] text-[16px]" htmlFor="email">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                placeholder="Enter your Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-[335px] lg:w-[435px] p-3 px-[31px] border border-[#1682FD] rounded-[40px] placeholder:text-[#ACACAC] placeholder:font-light"
                required
              />
            </div>
            {activeTab === 'Register' && (
              <div className="mb-[30px]">
                <label className="block mb-[12px] text-[16px]" htmlFor="name">
                  First Name
                </label>
                <input
                  type="text"
                  id="name"
                  placeholder="Enter your first name"
                  value={first_name}
                  onChange={(e) => set_first_name(e.target.value)}
                  className="w-[335px] lg:w-[435px] p-3 px-[31px] border border-[#1682FD] rounded-[40px] placeholder:text-[#ACACAC] placeholder:font-light"
                  required
                />
              </div>
            )}

            {activeTab === 'Register' && (
              <div className="mb-[30px]">
                <label className="block mb-[12px] text-[16px]" htmlFor="name">
                  Last Name
                </label>
                <input
                  type="text"
                  id="name"
                  placeholder="Enter your last name"
                  value={last_name}
                  onChange={(e) => set_last_name(e.target.value)}
                  className="w-[335px] lg:w-[435px] p-3 px-[31px] border border-[#1682FD] rounded-[40px] placeholder:text-[#ACACAC] placeholder:font-light"
                  required
                />
              </div>
            )}
            <div className="mb-[30px]">
              <label className="block mb-[12px] text-[16px]" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-[335px] lg:w-[435px] p-3 px-[31px] border border-[#1682FD] rounded-[40px] placeholder:text-[#ACACAC] placeholder:font-light"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 mr-[18px] flex items-center focus:outline-none hover:cursor-pointer"
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-5 w-5 text-[#64758B]" />
                  ) : (
                    <EyeIcon className="h-5 w-5 text-[#64758B]" />
                  )}
                </button>
              </div>
              {activeTab === 'Login' && (
                <div className="w-[335px] lg:w-[435px] flex justify-between items-center text-sm mt-[22px]">
                  {/*<div className="flex items-center">
                    <input
                      id="remember-me"
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-400 text-[#1682FD] focus:ring-[#1682FD] mr-2"
                    />
                    <label htmlFor="remember-me" className="text-gray-700">
                      Remember me
                    </label>
                  </div>*/}
                  <a href="#" className="font-medium text-black hover:underline">
                    Forgot Password?
                  </a>
                </div>
              )}
            </div>
            <div className="w-[335px] lg:w-[435px] mb-4 lg:mb-0 flex justify-center lg:justify-end ">
              <button
                type="submit"
                className={`w-[232px] bg-[#1682FD] text-white py-[13px] rounded-[36px] text-[16px] font-medium flex items-center justify-center transition-opacity ${
                  activeTab === 'Login' ? 'mt-8 lg:mt-[108px] lg:mb-2' : 'mt-8 lg:mt-[34px] lg:mb-2'
                }`}
                disabled={loggingIn}
              >
                {activeTab === 'Login' ? 'Login' : 'Register'}
                {loggingIn && <Loader2 size={18} className="ml-2 animate-spin" />}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
