//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * Editor.tsx
 * Rich text editor component built with TipTap for markdown content creation.
 */

import { useEditor, EditorContent, Editor as TipTapEditor } from '@tiptap/react';
import { useEffect } from 'react';
import StarterKit from '@tiptap/starter-kit';
import { Markdown } from 'tiptap-markdown';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import { BoldIcon } from '../assets/BoldIcon';
import { UnderlineIcon } from '../assets/UnderlineIcon';
import { LinkIcon } from '../assets/LinkIcon';
import { UnorderedListIcon } from '../assets/UnorderedListIcon';
import { OrderedListIcon } from '../assets/OrderedListIcon';

interface EditorProps {
  content: string;
  onChange: (content: string) => void;
}

/**
 * MenuBar Component
 * Renders toolbar with formatting buttons for the editor.
 */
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

/**
 * Editor Component
 * Rich text editor with markdown support and formatting toolbar.
 */
export default function Editor({ content, onChange }: EditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        history: false,
        italic: false,
        codeBlock: false,
        orderedList: {},
        bulletList: {},
        listItem: {},
        code: false,
        blockquote: false,
        dropcursor: false,
        gapcursor: false,
        heading: false,
        horizontalRule: false,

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
        class: 'p-[10px] h-[344px] bg-white text-black placeholder:text-[#808080] text-[12px] align-top resize-none focus:outline-none overflow-y-auto prose prose-sm max-w-none',
      },
    },
  });

  /**
   * Synchronizes editor content with external content changes.
   */
  useEffect(() => {
    if (editor && content !== editor.storage.markdown.getMarkdown()) {
      editor.commands.setContent(content, false);
    }
  }, [content, editor]);
 
  return (
    <div className="border-2 border-gray-300 rounded-[5px]">
      <MenuBar editor={editor} />
      <div className="[&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:list-outside [&_.ProseMirror_ul]:ml-6 [&_.ProseMirror_ul]:pl-2 [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:list-outside [&_.ProseMirror_ol]:ml-6 [&_.ProseMirror_ol]:pl-2 [&_.ProseMirror_li]:mb-1">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
} 