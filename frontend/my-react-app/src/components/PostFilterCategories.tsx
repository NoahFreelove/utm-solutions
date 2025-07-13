//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * PostFilterCategories.tsx
 * Component for filtering posts by categories (New, Top, Hot, Closed).
 */

interface PostFilterCategoriesProps {
  onFormChange: (form: string) => void;
  allowCategories?: string[];
  currentForm: 'recent' | 'top' | 'closed';
}


export default function PostFilterCategories({ onFormChange, allowCategories }: PostFilterCategoriesProps) {
  const handleFilterChange = (form: string) => {
    onFormChange(form);
  };

  const buttonStyle = 'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium';

  return (
    <div className="flex gap-3 flex-wrap">
      {allowCategories && allowCategories.length > 0 && !allowCategories.includes('Recent') ? null : (
        <button
          className={`${buttonStyle} bg-gray-200 text-black`}
          onClick={() => handleFilterChange('recent')}
        >
          Recent
        </button>
      )}
      {allowCategories && allowCategories.length > 0 && !allowCategories.includes('Top') ? null : (
        <button
          className={`${buttonStyle} bg-gray-200 text-black`}
          onClick={() => handleFilterChange('top')}
        >
          Top
        </button>
      )}
      {allowCategories && allowCategories.length > 0 && !allowCategories.includes('Closed') ? null : (
        <button
          className={`${buttonStyle} bg-gray-200 text-black`}
          onClick={() => handleFilterChange('closed')}
        >
          Closed
        </button>
      )}
    </div>
  );
}