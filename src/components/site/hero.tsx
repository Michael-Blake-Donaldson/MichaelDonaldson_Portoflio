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
            {profile.resume ? (
              <a className="inline-link" href={profile.resume} download>Download résumé</a>
            ) : (
              <span className="resume-status">Résumé pending</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
