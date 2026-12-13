/** Re-mounts on every navigation → a short (260ms) fade-in page transition. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-transition">{children}</div>;
}
