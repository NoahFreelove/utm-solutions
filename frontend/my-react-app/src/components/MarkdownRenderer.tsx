import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import rehypeRaw from 'rehype-raw';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

// Custom components for styling markdown elements
const components: Components = {
  // Headings
  h1: ({ children }) => (
    <h1 className="text-2xl font-bold text-gray-900 mb-4 mt-6 first:mt-0">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-xl font-semibold text-gray-900 mb-3 mt-5 first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-lg font-semibold text-gray-900 mb-2 mt-4 first:mt-0">
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className="text-base font-semibold text-gray-900 mb-2 mt-3 first:mt-0">
      {children}
    </h4>
  ),
  h5: ({ children }) => (
    <h5 className="text-sm font-semibold text-gray-900 mb-2 mt-3 first:mt-0">
      {children}
    </h5>
  ),
  h6: ({ children }) => (
    <h6 className="text-xs font-semibold text-gray-900 mb-2 mt-2 first:mt-0">
      {children}
    </h6>
  ),
  
  // Paragraphs
  p: ({ children }) => (
    <p className="text-gray-800 mb-4 last:mb-0 leading-relaxed">
      {children}
    </p>
  ),
  
  // Lists
  ul: ({ children }) => (
    <ul className="list-disc list-inside mb-4 space-y-1 text-gray-800">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal list-inside mb-4 space-y-1 text-gray-800">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="text-gray-800">
      {children}
    </li>
  ),
  
  // Links
  a: ({ href, children }) => (
    <a 
      href={href} 
      className="text-blue-600 hover:text-blue-800 underline"
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  ),
  
  // Code
  code: ({ children, className }) => {
    const isInline = !className;
    if (isInline) {
      return (
        <code className="bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded text-sm font-mono">
          {children}
        </code>
      );
    }
    return (
      <code className="block bg-gray-100 text-gray-800 p-3 rounded-lg text-sm font-mono overflow-x-auto mb-4">
        {children}
      </code>
    );
  },
  
  // Blockquotes
  blockquote: ({ children }) => (
    <blockquote className="border-l-4 border-gray-300 pl-4 py-2 mb-4 italic text-gray-700 bg-gray-50 rounded-r">
      {children}
    </blockquote>
  ),
  
  // Strong/Bold
  strong: ({ children }) => (
    <strong className="font-semibold text-gray-900">
      {children}
    </strong>
  ),
  
  // Emphasis/Italic
  em: ({ children }) => (
    <em className="italic text-gray-700">
      {children}
    </em>
  ),
  
  // Underline
  u: ({ children }) => (
    <u className="underline">
      {children}
    </u>
  ),
  
  // Horizontal Rule
  hr: () => (
    <hr className="border-gray-300 my-6" />
  ),
  
  // Images
  img: ({ src, alt }) => (
    <img 
      src={src} 
      alt={alt} 
      className="max-w-full h-auto rounded-lg mb-4 shadow-sm"
    />
  ),
};

export default function MarkdownRenderer({ content, className = "" }: MarkdownRendererProps) {
  return (
    <div className={`prose prose-sm max-w-none ${className}`}>
      <ReactMarkdown components={components} rehypePlugins={[rehypeRaw]}>
        {content}
      </ReactMarkdown>
    </div>
  );
} 