import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: "About Michael Blake Donaldson · MBD / WORKS",
  description: "Software engineering, music, art, graphic design, and interactive experiences.",
};

export default function AboutPage() {
  return (
    <div className="editorial-page">
      <header className="editorial-hero editorial-hero-coral">
        <div className="shell">
          <p className="editorial-kicker">About</p>
          <h1>{profile.name}</h1>
          <p>Software engineering, music, art, and design.</p>
        </div>
      </header>
      <div className="shell editorial-body">
        <section className="editorial-copy" aria-labelledby="engineering-background">
          <h2 id="engineering-background">Engineering practice</h2>
          <p>Michael’s project work spans C++ robotics simulation, Python and Java mission analysis, desktop scenario planning, and full-stack web development. Across those projects, the interfaces help people inspect what the software is doing, whether they’re reviewing an inventory audit, reading flight telemetry, or comparing response scenarios.</p>
        </section>
        <section className="editorial-copy" aria-labelledby="creative-practice">
          <h2 id="creative-practice">Creative practice</h2>
          <p>Music, art, and graphic design are part of the work behind MBD / WORKS. Indie-rock posters inspired its oversized lettering and color blocks. The same attention to pacing shapes how the technical stories unfold, from the first image to the details in the source.</p>
        </section>
        <div className="editorial-actions">
          <Link className="button" href="/#work">Selected work</Link>
          <Link className="inline-link" href="/contact/">Contact</Link>
        </div>
      </div>
    </div>
  );
}
