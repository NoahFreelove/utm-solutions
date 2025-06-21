import {useEffect, useState} from 'react';
import Editor from './Editor';
import {useNavigate} from "react-router-dom";
import { Create } from '../assets/Create.tsx';
import { SaveAsDraft } from '../assets/SaveAsDraft.tsx';
import {createPost, saveDraft, getDraft, deleteDraft} from "../lib/api.ts";


export default function PostCreation() {
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('');
  const [content, setContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDraft = async () => {
      const res = await getDraft();
      if (res.success && res.data) {
        setTitle(res.data.title || '');
        setContent(res.data.bodyMd || 'asdasd');
        setTag(res.data.type === 'idea' ? 'Idea' : 'Challenge');
      }
    };
    fetchDraft();
  }, []);

  const handleContentChange = (markdownContent: string) => {
    setContent(markdownContent);
  };

  const handleCreatePost = async () => {
    if (!tag) {
      setError("Please select a post type.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setSuccess(null);
    const postData = {
      title,
      bodyMd: content,
      type: tag.toLowerCase() as 'idea' | 'challenge',
      isAnonymous,
      categories: []
    };
    const result = await createPost(postData);
    setIsLoading(false);
    if (result.success) {
      setSuccess("Post created successfully!");
      await deleteDraft(); // Clear draft after successful post
      setTimeout(() => navigate(`/post/${result.data.id}`), 1000);
    } else {
      setError(result.message);
    }
  };

  const handleSaveDraft = async () => {
      if (!tag) {
          setError("Please select a post type to save a draft.");
          return;
      }
    setIsLoading(true);
    setError(null);
    setSuccess(null);
    const draftData = {
      title,
      bodyMd: content,
      type: tag.toLowerCase() as 'idea' | 'challenge',
    };
    const result = await saveDraft(draftData);
    setIsLoading(false);
    if (result.success) {
      setSuccess("Draft saved successfully!");
    } else {
      setError(result.message);
    }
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
              <option value="Challenge">Challenge</option>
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
            {error && <p className="text-red-500">{error}</p>}
            {success && <p className="text-green-500">{success}</p>}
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
              <button type="button" className="hover:cursor-pointer" onClick={handleSaveDraft} disabled={isLoading}>
                <SaveAsDraft />
              </button>
              <button type="button" className="hover:cursor-pointer" onClick={handleCreatePost} disabled={isLoading}>
                <Create />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
