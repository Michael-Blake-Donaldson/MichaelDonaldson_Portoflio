import Link from "next/link";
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
          <li><Link className="inline-link" href="/work/aris/" prefetch={false}>Start with ARIS</Link></li>
          <li><Link className="inline-link" href="/work/orbit/" prefetch={false}>Explore ORBIT</Link></li>
          <li><a className="inline-link" href="#aisle-test">Try the A* route</a></li>
        </ul>
      </div>
    </section>
  );
}
