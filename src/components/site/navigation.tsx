import Link from "next/link";
import { profile } from "@/content/profile";

export function Navigation() {
  return (
    <header className="site-header">
      <nav className="site-nav shell" aria-label="Main navigation">
        <Link className="wordmark" href="/">MBD <span>/</span> WORKS</Link>
        <div className="nav-links">
          <Link href="/#work">Work</Link>
          <Link href="/playground/" prefetch={false}>Playground</Link>
          <Link href="/about/">About</Link>
          <Link href="/archive/">Archive</Link>
          <Link href="/contact/">Contact</Link>
          <a href={profile.github}>GitHub</a>
        </div>
      </nav>
    </header>
  );
}
