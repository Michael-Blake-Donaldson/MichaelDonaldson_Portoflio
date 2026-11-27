import Link from "next/link";
import { profile } from "@/content/profile";

export function Contact() {
  return (
    <div className="editorial-copy">
      <p>Find {profile.name} on GitHub. For questions about a specific project, use the issue tracker in its repository.</p>
      <div className="editorial-actions">
        <a className="button" href={profile.github}>GitHub profile</a>
        <Link className="inline-link" href="/#work">Browse project repositories</Link>
      </div>
      {profile.resume ? (
        <a className="inline-link" href={profile.resume} download>Download résumé</a>
      ) : (
        <p>Résumé pending.</p>
      )}
    </div>
  );
}
