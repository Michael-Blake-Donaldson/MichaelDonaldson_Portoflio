import { sitePath } from "@/lib/site-url";
import { profile } from "@/content/profile";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <p className="wordmark">MBD <span>/</span> WORKS</p>
        <div className="nav-links">
          <a className="inline-link" href={sitePath("/contact/")}>Contact</a>
          <a className="inline-link" href={profile.github}>GitHub</a>
        </div>
      </div>
    </footer>
  );
}
