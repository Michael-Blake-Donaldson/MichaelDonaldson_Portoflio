import type { Project } from "./projects";

export type Source = { label: string; path: string };
type Evidence = { paragraphs: readonly string[]; sources: readonly Source[] };
type ArchitectureStep = { name: string; description: string };

export type CaseStudyContent = {
  revision: string;
  problem: string;
  lead: {
    contribution: string;
    tradeoff: string;
    implementation: Source | { label: string; revision: string };
    test: Source;
  };
  architecture: {
    steps: readonly ArchitectureStep[];
    sources: readonly Source[];
  };
  engineering: Evidence;
  testing: Evidence;
  limitations: Evidence;
};

export const caseStudies = {
  aris: {
    revision: "c6390b61b9ac27b5fdacc428a8fdf8dbd02be551",
    lead: {
      contribution: "I implemented the simulator’s occupancy costmap and A* route planner, turning a map of the stockroom into paths a simulated robot can follow.",
      tradeoff: "Inflating blocked cells by the robot’s clearance makes the search reject some narrow passages. That costs route options and keeps the planner from treating the robot as a point.",
      implementation: { label: "Costmap and A* implementation", revision: "a96a0aa2c34db8208effbee00467f3948aed49d9" },
      test: { label: "Route optimality and clearance tests", path: "tests/unit/navigation_test.cpp" },
    },
    problem: "An inventory audit needs both a route to the shelf and evidence of what was found there. The ARIS repository publishes this offline C++20 simulator under the name ARGUS. Its Windows operations center lets an operator queue audits, track two simulated robots, and review discrepancies by location.",
    architecture: {
      steps: [
        { name: "Simulated sensors", description: "Seeded odometry, LiDAR, and RFID observations feed the operational system." },
        { name: "Navigation", description: "Navigation uses estimates and an occupancy grid. A shared clock synchronizes both robots." },
        { name: "Audit history", description: "The application records results, review timestamps, and links between repeat audits in SQLite." },
      ],
      sources: [{ label: "Architecture and verification", path: "README.md#architecture-and-verification" }],
    },
    engineering: {
      paragraphs: [
        "The planner builds a costmap from the occupancy grid, accounting for robot clearance and no-go zones. A* uses an octile heuristic for eight-direction travel. Orthogonal and diagonal steps cost 10 and 14 respectively. A diagonal step requires both adjacent orthogonal cells to be traversable, which prevents cutting across blocked corners.",
        "Aisle access adds coordination on top of path planning. Robots can work concurrently on disjoint spans. An overlapping claim waits for the active robot or an earlier pending claim. A stopped robot can retain access until it clears the aisle.",
      ],
      sources: [
        { label: "Costmap and path search", path: "src/navigation/planner.cpp" },
        { label: "Aisle access state", path: "src/navigation/traffic.cpp" },
      ],
    },
    testing: {
      paragraphs: ["Navigation tests compare A* against uniform-cost search and exercise unreachable frontiers and stale scans. Fleet tests exercise overlapping claims, disjoint routes, and a head-on encounter in a narrow lane."],
      sources: [
        { label: "Navigation unit tests", path: "tests/unit/navigation_test.cpp" },
        { label: "Fleet unit tests", path: "tests/unit/fleet_test.cpp" },
      ],
    },
    limitations: {
      paragraphs: ["The simulator uses fictional inventory and uncalibrated, probabilistic RFID observations. Navigation and hold behavior are scoped to the simulated stockroom. The repository also lists clean-machine Windows acceptance and physical display scaling transitions as open checks."],
      sources: [{ label: "Simulation scope and release checks", path: "README.md#architecture-and-verification" }],
    },
  },
  orbit: {
    revision: "d2999dd20175c38e6233982f42026516aba78689",
    lead: {
      contribution: "I implemented finite-duration thrust in the Python propagator and added tests for propellant use and maneuver ordering.",
      tradeoff: "Starting a new integration segment at burn boundaries adds solver restarts. It keeps each segment’s dynamics consistent and makes the order of thrust changes and impulses explicit.",
      implementation: { label: "Finite-thrust implementation", revision: "766168e3ac6ddaaa517f2f748b4211ad2a2a02cc" },
      test: { label: "Finite-burn verification tests", path: "tests/test_finite_burns.py" },
    },
    problem: "A maneuver changes the state of a spacecraft immediately or over a burn interval. ORBIT models those transitions, records the resulting telemetry, and gives users a way to preserve and compare runs.",
    architecture: {
      steps: [
        { name: "Mission plan", description: "The browser workspace edits the initial state, simulation settings, and scheduled maneuvers." },
        { name: "Java controller", description: "In queued mode, a bounded job service manages execution and saved results." },
        { name: "Python engine", description: "The propagator advances the state and emits telemetry for plots, export, and comparison." },
      ],
      sources: [
        { label: "Technical reference", path: "docs/reference.md" },
        { label: "Queued mission controller", path: "controller/src/main/java/orbit/controller/MissionJobs.java" },
      ],
    },
    engineering: {
      paragraphs: [
        "The Python engine advances the state with SciPy’s adaptive DOP853 integrator between maneuver boundaries. It treats an impulse as an instantaneous velocity change, while a finite burn contributes thrust and consumes propellant during integration. Telemetry can record the states immediately before and after an impulse at the same time.",
        "The Java job service uses a bounded queue and file-backed checkpoints. During recovery it checks saved telemetry for completed jobs and records interrupted jobs as failed or cancelled. The browser comparison workflow analyzes two trajectories on a shared time grid.",
      ],
      sources: [
        { label: "Propagation and event handling", path: "src/orbit_sim/propagation.py" },
        { label: "Job recovery and scheduling", path: "controller/src/main/java/orbit/controller/MissionJobs.java" },
        { label: "Trajectory comparison", path: "src/orbit_sim/comparison.py" },
      ],
    },
    testing: {
      paragraphs: ["The physics suite checks circular orbits and a Hohmann transfer against analytic references. Finite-burn tests cover a constant-thrust reference, mixed maneuver ordering, and propellant use when impact interrupts a burn."],
      sources: [
        { label: "Orbital physics tests", path: "tests/test_physics.py" },
        { label: "Finite-burn tests", path: "tests/test_finite_burns.py" },
      ],
    },
    limitations: {
      paragraphs: ["The drag model uses a co-rotating atmosphere and a local exponential density profile. The ground-access geometry uses fixed Earth rotation. The technical reference identifies Earth-orientation data as necessary for precision tracking and points out the additional models required for radio coverage."],
      sources: [{ label: "Model assumptions and scope", path: "docs/reference.md" }],
    },
  },
  raidbase: {
    revision: "b4ff100489cc31f48b0c4b3a7faab34796032c95",
    lead: {
      contribution: "I built the looking-for-group application and squad workflows. The application handler checks that the listing is open and that the player hasn’t already applied.",
      tradeoff: "A database uniqueness constraint keeps one application per player and post. A repeat submission returns a conflict instead of creating another application with its own status.",
      implementation: { label: "Application handler", path: "src/app/api/lfg/posts/[postId]/applications/route.ts" },
      test: { label: "Browser smoke tests", path: "tests/e2e/smoke.spec.ts" },
    },
    problem: "Players need a way to find teammates for an upcoming session and keep a persistent squad roster. RaidBase represents those as two workflows with different states and participation rules.",
    architecture: {
      steps: [
        { name: "Next.js pages", description: "React pages expose looking-for-group listings, squads, and account entry points." },
        { name: "Route handlers", description: "Application and join routes check the session and validate the request before writing." },
        { name: "Prisma and PostgreSQL", description: "The schema persists posts, applications, squads, and memberships as related records." },
      ],
      sources: [
        { label: "Application architecture", path: "README.md#architecture--design-decisions" },
        { label: "Relational schema", path: "prisma/schema.prisma" },
      ],
    },
    engineering: {
      paragraphs: [
        "An LFG application is scoped to a user and a post. The handler checks that the listing is open, rejects self-applications, and looks up an existing application before creating a pending record. The Prisma schema defines a composite uniqueness constraint for that pair.",
        "Squad membership is scoped to a user and a squad. The join flow checks the squad’s privacy setting, requires an invite code for nonpublic squads, and can reactivate an existing membership.",
      ],
      sources: [
        { label: "LFG application workflow", path: "src/app/api/lfg/posts/[postId]/applications/route.ts" },
        { label: "Squad membership workflow", path: "src/app/api/squads/[squadId]/members/route.ts" },
        { label: "Prisma constraints", path: "prisma/schema.prisma" },
      ],
    },
    testing: {
      paragraphs: ["The checked-in Playwright smoke tests cover visible LFG filters and listings, the squads page, profile badges, and authentication entry forms.", "For the portfolio capture, a seeded account submitted a join request through the LFG board. The application endpoint returned HTTP 201 and the listing changed to Application pending."],
      sources: [{ label: "Playwright smoke tests", path: "tests/e2e/smoke.spec.ts" }],
    },
    limitations: {
      paragraphs: ["The README describes the project as alpha and lists a complete OpenAPI specification as outstanding. The documented browser guide check clears cookies to avoid persisted state from earlier visits. The local capture shows the workflow through submission and the resulting pending state."],
      sources: [{ label: "Known issues and open work", path: "README.md#known-issues--workarounds" }],
    },
  },
  drastic: {
    revision: "03c7bf5139d3bb49bef714540686e6735fd8df42",
    lead: {
      contribution: "I built the desktop scenario planner and wired background planning runs into the interface so it can report progress and cancellation.",
      tradeoff: "Checking for cancellation between stages keeps the planner simple, but a running stage can finish before the planner stops.",
      implementation: { label: "Planning engine", path: "engine/planner.py" },
      test: { label: "Report verification", path: "tests/test_comparison_report.py" },
    },
    problem: "Humanitarian planning involves comparing alternatives under incomplete information. DRASTIC gives planners a desktop workspace to enter operational assumptions, compare a baseline with variants, and review the coverage and cost trade-offs.",
    architecture: {
      steps: [
        { name: "Scenario editor", description: "The PySide6 interface captures hazard, population, infrastructure, and resource inputs." },
        { name: "Planning engine", description: "Python modules estimate needs, staffing, transport, and costs, then summarize coverage and risk." },
        { name: "Review and persistence", description: "SQLite stores scenarios and audit events. The desktop interface compares variant outputs and exports reports." },
      ],
      sources: [
        { label: "Desktop workflow and architecture", path: "README.md" },
        { label: "Scenario persistence", path: "persistence/repositories.py" },
      ],
    },
    engineering: {
      paragraphs: [
        "The planner reports the minimum of water, food, staffing, and transport coverage as critical coverage. It also reports the mean of those four values as overall coverage. Showing both makes a shortfall visible even when the other categories are well covered.",
        "The planning engine checks for cancellation between stages and reports progress through callbacks. A separate timeline projection models changes such as resource depletion and transport breakdown over the scenario’s days.",
      ],
      sources: [
        { label: "Planning stages and coverage calculation", path: "engine/planner.py" },
        { label: "Timeline projection", path: "engine/simulation.py" },
      ],
    },
    testing: {
      paragraphs: ["Timeline tests check resource depletion, staff fatigue, transport breakdown, and last-day risk flags. Report tests check filtered deltas and inclusion of the selected map context and timeline day."],
      sources: [
        { label: "Simulation projection tests", path: "tests/test_simulation_projection.py" },
        { label: "Comparison report tests", path: "tests/test_comparison_report.py" },
      ],
    },
    limitations: {
      paragraphs: ["Coverage and risk estimates depend on the scenario inputs and the planner’s assumption registry. The repository lists offline map tiles, more UI-worker testing, and additional packaging smoke checks as future work."],
      sources: [
        { label: "Assumption registry", path: "engine/planner.py" },
        { label: "Future improvements", path: "README.md#future-improvements" },
      ],
    },
  },
} satisfies Record<Project["slug"], CaseStudyContent>;
