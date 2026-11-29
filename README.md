# MBD / WORKS

**GOOD SOFTWARE. LOUD IDEAS.**

Michael Blake Donaldson’s software engineering portfolio. The Phase 1 checkout inspection found one empty tracked file, `initial`, at `158948e`. The site now includes the homepage, four project showcases and case studies, About, Archive, Contact, and five interactive Playground studies.

## Local development

Use Node 24 and npm. Run `npm ci` followed by `npm run dev` for a local development server. `npm run build` writes the static export to `out/`. Run `npm run preview` to serve a built export locally on port 4173.

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm test
```

The Node test runner checks the deterministic Playground models. Playwright serves the export automatically and checks desktop Chromium and a 320px mobile Chromium viewport. It covers keyboard navigation, accessibility via axe, reduced motion, responsive project capture loading, source links, and core content with JavaScript disabled.

The release workflow also checks Firefox and WebKit, validates the enforcing security headers, audits dependencies, and archives the verified static export. The [deployment guide](docs/deployment.md) covers the hosting configuration, local performance measurements, and rollback.

## Experience and design system

**Amplified Playground** uses the composition of an indie-rock poster and the reading rhythm of a technical publication. Open with an oversized two-line headline on Electric Lemon, layered against cropped typographic forms. Place Michael’s full name, engineering focus, Selected Work, GitHub, and the résumé entry point in the first screen’s reading order. Follow with four full-width project features, a Playground invitation, and contact. Keep About and Archive individually addressable.

| Token | Value | Role |
| --- | --- | --- |
| Electric Lemon | `#F5E952` | Hero and ARIS panels, with Ink text |
| Hot Coral | `#EF5360` | RaidBase panels and highlights, with Ink text |
| Cobalt | `#3453D7` | ORBIT panels and links on Paper |
| Ink | `#171717` | Primary text, borders, and select dark panels |
| Paper | `#F5F0E6` | Reading surfaces and DRASTIC panels, and text on Cobalt |

Define primitive colors and spacing in CSS custom properties and expose semantic roles through Tailwind. Checked text pairings are Ink/Paper at 15.78:1, Ink/Lemon at 14.22:1, Ink/Coral at 5.19:1, and Paper/Cobalt at 5.50:1. Use those pairings for body text and interactive labels. Test the final palette in hover, focus, and selected states, including a two-tone focus ring over artwork.

- **Type.** Archivo Black for poster headlines, Inter for navigation and reading, and a system monospace stack for telemetry and repository paths. Self-host licensed font subsets and use fluid display sizes with explicit wrapping, 16px or larger body text, and a reading measure of about 68 characters.
- **Layout.** Use a 12-column desktop grid, six columns at tablet sizes, and four on phones. Full-bleed artwork can break the grid while copy stays in the text measure. Keep the mobile document order and keyboard order aligned. Use geometric forms, type, and project diagrams to build original editorial compositions.
- **Motion.** Keep the readable headline in the DOM from first paint. Animate decorative layers with CSS transforms and opacity. Gate scroll effects behind visibility and motion preference checks, schedule a frame only in response to scrolling, and stop when the section leaves view. Use horizontal shifts only within a bounded artwork frame and treat route transitions as optional enhancements. Preserve ordinary vertical scrolling, focus, and direct links. Reduced-motion and JS-disabled views retain the complete reading order, artwork stills, and routes.

| Feature | Composition |
| --- | --- |
| ARIS | Ink aisle grids on Lemon, with a route overlay beside the Fleet screenshot. A focusable control can reveal the route annotation. |
| ORBIT | Paper trajectory arcs across a Cobalt field, with a wide workspace capture and a text legend. |
| RaidBase | Coral and Ink gig-poster typography alongside an actual capture of the looking-for-group board. |
| DRASTIC | Paper field-report layout with map contours and a side-by-side scenario comparison. Pair with the repository’s actual desktop capture. |

## Application architecture

Use Next.js App Router, React, strict TypeScript, and Tailwind CSS. Pin a supported Node version and dependencies with npm’s lockfile. Prefer static export and generate the case-study routes at build time. React Server Components render editorial pages at build time. Small Client Components handle motion, artwork controls, and the Playground studies. Use local static files and typed TypeScript content. The portfolio needs no API, database, analytics script, or environment variables for its core features. [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports) · [Client component lazy loading](https://nextjs.org/docs/app/guides/lazy-loading)

| Route | Purpose |
| --- | --- |
| `/` | Hero, four selected works, Playground invitation, and contact |
| `/work/[slug]/` | Four technical case studies from typed metadata and structured sections |
| `/playground/` | ARIS route planner and ORBIT trajectory demo |
| `/about/` | Software, music, art, and design, with professional details supplied by Michael |
| `/archive/` | Curated list of additional verified public work |
| `/contact/` | Public GitHub profile and repository-specific contact guidance |

The root layout owns metadata, landmarks, skip link, navigation, and footer. The site includes a dedicated 404, a direct link to the production résumé PDF, and the previously published contact address. GitHub and the résumé are visible on mobile without opening a menu.

| Location | Responsibilities |
| --- | --- |
| `src/app/` | Routes, layouts, metadata, and Tailwind theme entry point |
| `src/components/site/` | Navigation, Hero, About, Contact, Footer, and link primitives |
| `src/components/work/` | ProjectShowcase, ProjectArtwork, CaseStudy, MediaFigure, and TechnicalDiagram |
| `src/content/` | Author profile, project registry, case-study sections, and source references |
| `src/features/playground/` | Route planner and orbit demo controls, test fixtures, and pure algorithms |
| `src/lib/motion/` | Visibility and reduced-motion handling for optional enhancements |
| `public/`, `tests/`, `.github/workflows/` | Local media, test suites, and CI |

Use a typed registry with stable slugs, project name, repository URL, summary, technologies, theme, and a discriminated featured/archive entry. Featured entries require case-study content and source references. Each reference stores the pinned commit and file path. Media records distinguish screenshots, demonstrations, original illustrations, and missing media. Captures carry their source, dimensions, alt text, and caption. Case studies cover the problem, architecture, one or two engineering decisions, algorithms or data flow, test coverage evidenced by source, and known limitations. Render architecture diagrams with semantic HTML and CSS, with a linear textual description for small screens and assistive technology.

### Playground

- **ARIS route planner.** The six-by-six stockroom uses A* with four-direction moves, unit costs, Manhattan distance, and row-major cell order to break equal scores. The result gives the route and move count. Users can edit obstacles with keyboard or pointer, select endpoints, and step or reset. The upstream navigation source defines eight neighbor offsets. [Navigation source](https://github.com/Michael-Blake-Donaldson/ARIS---Autonomous-Retail-Inventory-System/blob/c6390b61b9ac27b5fdacc428a8fdf8dbd02be551/src/navigation/planner.cpp)
- **ORBIT trajectory.** The demo validates 6,500–60,000 km Earth-centered radii and solves Kepler’s equation at the selected one of 121 equally spaced time samples, including both ends of the period. The plot places Earth at a focus and uses uniform scale. The display includes period, eccentricity, elapsed time, and radius. The upstream engine also models adaptive propagation and maneuver events. [Kepler position equations](https://ssd.jpl.nasa.gov/planets/approx_pos.html) · [Upstream Earth constants](https://github.com/Michael-Blake-Donaldson/ORBIT/blob/d2999dd20175c38e6233982f42026516aba78689/src/orbit_sim/mission.py) · [Propagation source](https://github.com/Michael-Blake-Donaldson/ORBIT/blob/d2999dd20175c38e6233982f42026516aba78689/src/orbit_sim/propagation.py)

Both experiences validate bounded inputs and load independently on launch. Static worked examples remain available with scripts disabled. The models update on explicit input and manual stepping, with no animation loop or background computation.

## Source review

Phase 1 reviewed the four pinned READMEs and repository trees, plus selected implementation or test files. Phase 3 used the ARGUS Fleet, ORBIT workspace, and DRASTIC comparison captures. The post-launch RaidBase update added two captures of a locally run build with seeded demo data. `public/work/` contains responsive WebP variants. The figures identify their source or capture revision.

| Project | Evidence for the case study | Media |
| --- | --- | --- |
| ARIS | The current source calls the C++20 Windows stockroom simulator **ARGUS**. The README documents two simulated robots, aisle yielding, and RFID audit workflows. The navigation planner and navigation tests are present. Keep **ARIS** as the portfolio title from the brief and call out the upstream name alongside it. [Pinned README](https://github.com/Michael-Blake-Donaldson/ARIS---Autonomous-Retail-Inventory-System/blob/c6390b61b9ac27b5fdacc428a8fdf8dbd02be551/README.md) | `docs/images/fleet.png`, `location-audit.png`, and `robot-maintenance.png` |
| ORBIT | Earth-orbit simulation with a Python engine, Java job controller, and a browser workspace for planning, telemetry, and comparison. The propagation source imports SciPy DOP853. The tree includes physics, finite-burn, and browser tests. [Pinned README](https://github.com/Michael-Blake-Donaldson/ORBIT/blob/d2999dd20175c38e6233982f42026516aba78689/README.md) | Workspace, flight results, mission planning, and comparison captures in `docs/images/` |
| RaidBase | Next.js gaming community app with LFG and squad workflows. The Prisma schema declares PostgreSQL, and the tree includes a Playwright smoke spec. [Pinned README](https://github.com/Michael-Blake-Donaldson/RaidBase/blob/b4ff100489cc31f48b0c4b3a7faab34796032c95/README.md) · [Prisma schema](https://github.com/Michael-Blake-Donaldson/RaidBase/blob/b4ff100489cc31f48b0c4b3a7faab34796032c95/prisma/schema.prisma) | Two genuine captures show the LFG board and the pending application state. The release-foundation revision was run with an isolated PostgreSQL database initialized from its Prisma schema and seeded with demo data. [Capture revision](https://github.com/Michael-Blake-Donaldson/RaidBase/tree/820f35b046bf23708cb51c0f5612563d3fab9e74) |
| DRASTIC | Python/PySide6 desktop planner with SQLite and baseline-versus-variant comparison. The tree includes timeline projection and report tests. Ground discussion of trade-offs in the scenario engine and its test fixtures. [Pinned README](https://github.com/Michael-Blake-Donaldson/Drastic/blob/03c7bf5139d3bb49bef714540686e6735fd8df42/README.md) | Scenario editor, map, and comparison captures in `assets/screenshots/` |

The archive includes TradeU, Flint & Fern (called Bakbone in its README), ASTRA, and Ecosystem Simulator. Each archive entry links to the pinned README used for its summary. The case studies use the project tests as evidence of coverage. Portfolio validation exercises the static pages and does not execute the upstream project test suites. [TradeU](https://github.com/Michael-Blake-Donaldson/TradeU) · [Flint & Fern](https://github.com/Michael-Blake-Donaldson/Flint-Fern) · [ASTRA](https://github.com/Michael-Blake-Donaldson/ASTRA) · [Ecosystem Simulator](https://github.com/Michael-Blake-Donaldson/Ecosystem-Simulator)

## Roadmap and validation

From Phase 2 onward, each increment ends with lint, strict type checking, applicable unit and Playwright tests, and a production build. Inspect the built site on mobile and desktop with keyboard navigation and both motion preferences. Report results and open risks before continuing.

| Phase | Deliverables | Additional acceptance checks |
| --- | --- | --- |
| 1. Architecture | Checkout inspection, source and media inventory, design tokens, component boundaries, and roadmap | Check pinned repository paths and calculate contrast. Build, browser responsiveness, and runtime accessibility testing begin with the app scaffold. |
| 2. Homepage | Next.js scaffold, typography and tokens, headline and layered hero, responsive nav, initial work links, and GitHub/résumé access | Playwright covers first-screen identity, mobile navigation, link targets, skip link, reduced motion, and horizontal overflow at 320px and desktop widths. |
| 3. Project showcases | Four distinct compositions with original artwork, verified captures where available, and optional artwork interactions | Verify image provenance, caption and alt text, responsive cropping, fixed dimensions, keyboard interaction, and visual order. |
| 4. Case studies and supporting pages | Four sourced case studies, architecture diagrams, About, Archive, and Contact | Verify generated routes, source links, metadata, heading hierarchy, diagram equivalents, 404, and pages with missing media. |
| 5. Playground | Two lazy-loaded demos with deterministic algorithms and accessible controls | Unit-test route ties, blocked paths, invalid input, and start-equals-goal. Test circular and elliptical trajectories, endpoint bounds, and invalid inputs. Use Playwright to exercise launching, keyboard operation, stepping, reset, and results. |
| 6. Release checks | Motion and media polish, CI, and deployment documentation | Audit dependencies, test final HTTP headers, run automated and manual accessibility checks, and measure production-build performance. Document build, preview, hosting configuration, and rollback. |

### Release constraints

- Use optimized local media with intrinsic dimensions, responsive sizes, and lazy loading below the fold. Static export needs pre-generated image variants or a compatible custom loader. Keep demo code out of the homepage payload. Verify with production network traces and target LCP ≤2.5 s, CLS ≤0.1, and INP ≤200 ms where representative interaction measurements are available. Treat lab results separately from field data.
- The static build generates `out/_headers` with `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and a CSP that restricts framing and hashes inlined Next.js bootstrap code. Tests enforce the policy while navigating and running both demos. External links use ordinary same-tab navigation. [Next.js CSP guidance](https://nextjs.org/docs/app/guides/content-security-policy)
- The validation workflow uses a locked install, dependency audit, ESLint, TypeScript, unit tests, production build, and Playwright against the export in desktop and mobile Chromium, Firefox, and WebKit. Automated accessibility scans and keyboard tests cover the primary routes and demo interactions.

About uses the verified project background and supplied creative interests. Contact preserves the email address already published on the existing site. The résumé link points to the existing public PDF on the production domain, where the deployment retains it at its original path.

## Post-launch roadmap

Complete these phases in order. Verify and review each phase before starting the next one.

| Step | Phase | Acceptance checks |
| --- | --- | --- |
| 1 | **Feature ARIS and ORBIT contributions. Complete.** Add direct homepage links and open both case studies with Michael’s contribution, a trade-off, and links to the implementation and tests. | Both paths are live and verified at mobile width. The implementation links point to commits authored by Michael. |
| 2 | **Show RaidBase running. Complete.** Keep the coral poster alongside a genuine LFG board capture and show the pending application state in the case study. | Captured the seeded flow on a pinned public revision. The join request returned HTTP 201. Both captures have descriptive alt text, captions, and revision links. |
| 3 | **Expand the Playground with playable engineering challenges. Complete.** Squad drafting, relief logistics, and music sequencing join the existing route and orbit demos for five studies. | Each challenge states the skill, explains its rules, shows a result breakdown, and links to the model. The launchers load each challenge on demand. Unit tests verify the game rules, and Playwright covers keyboard input, touch-sized layouts, reduced motion, resets, and the muted music flow. |
| 4 | **Make About personal. Complete.** Introduce Michael in his own voice through making music, visual design, New Jersey Devils hockey, Houston Texans football, and his interest in software engineering. | Michael approved the first-person copy. Carry the verified software experience into the final résumé phase and keep the personal interests on About. |
| 5 | **Polish how the site travels.** Design a poster-style social preview image. Add canonical URLs, social metadata, a favicon, robots directives, and a sitemap. Audit links across the entire site, then merge the passing release branch into `main`. | Verify live metadata and asset URLs, check how the share card renders, and confirm that links, fragments, redirects, and downloads reach their intended destinations. Verify CI and the merged default branch after the merge. |
| 6 | **Publish the approved résumé and review the portfolio.** The résumé leads with software engineering experience and links to four case studies. The homepage adds a project index and an A* route comparison generated from the same model as the Playground. | Validate selectable PDF text, reading order, and links. Verify the PDF downloads from Home, About, and Contact. Check navigation at intermediate widths, keyboard and reduced-motion controls, and the route comparison with JavaScript disabled. |

Page metadata and the sitemap share the production origin defined in `src/content/profile.ts`. The social preview uses a 1200 × 630 PNG with the homepage typography and poster colors. The favicon uses the same visual identity at browser-tab size. If the public domain changes, update the production origin and verify the exported canonical URLs, sitemap, and absolute social image URL against the new domain.

The Sites deployment keeps the approved résumé at its existing production URL. Static hosts that apply the generated `_headers` file also send the HTTP security headers. Sites serves the per-page CSP from the HTML document. Host support for HTTP response headers is required to enforce framing and Permissions-Policy directives.

Internal anchors use ordinary document navigation. Sites serves the exported HTML for each page, while the Playground still loads its interactive modules on demand. This avoids the React Server Component segment-prefetch requests observed returning 404 on the static host.

The responsive checks cover narrow phones, landscape, tablet, and wide desktop layouts, plus enlarged text and user-defined text spacing. The ARIS grid has a single tab stop and supports directional keyboard movement. The homepage route comparison announces changes when scripts are available and remains operable without them. Forced-colors styles distinguish route and orbit markers using the system palette.

Playground launchers announce loading progress. When a visitor moves to another control during a download, it keeps focus and the launcher announces when the demo is ready.

Desktop and mobile Chromium scan all public pages and the expanded Playground with Axe, including its WCAG 2.2 AA rules. The stockroom grid keeps cell coordinates visible alongside state markers so the spoken control name matches the displayed coordinate.

### Playground challenges

- **Squad drafting** demonstrates constraint-based matching and ranking. Assemble a team from seeded profiles, then inspect role coverage, schedule conflicts, and the compatibility score.
- **Relief logistics** demonstrates scheduling and discrete-event simulation. Assign vehicles and supplies against deadlines, then compare delivery timelines and identify bottlenecks.
- **Music sequencing** demonstrates event scheduling and quantization. Build a timed pattern and inspect which events were moved to the grid and by how much. The timing view supports the full challenge with audio muted.
