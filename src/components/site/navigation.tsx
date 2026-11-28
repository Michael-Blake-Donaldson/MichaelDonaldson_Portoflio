import { profile } from "@/content/profile";

export function Navigation() {
  return (
    <header className="site-header">
      <nav className="site-nav shell" aria-label="Main navigation">
        <a className="wordmark" href="/">MBD <span>/</span> WORKS</a>
        <div className="nav-links">
          <a href="/#work">Work</a>
          <a href="/playground/">Playground</a>
          <a href="/about/">About</a>
          <a href="/archive/">Archive</a>
          <a href="/contact/">Contact</a>
          <a href={profile.github}>GitHub</a>
        </div>
      </nav>
    </header>
  );
}
