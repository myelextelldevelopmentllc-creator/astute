# Astute development foundation

## Local setup
Use the existing pnpm workspace in Map-Gl-React. From that directory, install the locked dependencies with pnpm and run `PORT=5173 BASE_PATH=/ pnpm --filter @workspace/astute dev`. For the build, run `PORT=5173 BASE_PATH=/ pnpm --filter @workspace/astute build` (output: artifacts/astute/dist/public).

The existing project contains macOS-specific native dependency declarations and workspace overrides that may need attention on Linux CI. Verify dependency installation before changing the lockfile.

## Design direction
Oxblood #512D38, celadon #A8BCB7, porcelain #F4F0E8, taupe #C2B0A1 and graphite #30302F. The existing cinematic dark layout is retained, with warmer dark surfaces. Boska is used for display typography; Satoshi for controls and body text. Fontshare delivery is used with system fallbacks. Financial tables use tabular numerals.

## Research integrity
Portfolio fixtures (src/lib/portfolioData.ts) and Insights indicators must be treated as unverified until each has source attribution and dates. The Strategy simulator applies heuristic coefficients rather than solving for IRR from dated cash flows. Replace it with a tested cash-flow engine before using outputs for analysis. Keep modeled scenarios distinct from sourced observations.

## Release safety
Keep development separate from the production branch. The noindex meta tag is not access control. Cloudflare Pages and any preview deployments need verified access protection before storing private content. Map style and image URLs are external dependencies; audit usage terms and fallback behavior before relying on them. No paid service or AI API is required by this change.
