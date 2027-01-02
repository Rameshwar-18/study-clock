# Lofi Study Clock

A static study workspace built with Next.js App Router, TypeScript, Tailwind CSS and Zustand. The illustrations, fonts and sound loops are served locally. No accounts, environment variables or database are required.

## Development

Use Node.js 22 or 24 with npm. Run `npm ci` and then `npm run dev`.

- `npm run typecheck` checks TypeScript.
- `npm run build` creates the static export in `out/`.
- To check the export locally, run `python3 -m http.server 3000 --directory out` and open http://localhost:3000.

For Cloudflare Pages, use `npm run build` as the build command and `out` as the output directory. No Workers adapter is needed.

## Phase 1 behavior

Use the top-right mode selector for Pomodoro, countdown, stopwatch and clock. In Pomodoro mode, Next or Skip advances to the next interval. Start each interval manually. The fourth focus interval leads to a long break.

Tasks, selected scene, accent, dimming, music volume and duration settings live in browser local storage. Clearing site data removes them. Running timers reset on reload or mode change. The scenes are still illustrations. Sound playback requires a user action.
