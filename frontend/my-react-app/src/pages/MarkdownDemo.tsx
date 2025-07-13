//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * MarkdownDemo.tsx
 * Demo page showcasing the MarkdownRenderer component capabilities.
 */

import MarkdownRenderer from "../components/MarkdownRenderer";

/**
 * MarkdownDemo Component
 * Renders a demo page with sample markdown content to showcase rendering capabilities.
 */
export default function MarkdownDemo() {
  const sampleMarkdown = `
# Markdown Renderer Demo

This page **showcases** the reusable \`MarkdownRenderer\` component.

## Features

- Headings
- Lists
- **Bold** and *italic* text
- [Links](https://example.com)
- Inline code: \`const x = 42;\`

> Blockquotes supported too!

### Code Block

\`\`\`javascript
function helloWorld() {
  console.log('Hello, world!');
}
\`\`\`

![Placeholder Image](https://via.placeholder.com/600x200)

Enjoy using markdown anywhere in your app!
`;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <MarkdownRenderer content={sampleMarkdown} />
    </div>
  );
} 