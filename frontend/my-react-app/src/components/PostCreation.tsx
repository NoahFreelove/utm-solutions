import { useState } from 'react';
import Editor from './Editor';

import { Create } from '../assets/Create.tsx';
import { SaveAsDraft } from '../assets/SaveAsDraft.tsx';


export default function PostCreation() {
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('');
  const [content, setContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const handleContentChange = (markdownContent: string) => {
    setContent(markdownContent);
  };

  return (
    <div className="justify-center w-full lg:w-[640px] tracking-[0.02em]">
      <div className="py-[30px] px-[40px] shadow-lg">
        <form>
          <div className="mb-[20px]">
            <select
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="w-full p-[10px] border-2 border-gray-300 rounded-[5px] bg-white text-[#808080] font-light text-[12px]"
            >
              <option value="" disabled>
                Select Post Type
              </option>
              <option value="Idea">Idea</option>
              <option value="Suggestion">Suggestion</option>
            </select>
          </div>
          <div className="mb-[20px]">
            <input
              type="text"
              placeholder="Type attention grabbing title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-[10px] border-2 border-gray-300 rounded-[5px] bg-white text-black placeholder:text-[#808080] font-light text-[12px]"
            />
          </div>
{/*          <div className="mb-[20px]">
            <select
              value={peopleNeeded}
              onChange={(e) => setPeopleNeeded(e.target.value)}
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
          </div>*/}
          <div className="mb-[20px]">
            <Editor content={content} onChange={handleContentChange} />
          </div>
          <div className="flex flex-row justify-between">
            <div className="flex flex-wrap items-center gap-[18px]">
              {/*<button type="button" className="hover:cursor-pointer">
                <AddImage />
              </button>*/}

              <div className="flex items-center">
                <input type="checkbox" id="anonymous" className="mr-2" checked={isAnonymous} onChange={() => setIsAnonymous(!isAnonymous)} />
                {/* set cursor on hover to be pointer */}
                <b onClick={() => setIsAnonymous(!isAnonymous)} className="text-sm hover:cursor-pointer">Post anonymously: {isAnonymous ? 'Yes' : 'No'}</b>
              </div>

            </div>
            <div className="flex flex-wrap items-center gap-[18px] justify-end">
              <button type="button" className="hover:cursor-pointer">
                <SaveAsDraft />
              </button>
              <button type="button" className="hover:cursor-pointer">
                <Create />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
