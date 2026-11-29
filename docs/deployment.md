# Deploy MBD / WORKS

The release artifact is the complete `out/` directory. Next.js prerenders the site and the build writes security and cache rules to `out/_headers`. The export needs a static host and HTTPS. It has no runtime secrets, database, or server process.

## Build and verify

```sh
npm ci
npm audit --audit-level=moderate
npm run lint
npm run build
npm run typecheck
npx playwright install chromium firefox webkit
npm test
```

Set `PLAYWRIGHT_ALL_BROWSERS=1` before running `npm test` to add Firefox and WebKit to the desktop and mobile Chromium projects. The validation workflow does this on pull requests, pushes to `main` or `codex/mbd-works-release`, and manual runs. It attaches the verified export as `mbd-works-static-export` and saves browser traces when tests fail. [GitHub Actions workflow](../.github/workflows/validate.yml)

To inspect the built site, run `npm run preview` and open `http://127.0.0.1:4173/`. The local server applies the export’s generated policy. Use `node scripts/measure-preview.mjs` while the preview is running to collect three cold visits each to the homepage and Playground in emulated mobile Chromium. The script uses 150 ms network latency, 1.6 Mbps download, and 4× CPU slowdown. It reports lab LCP, CLS, and the longest observed scripted interaction. Assess field INP separately after deployment. [Core Web Vitals](https://web.dev/articles/vitals)

The local release build recorded these lab results.

| Route | Median LCP | CLS across all three visits | Longest observed interaction |
| --- | --- | --- | --- |
| Homepage | 1.28 s | 0 | 64 ms |
| Playground | 1.06 s | 0 | 64 ms |

## Publish to GitHub Pages

The repository uses GitHub Actions as the Pages publishing source. The validation workflow builds the export for `https://michael-blake-donaldson.github.io/MichaelDonaldson_Portoflio/` and tests it under the same repository path. When both validation jobs pass on `main`, it deploys that tested Pages artifact and checks the public build revision, all nine routes, the sitemap, the résumé, and a Playground interaction.

`MBD_SITE_URL` supplies the public origin and repository path at build time. Next.js applies the path to framework assets and the application applies it to native links, captures, and metadata. Pass the same variable to the preview server when testing a prefixed build. The workflow sets this variable for the GitHub Pages export. The root-path test and legacy Sites build use the default configuration.

The Pages build downloads the approved PDF from the versioned `portfolio-resume-v1` GitHub release and checks its SHA-256 digest. The download lives at `MichaelDonaldson_TechResume.pdf` under the public portfolio URL. To update it, publish a new versioned release asset and update the URL and digest in the workflow. The PDF’s portfolio links use the GitHub Pages address.

GitHub Pages enforces HTTPS and serves the per-page policy in the HTML document. The generated `_headers` file provides optional rules for hosts that support custom response headers. On the shared `github.io` hostname, the project serves a sitemap under the repository path. A site-wide robots file belongs at the hostname root.

## Other static hosts

Cloudflare Pages is one compatible example. Configure Node 24, build command `npm run build`, and output directory `out`. For a direct upload, use the verified export from CI. Pages applies `_headers` to static responses. For another host, configure equivalent headers and serve nested `index.html` files and the exported `404.html` with the corresponding HTTP status. [Cloudflare Pages header configuration](https://developers.cloudflare.com/pages/configuration/headers/)

Keep HTML and its generated CSP together. The policy includes SHA-256 hashes for inline Next.js bootstrap scripts, denies framing and inline event handlers, and loads assets from the same origin. Hashed assets under `/_next/static/` use immutable caching. Exclude HTML from any post-build minification or script injection so its hashes remain valid. Check a direct load of `/work/orbit/` and an unknown URL, then launch both Playground demos and review the browser console for policy violations.

ChatGPT Sites serves the static export without applying its `_headers` rules. Each HTML document carries a hash-based CSP in a meta element so script, style, and resource restrictions still apply. Framing restrictions and the other custom response headers require a host that applies HTTP header rules.

The earlier ChatGPT Sites version remains available at its original address and retains its own copy of the résumé.

## Roll back

Revert the affected commit on `main` to trigger a fresh Pages build. Keep the release asset referenced by the restored workflow available. The publish job verifies the public revision after deployment.
