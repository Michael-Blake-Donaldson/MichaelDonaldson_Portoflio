"use client";

import { useEffect, useRef } from "react";
import { observeParallax } from "@/lib/motion/parallax";

export function HeroArtwork() {
  const artwork = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!artwork.current) return;
    return observeParallax(artwork.current);
  }, []);

  return (
    <div ref={artwork} className="hero-artwork" aria-hidden="true">
      <div className="poster-disc" />
      <div className="poster-burst" />
      <div className="poster-rings" />
    </div>
  );
}
