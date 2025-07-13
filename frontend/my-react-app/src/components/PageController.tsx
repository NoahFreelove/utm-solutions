//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * PageController.tsx
 * Pagination component with previous/next buttons and page number selectors.
 */

interface PageControllerProps {
  pages: number;
  currPage: number;
  setPages: (num: number) => void;
}

/**
 * PageController Component
 * Renders pagination controls with navigation arrows and page number buttons.
 */
export default function PageController({ pages, setPages, currPage }: PageControllerProps) {
  return (
    <div className="flex w-full justify-center items-center cursor-pointer">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        onClick={() => (currPage > 0 ? setPages(currPage - 1) : null)}
      >
        <path d="M15.293 3.293 6.586 12l8.707 8.707 1.414-1.414L9.414 12l7.293-7.293-1.414-1.414z" />
      </svg>
      <div className="flex space-x-2 max-w-[80%] mx-5 justify-center ">
        {Array.from({ length: pages }, (_, i) => (
          <button
            key={i}
            onClick={() => setPages(i)}
            className={`border-2 px-[10px] py-[2px] rounded select-none cursor-pointer ${
              i === currPage ? 'bg-gray-100 border-blue-400 border-double border-4' : 'bg-white'
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        onClick={() => (currPage < pages - 1 ? setPages(currPage + 1) : null)}
      >
        <path d="M7.293 4.707 14.586 12l-7.293 7.293 1.414 1.414L17.414 12 8.707 3.293 7.293 4.707z" />
      </svg>
    </div>
  );
}
