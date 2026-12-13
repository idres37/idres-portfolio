import { marked } from "marked";

/**
 * Renders trusted Markdown from /content at build time (server component →
 * zero JS shipped). Raw HTML in content is escaped.
 */
const renderer = new marked.Renderer();
renderer.html = ({ text }) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function Markdown({ source, className = "prose-site" }: { source: string; className?: string }) {
  const html = marked.parse(source, { renderer, async: false, gfm: true, breaks: false }) as string;
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
