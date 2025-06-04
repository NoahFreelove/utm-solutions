import {AddImage} from "../assets/AddImage.tsx";
import {Anonymous} from "../assets/Anonymous.tsx";
import {Create} from "../assets/Create.tsx";
import {SaveAsDraft} from "../assets/SaveAsDraft.tsx";


export default function PostCreation() {
    return (
        <div className="justify-center w-full lg:w-[640px] tracking-[0.02em]">
            <div className="py-[30px] px-[40px] shadow-lg">
                <form>
                    <div className="mb-[20px]">
                        <select
                            defaultValue=""
                            className="w-full p-[10px] border-2 border-gray-300 rounded-[5px] bg-white text-[#808080] font-light text-[12px]"
                        >
                            <option value="" disabled>
                                Choose tags
                            </option>
                            <option value="1">Idea</option>
                            <option value="2">Suggestion</option>
                        </select>
                    </div>
                    <div className="mb-[20px]">
                        <input
                            type="text"
                            placeholder="Type attention grabbing title"
                            className="w-full p-[10px] border-2 border-gray-300 rounded-[5px] bg-white text-black placeholder:text-[#808080] font-light text-[12px]"
                        />
                    </div>
                    <div className="mb-[20px]">
                        <select
                            defaultValue=""
                            className="w-[230px] p-[10px] border-2 border-gray-300 rounded-[5px] bg-white text-[#808080] font-light text-[12px]"
                        >
                            <option value="" disabled>
                                Number of people needed:
                            </option>
                            <option value="1">1</option>
                            <option value="2">2</option>
                            <option value="3">3</option>
                            <option value="4">4</option>
                        </select>
                    </div>
                    <div className="mb-[20px]">
                    <textarea
                        placeholder="Type your question"
                        className="w-full p-[10px] h-[344px] border-2 border-gray-300 rounded-[5px] bg-white text-black placeholder:text-[#808080] font-light text-[12px] align-top resize-none"
                    />
                    </div>
                    <div className="flex flex-row justify-between">
                        <div className="flex flex-wrap items-center gap-[18px]">
                            <button
                                type="button"
                                className="hover:cursor-pointer"
                            >
                                <AddImage/>
                            </button>
                            <button
                                type="button"
                                className="hover:cursor-pointer"
                            >
                                <Anonymous/>
                            </button>
                        </div>
                        <div
                            className="flex flex-wrap items-center gap-[18px] justify-end">
                            <button
                                type="button"
                                className="hover:cursor-pointer"
                            >
                                <SaveAsDraft/>
                            </button>
                            <button
                                type="button"
                                className="hover:cursor-pointer"
                            >
                                <Create/>
                            </button>
                        </div>
                    </div>
                </form>
            </div>

        </div>
    )
}