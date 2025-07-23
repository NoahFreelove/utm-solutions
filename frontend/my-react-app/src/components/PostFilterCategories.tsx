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


export default function PostFilterCategories({ onFormChange, allowCategories, currentForm }: PostFilterCategoriesProps) {
  const handleFilterChange = (form: string) => {
    onFormChange(form);
  };

  const getButtonClass = (form: string) => 
    `${buttonStyle} ${currentForm === form ? 'transition-colors bg-blue-600 text-white' : 'bg-gray-100 text-black hover:bg-gray-200'}`;


  const buttonStyle = 'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium';

  return (
    <div className="flex gap-3 flex-wrap">
      {(!allowCategories || allowCategories.includes('Recent')) && (
        <button
          className={getButtonClass('recent')}
          onClick={() => handleFilterChange('recent')}
        >
          Recent
        </button>
      )}
      {(!allowCategories || allowCategories.includes('Top')) && (
        <button
          className={getButtonClass('top')}
          onClick={() => handleFilterChange('top')}
        >
          Top
        </button>
      )}
      {(!allowCategories || allowCategories.includes('Closed')) && (
        <button
          className={getButtonClass('closed')}
          onClick={() => handleFilterChange('closed')}
        >
          Closed
        </button>
      )}
    </div>
  );
}