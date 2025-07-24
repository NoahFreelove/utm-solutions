import type { proCon } from '@/pages/ChallengePage';

interface PCListProps {
  lst: proCon[];
  type: 'pro' | 'con';
}

export default function PCList({ lst, type }: PCListProps) {
  return (
    <div>
      <h2
        className={`font-bold mb-3 bg-gradient-to-r ${
          type === 'pro' ? 'from-green-500 to-green-700' : 'from-red-700 to-red-500'
        } bg-clip-text text-transparent w-fit`}
      >
        {type === 'pro' ? 'Pros' : 'Cons'}
      </h2>
      {lst.map((point: proCon, idx: number) => {
        return (
          <div key={idx} className={`${type === 'pro' ? 'text-green-800' : 'text-red-800'}`}>
            {point.type === type && (
              <>
                <p className="font-medium text-[14px]">{point.title}</p>
                <p className="text-[13px] mb-2">- {point.body}</p>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
