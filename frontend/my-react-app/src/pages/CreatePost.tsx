"use client"
import Navbar from "../components/Navbar";
import PostCreation from "../components/PostCreation.tsx";
import Guidelines from "../assets/Guidelines.tsx"; // Import the Guidelines component

export default function CreatePost() {
    return (
        <>
            <div className="w-full">
                <Navbar/>
            </div>
            <div
                className="w-full justify-center items-start flex flex-col px-4">
                <div
                    className="w-full flex flex-col items-center font-inter py-8">
                    <h1 className="text-[36px] font-semibold text-center mb-[19px]">
                        Create a New Challenge, Project, Suggestion
                    </h1>
                </div>
                <div className="block lg:hidden">
                    <Guidelines/>
                </div>
                <div
                    className="flex flex-col lg:flex-row justify-center w-full gap-8">
                    <PostCreation/>
                    <div
                        className="hidden lg:block">
                        <Guidelines/>
                    </div>
                </div>
            </div>
        </>
    )
}