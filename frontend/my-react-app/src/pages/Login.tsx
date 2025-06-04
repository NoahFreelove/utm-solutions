import loginImage from '../assets/login_image.png';
import {useState, useEffect} from 'react';
import {EyeIcon, EyeSlashIcon} from "@heroicons/react/24/solid";
import {useSearchParams} from "react-router-dom";

export default function LoginPage() {
    const [searchParams] = useSearchParams();
    const initialTabFromQuery = searchParams.get('tab');

    const getInitialTab = () => {
        if (initialTabFromQuery?.toLowerCase() === 'login') {
            return 'Login';
        }
        return 'Register';
    }

    const [activeTab, setActiveTab] = useState(initialTabFromQuery === 'Login' ? 'Login' : 'Register');
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        setActiveTab(getInitialTab());
    }, [searchParams]);

    return (
        <div className="font-poppins flex">
            <div className="hidden lg:flex lg:w-[50%]">
                <img src={loginImage} alt="Login" className="p-8 pl-10 mt-20"/>
            </div>
            <div className="w-full lg:w-[50%]">
                <div className="text-center lg:text-right mb-8 lg:mr-8 mt-8">
                    <h3 className="text-[26px] font-bold">OPS Brainworks</h3>
                </div>
                <div className="mt-[82px] justify-center lg:pl-40 lg:pr-40">
                    <div className="text-center mb-[24px]">
                        <h2 className="text-[16px] mb-3">
                            Welcome to OPS Brainworks!
                        </h2>
                    </div>
                    <div className="flex mb-[52px] justify-center">
                        <div
                            className="bg-[#BDDCFF] px-[12px] py-[10px] rounded-[33px] flex w-[329px] justify-center">
                            <button
                                onClick={() => setActiveTab('Login')}
                                className={`py-3 px-8 rounded-[33px] transition-all duration-300 focus:outline-none w-[146px]
                                ${activeTab === 'Login'
                                    ? 'bg-[#4182F9] text-white shadow-lg'
                                    : 'bg-transparent text-[#4182F9] hover:cursor-pointer'}`}
                            >
                                Login
                            </button>
                            <button
                                onClick={() => setActiveTab('Register')}
                                className={`py-1 px-8 rounded-[33px] transition-all duration-300 focus:outline-none w-[146px]
                                ${activeTab === 'Register'
                                    ? 'bg-[#4182F9] text-white shadow-lg'
                                    : 'bg-transparent text-[#4182F9] hover:cursor-pointer'}`}
                            >
                                Register
                            </button>
                        </div>
                    </div>
                    <p className="mb-8 text-[16px] text-center text-[#5B5B5B]">
                        Lorem Ipsum is simply dummy text of the printing and
                        typesetting industry.
                    </p>
                    <form className="items-center justify-center flex flex-col">
                        <div className="mb-[30px]">
                            <label
                                className="block mb-[12px] text-[16px]"
                                htmlFor="email">
                                Email Address
                            </label>
                            <input
                                type="email"
                                id="email"
                                placeholder="Enter your Email Address"
                                className="w-[335px] lg:w-[435px] p-3 px-[31px] border border-[#1682FD] rounded-[40px] placeholder:text-[#ACACAC] placeholder:font-light"
                            />
                        </div>
                        {activeTab === 'Register' && (
                            <div className="mb-[30px]">
                                <label
                                    className="block mb-[12px] text-[16px]"
                                    htmlFor="name">
                                    Name
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    placeholder="Enter your name"
                                    className="w-[335px] lg:w-[435px] p-3 px-[31px] border border-[#1682FD] rounded-[40px] placeholder:text-[#ACACAC] placeholder:font-light"
                                />
                            </div>
                        )}
                        <div className="mb-[30px]">
                            <label
                                className="block mb-[12px] text-[16px]"
                                htmlFor="password">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    placeholder="Enter your password"
                                    className="w-[335px] lg:w-[435px] p-3 px-[31px] border border-[#1682FD] rounded-[40px] placeholder:text-[#ACACAC] placeholder:font-light"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 mr-[18px] flex items-center focus:outline-none hover:cursor-pointer"
                                >
                                    {showPassword ? (
                                        <EyeSlashIcon
                                            className="h-5 w-5 text-[#64758B]"/>
                                    ) : (
                                        <EyeIcon
                                            className="h-5 w-5 text-[#64758B]"/>
                                    )}
                                </button>
                            </div>
                            {activeTab === 'Login' && (
                                <div
                                    className="w-[335px] lg:w-[435px] flex justify-between items-center text-sm mt-[22px]">
                                    <div className="flex items-center">
                                        <input
                                            id="remember-me"
                                            type="checkbox"
                                            className="h-4 w-4 rounded border-gray-400 text-[#1682FD] focus:ring-[#1682FD] mr-2"
                                        />
                                        <label htmlFor="remember-me"
                                               className="text-gray-700">
                                            Remember me
                                        </label>
                                    </div>
                                    <a href="#"
                                       className="font-medium text-black hover:underline">
                                        Forgot Password?
                                    </a>
                                </div>
                            )}
                        </div>
                        <div
                            className="w-[335px] lg:w-[435px] mb-4 lg:mb-0 flex justify-center lg:justify-end ">
                            <button
                                type="submit"
                                className={`w-[232px] bg-[#1682FD] text-white py-[13px] rounded-[36px] font-[16px] ${activeTab === 'Login' ? 'mt-8 lg:mt-[108px] lg:mb-2' : 'mt-8 lg:mt-[34px] lg:mb-2'}`}
                            >
                                {activeTab === 'Login' ? 'Login' : 'Register'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}