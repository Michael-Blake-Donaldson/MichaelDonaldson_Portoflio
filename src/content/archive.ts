type ArchiveProject = {
  title: string;
  summary: string;
  repository: `https://github.com/${string}`;
  revision: string;
};

export const archive = [
  {
    title: "TradeU",
    summary: "A student skill-exchange platform organized around service listings and collaboration.",
    repository: "https://github.com/Michael-Blake-Donaldson/TradeU",
    revision: "cf3edd53d23d4854c16784a765aa894392b810ec",
  },
  {
    title: "Flint & Fern",
    summary: "An outdoor learning project with field guides and species identification tools. The repository currently uses the name Bakbone.",
    repository: "https://github.com/Michael-Blake-Donaldson/Flint-Fern",
    revision: "6cc9b006ddae06c632d3f550172bb6282b408ec0",
  },
  {
    title: "ASTRA",
    summary: "An educational JavaFX desktop project for configuring vehicles and exploring simplified aerospace dynamics.",
    repository: "https://github.com/Michael-Blake-Donaldson/ASTRA",
    revision: "626bf02b41500107c0ad798efaea6c5dee094f6e",
  },
  {
    title: "Ecosystem Simulator",
    summary: "A JavaFX simulation where virtual organisms search for food and return to a safe zone before their energy runs out.",
    repository: "https://github.com/Michael-Blake-Donaldson/Ecosystem-Simulator",
    revision: "bb00df2caaee917728bf86ed37680f00b7c5e7d8",
  },
] as const satisfies readonly ArchiveProject[];
