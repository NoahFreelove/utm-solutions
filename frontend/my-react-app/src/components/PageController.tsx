interface PageControllerProps {
  pages: number;
  currPage: number;
  setPages: (num: number) => void;
}

export default function PageController({ pages, setPages, currPage }: PageControllerProps) {
  const maxVisible = 5;

  const getPageNumbers = () => {
    const half = Math.floor(maxVisible / 2);

    let start = Math.max(0, currPage - half);
    let end = Math.min(pages - 1, currPage + half);

    // Shift range if we're near the start or end
    if (currPage < half) end = Math.min(pages - 1, maxVisible - 1);
    if (currPage > pages - half - 1) start = Math.max(0, pages - maxVisible);

    // Create an array of consecutive page numbers
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  };



  const pageNumbers = getPageNumbers();

  return (
    <div className="flex w-full justify-center items-center cursor-pointer">
      {/* Previous */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        onClick={() => (currPage > 0 ? setPages(currPage - 1) : null)}
      >
        <path d="M15.293 3.293 6.586 12l8.707 8.707 1.414-1.414L9.414 12l7.293-7.293-1.414-1.414z" />
      </svg>

      {/* Pages */}
      <div className="flex space-x-2 max-w-[80%] mx-5 justify-center">
        {pageNumbers[0] > 0 && (
          <>
            <button
              onClick={() => setPages(0)}
              className="border-2 px-[10px] py-[2px] rounded bg-white"
            >
              1
            </button>
            {pageNumbers[0] > 1 && <span className="px-2">…</span>}
          </>
        )}

        {pageNumbers.map((i) => (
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

        {pageNumbers[pageNumbers.length - 1] < pages - 1 && (
          <>
            {pageNumbers[pageNumbers.length - 1] < pages - 2 && <span className="px-2">…</span>}
            <button
              onClick={() => setPages(pages - 1)}
              className="border-2 px-[10px] py-[2px] rounded bg-white"
            >
              {pages}
            </button>
          </>
        )}
      </div>

      {/* Next */}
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
