import { sitePath } from "@/lib/site-url";
import { profile } from "@/content/profile";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata = pageMetadata(
  "About Michael Blake Donaldson · MBD / WORKS",
  "Michael Blake Donaldson builds software, makes music, and roots for the New Jersey Devils and Houston Texans.",
  "/about/",
);

export default function AboutPage() {
  return (
    <div className="editorial-page">
      <header className="editorial-hero editorial-hero-coral">
        <div className="shell">
          <p className="editorial-kicker">About</p>
          <h1>{profile.name}</h1>
          <p>I build software and make music.</p>
        </div>
      </header>
      <div className="shell editorial-body">
        <section className="editorial-copy" aria-labelledby="outside-code">
          <h2 id="outside-code">Outside of code</h2>
          <p>My teams are the New Jersey Devils and the Houston Texans. I’m also into art and graphic design, so I wanted this site to feel a little like a gig poster.</p>
        </section>
        <section className="editorial-copy" aria-labelledby="what-i-build">
          <h2 id="what-i-build">What I like to build</h2>
          <p>I like building things you can try for yourself. In the Playground, you can route a robot, trace an orbit, or hear what happens when you snap a beat to the grid.</p>
          <a className="inline-link" href={sitePath("/playground/")}>Explore the Playground</a>
        </section>
        <div className="editorial-actions">
          <a className="button" href={sitePath("/#work")}>Selected work</a>
          <a className="inline-link" href={profile.resume} download>Download résumé</a>
          <a className="inline-link" href={sitePath("/contact/")}>Contact</a>
        </div>
      </div>
    </div>
  );
}
