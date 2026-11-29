import { sitePath } from "@/lib/site-url";
import { Hero } from "@/components/site/hero";
import { SelectedWork } from "@/components/work/selected-work";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata = pageMetadata(
  "MBD / WORKS — Michael Blake Donaldson",
  "Software engineering, autonomous systems, simulation, and design by Michael Blake Donaldson.",
  "/",
);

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
            <a className="inline-link" href={sitePath("/playground/")}>Explore the Playground</a>
          </div>
        </div>
      </section>
      <section className="about-strip" id="about" aria-labelledby="about-heading">
        <div className="shell about-inner">
          <h2 className="section-title" id="about-heading">About</h2>
          <div>
            <p>I build software, make music, and root for the New Jersey Devils and Houston Texans.</p>
            <a className="inline-link" href={sitePath("/about/")}>More about Michael</a>
          </div>
        </div>
      </section>
    </>
  );
}
