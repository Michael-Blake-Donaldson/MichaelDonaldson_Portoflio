import Link from "next/link";
import { Hero } from "@/components/site/hero";
import { SelectedWork } from "@/components/work/selected-work";
import { profile } from "@/content/profile";

export default function Home() {
  return (
    <>
      <Hero />
      <SelectedWork />
      <section className="playground-strip" aria-labelledby="playground-heading">
        <div className="shell about-inner">
          <h2 className="section-title" id="playground-heading">Playground</h2>
          <div>
            <p>Five playable studies in routing, orbital simulation, squad matching, logistics, and music timing.</p>
            <Link className="inline-link" href="/playground/" prefetch={false}>Explore the Playground</Link>
          </div>
        </div>
      </section>
      <section className="about-strip" id="about" aria-labelledby="about-heading">
        <div className="shell about-inner">
          <h2 className="section-title" id="about-heading">About</h2>
          <div>
            <p>{profile.name} develops software and explores music, art, graphic design, and interactive experiences.</p>
            <Link className="inline-link" href="/about/">More about Michael</Link>
          </div>
        </div>
      </section>
    </>
  );
}
