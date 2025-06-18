import MarkdownRenderer from "../components/MarkdownRenderer";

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