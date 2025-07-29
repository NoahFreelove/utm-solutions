import type { proCon } from '@/pages/ChallengePage';

interface PCListProps {
  lst: proCon[];
  type: 'pro' | 'con';
}

export default function PCList({ lst, type }: PCListProps) {
  const filteredList = lst.filter(point => point.type === type);
  const isEmpty = filteredList.length === 0;
  
  return (
    <section 
      className="h-full"
      role="region"
      aria-labelledby={`${type}-heading`}
    >
      <h3
        id={`${type}-heading`}
        className={`font-bold mb-3 text-lg bg-gradient-to-r ${
          type === 'pro' ? 'from-green-500 to-green-700' : 'from-red-700 to-red-500'
        } bg-clip-text text-transparent w-fit`}
      >
        {type === 'pro' ? 'Pros' : 'Cons'} ({filteredList.length})
      </h3>
      
      {isEmpty ? (
        <div className="text-center py-6">
          <div className={`w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center ${
            type === 'pro' ? 'bg-green-100' : 'bg-red-100'
          }`}>
            {type === 'pro' ? (
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            ) : (
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            )}
          </div>
          <p className="text-gray-500 text-sm">
            No {type === 'pro' ? 'pros' : 'cons'} yet.
          </p>
          <p className="text-gray-400 text-xs mt-1">
            Be the first to add one!
          </p>
        </div>
      ) : (
        <ul className="space-y-3" role="list">
          {filteredList.map((point: proCon, idx: number) => (
            <li 
              key={idx} 
              className={`p-3 rounded-lg border-l-4 bg-white shadow-sm ${
                type === 'pro' 
                  ? 'border-l-green-500 bg-green-50/50' 
                  : 'border-l-red-500 bg-red-50/50'
              }`}
            >
              <h4 className={`font-semibold text-sm mb-1 ${
                type === 'pro' ? 'text-green-800' : 'text-red-800'
              }`}>
                {point.title}
              </h4>
              <p className={`text-sm leading-relaxed ${
                type === 'pro' ? 'text-green-700' : 'text-red-700'
              }`}>
                {point.body}
              </p>
              <p className={`text-xs mt-2 ${
                type === 'pro' ? 'text-green-600' : 'text-red-600'
              }`}>
                — {point.author_name}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
