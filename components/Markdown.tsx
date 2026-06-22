import { marked } from "marked";

// Server component: render trusted lesson Markdown (produced by our own
// model prompt) to HTML.
export default function Markdown({ content }: { content: string }) {
  const html = marked.parse(content, { async: false }) as string;
  return (
    <div
      className="prose-lesson"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
