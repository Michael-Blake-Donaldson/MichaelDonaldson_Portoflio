import { sitePath } from "@/lib/site-url";
import { profile } from "@/content/profile";

export function Navigation() {
  return (
    <header className="site-header">
      <nav className="site-nav shell" aria-label="Main navigation">
        <a className="wordmark" href={sitePath("/")}>MBD <span>/</span> WORKS</a>
        <div className="nav-links">
          <a href={sitePath("/#work")}>Work</a>
          <a href={sitePath("/playground/")}>Playground</a>
          <a href={sitePath("/about/")}>About</a>
          <a href={sitePath("/archive/")}>Archive</a>
          <a href={sitePath("/contact/")}>Contact</a>
          <a href={profile.github}>GitHub</a>
        </div>
      </nav>
    </header>
  );
}
