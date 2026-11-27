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

## Publish the static artifact

Cloudflare Pages is one compatible example. Configure Node 24, build command `npm run build`, and output directory `out`. For a direct upload, use the verified export from CI. Pages applies `_headers` to static responses. For another host, configure equivalent headers and serve nested `index.html` files and the exported `404.html` with the corresponding HTTP status. [Cloudflare Pages header configuration](https://developers.cloudflare.com/pages/configuration/headers/)

Keep HTML and its generated CSP together. The policy includes SHA-256 hashes for inline Next.js bootstrap scripts, denies framing and inline event handlers, and loads assets from the same origin. Hashed assets under `/_next/static/` use immutable caching. Exclude HTML from any post-build minification or script injection so its hashes remain valid. Check a direct load of `/work/orbit/` and an unknown URL, then launch both Playground demos and review the browser console for policy violations.

ChatGPT Sites serves the static export without applying its `_headers` rules. Each HTML document carries a hash-based CSP in a meta element so script, style, and resource restrictions still apply. Framing restrictions and the other custom response headers require a host that applies HTTP header rules.

The production Site retains the previously published résumé at `/MichaelDonaldson_TechResume.pdf` in its hosting source. The GitHub source links to that public URL. When moving to another domain, carry over the approved PDF and update the URL in `src/content/profile.ts`.

## Roll back

Redeploy the last verified export as a whole, including its `_headers` and `_next/` files. Check the homepage, a directly loaded case study, and both demos on the public URL after rollback. Keep an approved release artifact available beyond the CI retention period if it is the rollback target.
