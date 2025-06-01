import loginImage from '../assets/login_image.png'; // Adjust the path as necessary
import {useState} from 'react';

export default function LoginPage() {
    const [activeTab, setActiveTab] = useState('Register'); // 'Login' or 'Register'
    //const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="font-poppins flex">
            <div className="w-[50%]">
                <img src={loginImage} alt="Login" className="p-8 pl-10 mt-20"/>
            </div>
            <div className="w-[50%]">
                <div className="text-right mb-8 mr-8 mt-8">
                    <h3 className="text-2xl font-bold">OPS Brainworks</h3>
                </div>
                <div className="mt-[87px] justify-center pl-40 pr-40">
                    <div className="text-center mb-[24px]">
                        <h2 className="text-[16px] mb-3">
                            Welcome to lorem..!
                        </h2>
                    </div>
                    <div className="flex mb-[52px] justify-center">
                        <div
                            className="bg-[#BDDCFF] px-[12px] py-[10px] rounded-[33px] flex w-[329px] justify-center">
                            <button
                                onClick={() => setActiveTab('Login')}
                                className={`py-3 px-8 rounded-[33px] transition-all duration-300 focus:outline-none w-[146px]
                                ${activeTab === 'Login'
                                    ? 'bg-[#4182F9] text-white shadow-lg transform scale-105'
                                    : 'bg-transparent text-[#4182F9] hover:bg-blue-50'}`}
                            >
                                Login
                            </button>
                            <button
                                onClick={() => setActiveTab('Register')}
                                className={`py-1 px-8 rounded-[33px] transition-all duration-300 focus:outline-none w-[146px]
                                ${activeTab === 'Register'
                                    ? 'bg-[#4182F9] text-white shadow-lg transform scale-105'
                                    : 'bg-transparent text-[#4182F9] hover:bg-blue-50'}`}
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
                                className="w-[435px] p-3 px-[31px] border border-[#1682FD] rounded-[40px] placeholder:text-[#ACACAC] placeholder:font-light"
                            />
                        </div>
                        <div className="mb-[30px]">
                            <label
                                className="block mb-[12px] text-[16px]"
                                htmlFor="username">
                                User name
                            </label>
                            <input
                                type="email"
                                id="username"
                                placeholder="Enter your username"
                                className="w-[435px] p-3 px-[31px] border border-[#1682FD] rounded-[40px] placeholder:text-[#ACACAC] placeholder:font-light"
                            />
                        </div>
                        <div className="mb-[30px]">
                            <label
                                className="block mb-[12px] text-[16px]"
                                htmlFor="password">
                                Password
                            </label>
                            <input
                                type="password"
                                id="password"
                                placeholder="Enter your password"
                                className="w-[435px] p-3 px-[31px] border border-[#1682FD] rounded-[40px] placeholder:text-[#ACACAC] placeholder:font-light"
                            />
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}