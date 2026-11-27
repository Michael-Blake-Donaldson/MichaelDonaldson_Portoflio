export function RouteIllustration() {
  return (
    <details className="route-artwork">
      <summary>Explore an illustrated route</summary>
      <div className="route-grid" aria-hidden="true">
        <span className="route-trace" />
        <span className="route-marker route-start">A</span>
        <span className="route-marker route-end">B</span>
      </div>
      <p>Illustrated route from berth A to shelf B through an open aisle. The fleet screenshot above shows the simulator.</p>
    </details>
  );
}

export function RaidBaseArtwork({ caption }: { caption: string }) {
  return (
    <figure className="project-figure raid-figure">
      <div className="raid-poster" aria-hidden="true">
        <span className="raid-line raid-line-group">GROUP</span>
        <span className="raid-line raid-line-squad">SQUAD</span>
      </div>
      <figcaption><p>{caption}</p></figcaption>
    </figure>
  );
}
