import Link from "next/link";
import { profile } from "@/content/profile";

export function Contact() {
  return (
    <div className="editorial-copy">
      <p>Email me about software engineering roles, collaborations, or questions about the work.</p>
      <div className="editorial-actions">
        <a className="button" href={`mailto:${profile.email}`}>Email Michael</a>
        <a className="inline-link" href={profile.github}>GitHub profile</a>
        <a className="inline-link" href={profile.resume} download>Download résumé</a>
      </div>
      <Link className="inline-link" href="/#work">Browse project repositories</Link>
    </div>
  );
}
