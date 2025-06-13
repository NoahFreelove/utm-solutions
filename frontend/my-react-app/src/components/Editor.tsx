import { useEditor, EditorContent, Editor as TipTapEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Markdown } from 'tiptap-markdown';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import { BoldIcon } from '../assets/BoldIcon';
import { ItalicIcon } from '../assets/ItalicIcon';
import { UnderlineIcon } from '../assets/UnderlineIcon';
import { CodeIcon } from '../assets/CodeIcon';
import { LinkIcon } from '../assets/LinkIcon';
import { OrderedListIcon } from '../assets/OrderedListIcon';
import { UnorderedListIcon } from '../assets/UnorderedListIcon';

interface EditorProps {
  content: string;
  onChange: (content: string) => void;
}

const MenuBar = ({ editor }: { editor: TipTapEditor | null }) => {
  if (!editor) {
    return null;
  }

  return (
    <div className="flex items-center p-2 border-b-2 border-gray-300 bg-gray-50 gap-x-2">
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={`p-1 hover:bg-gray-200 rounded ${editor.isActive('bold') ? 'bg-gray-300' : ''}`}
      >
        <BoldIcon />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={`p-1 hover:bg-gray-200 rounded ${editor.isActive('italic') ? 'bg-gray-300' : ''}`}
      >
        <ItalicIcon />
      </button>
      {/* Note: Tiptap does not have a native underline extension in StarterKit, so this button won't work out of the box. */}
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        className={`p-1 hover:bg-gray-200 rounded ${editor.isActive('underline') ? 'bg-gray-300' : ''}`}
      >
        <UnderlineIcon />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        className={`p-1 hover:bg-gray-200 rounded ${editor.isActive('codeBlock') ? 'bg-gray-300' : ''}`}
      >
        <CodeIcon />
      </button>
      <button
        type="button"
        onClick={() => {
          const url = window.prompt('URL');
          if (url) {
            editor.chain().focus().toggleLink({ href: url }).run();
          }
        }}
        className={`p-1 hover:bg-gray-200 rounded ${editor.isActive('link') ? 'bg-gray-300' : ''}`}
      >
        <LinkIcon />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={`p-1 hover:bg-gray-200 rounded ${editor.isActive('bulletList') ? 'bg-gray-300' : ''}`}
      >
        <UnorderedListIcon />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={`p-1 hover:bg-gray-200 rounded ${editor.isActive('orderedList') ? 'bg-gray-300' : ''}`}
      >
        <OrderedListIcon />
      </button>
    </div>
  );
};

export default function Editor({ content, onChange }: EditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        history: false,
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
      }),
      Underline,
      Placeholder.configure({
        placeholder: 'Type your question',
      }),
      Markdown.configure({
        html: false,
        tightLists: true,
        tightListClass: 'tight',
        bulletListMarker: '*',
        linkify: true,
        breaks: true,
      }),
    ],
    content: content,
    onUpdate: ({ editor }) => {
      onChange(editor.storage.markdown.getMarkdown());
    },
    editorProps: {
      attributes: {
        class: 'p-[10px] h-[344px] bg-white text-black placeholder:text-[#808080] text-[12px] align-top resize-none focus:outline-none overflow-y-auto',
      },
    },
  });

  return (
    <div className="border-2 border-gray-300 rounded-[5px]">
      <MenuBar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
} 