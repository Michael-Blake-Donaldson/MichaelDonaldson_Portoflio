type WebpPath = `/work/${string}.webp`;

export type ProjectCapture = {
  path: WebpPath;
  variants: readonly { path: WebpPath; width: number }[];
  width: number;
  height: number;
  alt: string;
  caption: string;
  source: `https://github.com/${string}`;
  sourceLabel?: string;
};

export type Project = {
  slug: "aris" | "orbit" | "raidbase" | "drastic";
  title: string;
  subtitle: string;
  summary: string;
  highlight: string;
  playgroundDemo: string;
  stack: readonly string[];
  repository: `https://github.com/${string}`;
  media: ProjectCapture;
  additionalCaptures?: readonly ProjectCapture[];
};

export const selectedProjects = [
  {
    slug: "aris",
    title: "ARIS",
    subtitle: "Autonomous Retail Inventory System",
    summary: "Two simulated robots navigate a stockroom and audit inventory with RFID. The upstream simulator is now called ARGUS.",
    highlight: "A* route planning",
    playgroundDemo: "aris",
    stack: ["C++20", "Robotics", "Simulated RFID"],
    repository: "https://github.com/Michael-Blake-Donaldson/ARIS---Autonomous-Retail-Inventory-System",
    media: {
      path: "/work/aris-1280.webp",
      variants: [{ path: "/work/aris-640.webp", width: 640 }],
      width: 1280,
      height: 720,
      alt: "ARGUS Fleet view showing four labeled stockroom aisles, two robot markers, and aisle audit progress.",
      caption: "ARGUS Fleet view with the simulated stockroom and audit status.",
      source: "https://github.com/Michael-Blake-Donaldson/ARIS---Autonomous-Retail-Inventory-System/blob/c6390b61b9ac27b5fdacc428a8fdf8dbd02be551/docs/images/fleet.png",
    },
  },
  {
    slug: "orbit",
    title: "ORBIT",
    subtitle: "Aerospace Mission Simulation Engine",
    summary: "Plan Earth-orbit missions, schedule maneuvers, inspect telemetry, and compare saved trajectories.",
    highlight: "Finite-thrust simulation",
    playgroundDemo: "orbit",
    stack: ["Python", "Java", "Orbital mechanics"],
    repository: "https://github.com/Michael-Blake-Donaldson/ORBIT",
    media: {
      path: "/work/orbit-1265.webp",
      variants: [{ path: "/work/orbit-640.webp", width: 640 }],
      width: 1265,
      height: 712,
      alt: "ORBIT Hohmann transfer example with mission inputs on the left and flight telemetry and an Earth-centered trajectory on the right.",
      caption: "The Hohmann transfer example in the ORBIT browser workspace.",
      source: "https://github.com/Michael-Blake-Donaldson/ORBIT/blob/d2999dd20175c38e6233982f42026516aba78689/docs/images/workspace-overview.jpg",
    },
  },
  {
    slug: "raidbase",
    title: "RaidBase",
    subtitle: "Gaming community and squad management",
    summary: "Organize looking-for-group posts and coordinate squads in a community platform for players.",
    highlight: "Squad and application workflows",
    playgroundDemo: "squad",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma"],
    repository: "https://github.com/Michael-Blake-Donaldson/RaidBase",
    media: {
      path: "/work/raidbase-lfg-1440.webp",
      variants: [
        { path: "/work/raidbase-lfg-720.webp", width: 720 },
        { path: "/work/raidbase-lfg-1080.webp", width: 1080 },
      ],
      width: 1440,
      height: 900,
      alt: "RaidBase looking-for-group board with two listings showing roles, ranks, schedules, and Apply to join buttons.",
      caption: "RaidBase’s looking-for-group board, captured locally with seeded demo data.",
      source: "https://github.com/Michael-Blake-Donaldson/RaidBase/blob/820f35b046bf23708cb51c0f5612563d3fab9e74/src/app/lfg/page.tsx",
      sourceLabel: "LFG board at the capture revision",
    },
    additionalCaptures: [{
      path: "/work/raidbase-application-866.webp",
      variants: [{ path: "/work/raidbase-application-640.webp", width: 640 }],
      width: 866,
      height: 219,
      alt: "A Valorant listing with an Application pending status and Withdraw control after the user applies.",
      caption: "The listing switches to Application pending after a seeded player submits a join request.",
      source: "https://github.com/Michael-Blake-Donaldson/RaidBase/blob/820f35b046bf23708cb51c0f5612563d3fab9e74/src/components/raidbase/lfg-card-container.tsx",
      sourceLabel: "Application card at the capture revision",
    }],
  },
  {
    slug: "drastic",
    title: "DRASTIC",
    subtitle: "Humanitarian scenario planning",
    summary: "Model humanitarian response needs and compare scenario variants in a desktop planning tool.",
    highlight: "Scenario modeling and comparison",
    playgroundDemo: "relief",
    stack: ["Python", "PySide6", "SQLite"],
    repository: "https://github.com/Michael-Blake-Donaldson/Drastic",
    media: {
      path: "/work/drastic-1919.webp",
      variants: [
        { path: "/work/drastic-640.webp", width: 640 },
        { path: "/work/drastic-960.webp", width: 960 },
      ],
      width: 1919,
      height: 1023,
      alt: "DRASTIC Planner comparison workspace showing scenario selections, metric deltas, and a branch lineage tree.",
      caption: "DRASTIC’s desktop view for comparing scenarios and tracing their lineage.",
      source: "https://github.com/Michael-Blake-Donaldson/Drastic/blob/03c7bf5139d3bb49bef714540686e6735fd8df42/assets/screenshots/comparisonSH.png",
    },
  },
] as const satisfies readonly Project[];
