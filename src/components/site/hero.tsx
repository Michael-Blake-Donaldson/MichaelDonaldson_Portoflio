import { sitePath } from "@/lib/site-url";
import { profile } from "@/content/profile";
import { HeroArtwork } from "./hero-artwork";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="headline">
      <div className="hero-inner shell">
        <HeroArtwork />
        <p className="hero-byline">{profile.name}</p>
        <h1 className="hero-title" id="headline">
          <span>Good software.</span>{" "}
          <span>Loud ideas.</span>
        </h1>
        <div className="hero-details">
          <p>Software engineering, autonomous systems, simulation, design, and creative experimentation.</p>
          <div className="hero-actions">
            <a className="button" href="#work">Selected work</a>
            <a className="inline-link" href={profile.resume} download>Download résumé</a>
          </div>
        </div>
        <ul className="hero-leads" role="list" aria-label="Start with these projects">
          <li><a className="inline-link" href={sitePath("/work/aris/")}>Start with ARIS</a></li>
          <li><a className="inline-link" href={sitePath("/work/orbit/")}>Explore ORBIT</a></li>
          <li><a className="inline-link" href="#aisle-test">Try the A* route</a></li>
        </ul>
      </div>
    </section>
  );
}
