import type { proCon } from '@/pages/ChallengePage';

interface ProConInputsProps {
  lst: proCon[];
  setLst: (updateLst: proCon[]) => void;
  err: 'pro' | 'con' | 'procon' | null;
  PorC: 'Pro' | 'Con';
}

export default function ProConInputs({ lst, setLst, err, PorC }: ProConInputsProps) {
  return (
    <div>
      <div className="flex space-x-5">
        <p className="font-semibold text-lg">{PorC}s:</p>
        <button
          className="bg-gray-100 hover:bg-blue-600 hover:text-white shadow rounded-lg text-sm p-[1px] w-fit px-3 cursor-pointer"
          onClick={() =>
            setLst([
              ...lst,
              {
                title: '',
                body: '',
                type: PorC === 'Pro' ? 'pro' : 'con',
              },
            ])
          }
        >
          + Add
        </button>
      </div>
      {lst.map((type, key) => {
        return (
          <div key={key}>
            <div className="flex justify-between items-center">
              <div className="w-full mr-5">
                <p className="text-sm">Title:</p>
                <input
                  placeholder="Enter title"
                  value={type.title}
                  onChange={(e) => {
                    const updatedLst = [...lst];
                    updatedLst[key] = { ...updatedLst[key], title: e.target.value };
                    setLst(updatedLst);
                  }}
                  className="border px-2 py-1 w-[50%] mr-5 rounded-md mb-3 text-[14px] shadow-xs"
                />
                <p className="text-sm">Description:</p>
                <input
                  placeholder={`Enter ${PorC === 'Pro' ? 'pro' : 'con'} description`}
                  value={type.body}
                  className="border px-2 py-1 w-full mr-5 rounded-md text-[14px] shadow-xs"
                  onChange={(e) => {
                    const updatedLst = [...lst];
                    updatedLst[key] = { ...updatedLst[key], body: e.target.value };
                    setLst(updatedLst);
                  }}
                />
              </div>
              <svg
                width="20"
                height="20"
                viewBox="0 0 15 15"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="fill-red-600 hover:fill-white hover:bg-red-600 border-red-700 border rounded p-[3px] h-[28px] w-[28px] cursor-pointer"
                onClick={() => setLst(lst.filter((_, idx) => key !== idx))}
              >
                <path
                  d="M5.5 1C5.22386 1 5 1.22386 5 1.5C5 1.77614 5.22386 2 5.5 2H9.5C9.77614 2 10 1.77614 10 1.5C10 1.22386 9.77614 1 9.5 1H5.5ZM3 3.5C3 3.22386 3.22386 3 3.5 3H5H10H11.5C11.7761 3 12 3.22386 12 3.5C12 3.77614 11.7761 4 11.5 4H11V12C11 12.5523 10.5523 13 10 13H5C4.44772 13 4 12.5523 4 12V4L3.5 4C3.22386 4 3 3.77614 3 3.5ZM5 4H10V12H5V4Z"
                  fillRule="evenodd"
                  clipRule="evenodd"
                ></path>
              </svg>
            </div>
            {err && (!lst[key].title || !lst[key].body) && (
              <p className="text-sm text-red-600 mt-2">Must fill out all fields</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
