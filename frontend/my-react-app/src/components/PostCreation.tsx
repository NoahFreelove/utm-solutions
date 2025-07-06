import {useEffect, useState} from 'react';
import Editor from './Editor';
import {useNavigate} from "react-router-dom";
import { SaveAsDraft } from '../assets/SaveAsDraft.tsx';
import { Loader2, Wand2 } from 'lucide-react';
import {createPost, saveDraft, getDraft, deleteDraft, getValidInterests, enhanceAccessibility} from "../lib/api.ts";


export default function PostCreation() {
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('');
  const [content, setContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [interests, setInterests] = useState<{ id: number; name: string }[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDraft = async () => {
      const res = await getDraft();
      if (res.success && res.data) {
        setTitle(res.data.title || '');
        setContent(res.data.bodyMd || '');
        setTag(res.data.type === 'idea' ? 'Idea' : 'Challenge');
      }
    };
    const fetchInterests = async () => {
        const res = await getValidInterests();
        if (res.success) {
            setInterests(res.data);
        }
    }
    fetchDraft();
    fetchInterests();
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
      categories: selectedInterests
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

  const handleInterestToggle = (interestName: string) => {
      setSelectedInterests(prev => {
          if (prev.includes(interestName)) {
              return prev.filter(name => name !== interestName);
          } else {
              return [...prev, interestName];
          }
      });
  };

  const handleEnhanceWithAI = async () => {
    setIsEnhancing(true);
    const result = await enhanceAccessibility({
      title,
      bodyMd: content,
    });
    setIsEnhancing(false);
    if (result.success) {
      setTitle(result.data.title);
      setContent(result.data.bodyMd);
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="justify-center w-full lg:w-[800px] tracking-[0.02em]">
      <div className="py-[30px] px-[40px] shadow-lg">
        <form>
          <div className="mb-[20px]">
            <select
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="w-full p-[10px] border-2 border-gray-300 rounded-[5px] bg-white text-[#808080] font-light text-[12px] cursor-pointer"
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
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
            <div className="flex flex-wrap gap-2">
              {interests.map((interest) => (
                <button
                  key={interest.id}
                  type="button"
                  onClick={() => handleInterestToggle(interest.name)}
                  className={`px-3 py-1.5 rounded-full text-sm font-semibold border-2 cursor-pointer 
                              ${
                                selectedInterests.includes(interest.name)
                                  ? 'bg-blue-800 text-white border-blue-700'
                                  : 'bg-gray-100 text-gray-800 border-gray-300 hover:bg-gray-200'
                              }`}
                >
                  {interest.name}
                </button>
              ))}
            </div>
          </div>
          <div className="mb-[20px]">
            <Editor content={content} onChange={handleContentChange} />
          </div>
          {error && <p className="text-red-500">{error}</p>}
          {success && <p className="text-green-500">{success}</p>}
          <div className="flex flex-row justify-between items-center">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="anonymous"
                className="mr-2"
                checked={isAnonymous}
                onChange={() => setIsAnonymous(!isAnonymous)}
              />
              {/* set cursor on hover to be pointer */}
              <b
                onClick={() => setIsAnonymous(!isAnonymous)}
                className="text-sm hover:cursor-pointer whitespace-nowrap"
              >
                Post anonymously: {isAnonymous ? 'Yes' : 'No'}
              </b>
            </div>
            <div className="flex items-center gap-[18px] justify-end">
              <button
                type="button"
                className="hover:cursor-pointer"
                onClick={handleSaveDraft}
                disabled={isLoading}
              >
                <SaveAsDraft />
              </button>
              <button
                type="button"
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors hover:cursor-pointer whitespace-nowrap ${
                  isEnhancing
                    ? 'bg-purple-400 cursor-not-allowed'
                    : 'bg-purple-600 hover:bg-purple-700'
                } text-white`}
                onClick={handleEnhanceWithAI}
                disabled={isEnhancing || isLoading}
              >
                {isEnhancing ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Enhancing...
                  </>
                ) : (
                  <>
                    <Wand2 size={16} />
                    Enhance with AI
                  </>
                )}
              </button>
              <button
                type="button"
                className={`hover:cursor-pointer rounded-md px-4 py-2 text-white font-bold ${
                  isLoading ? 'bg-gray-400' : 'bg-blue-800 hover:bg-blue-700'
                }`}
                onClick={handleCreatePost}
                disabled={isLoading}
              >
                {isLoading ? 'Creating...' : 'Create'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
