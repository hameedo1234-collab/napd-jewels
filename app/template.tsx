/** Re-mounts on every navigation, so each page fades in (see light.css). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="lx-page">{children}</div>;
}
