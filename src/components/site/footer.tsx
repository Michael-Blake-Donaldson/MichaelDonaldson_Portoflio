import Link from "next/link";
import { profile } from "@/content/profile";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <p className="wordmark">MBD <span>/</span> WORKS</p>
        <div className="nav-links">
          <Link className="inline-link" href="/contact/">Contact</Link>
          <a className="inline-link" href={profile.github}>GitHub</a>
        </div>
      </div>
    </footer>
  );
}
