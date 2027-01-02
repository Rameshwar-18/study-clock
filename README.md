# Lofi Study Clock

A static Next.js study workspace with TypeScript, Tailwind CSS and Zustand. All artwork, fonts and sound loops are served locally. No accounts, environment variables or database are required.

## Development

Use Node.js 22.18+ or 24 with npm. Run `npm ci` and then `npm run dev`.

- `npm test` runs the timer logic tests using Node's test runner.
- `npm run typecheck` checks TypeScript.
- `npm run build` creates the static export in `out/`.
- To check the export locally, run `python3 -m http.server 3000 --directory out` and open http://localhost:3000.

For Cloudflare Pages, use `npm run build` as the build command and `out` as the output directory. No Workers adapter is needed.

## Using the timers

Choose Pomodoro, Countdown, Stopwatch, Clock or Flip Clock from the top-right mode selector. Running timers continue when switching modes. Each tab saves timing state and lap history in session storage for reloads. Tasks, appearance and timer preferences are kept in local storage on this device.

- **Pomodoro** defaults to 25 minutes of focus, a 5-minute short break and a 15-minute long break after the fourth focus period. Use Next at the end of an interval or enable automatic transitions in settings.
- **Countdown** accepts 1 second through 23 hours, 59 minutes and 59 seconds. Changing a duration resets the corresponding timer.
- **Stopwatch** records lap splits and cumulative time. Select the latest lap to see all splits. Reset clears the laps.
- **Clocks** use local 24-hour time. Flip animations respect the reduced motion preference.

Elapsed time is calculated from timestamps, even when a tab is throttled. Browser or device sleep may delay completion alerts. After a refresh, audio may need a click or keypress to play.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| Space | Start or pause, or activate a focused button |
| R | Reset the current timer |
| N | Skip the current Pomodoro interval |
| L | Record a stopwatch lap |
| F | Toggle fullscreen |

Shortcuts are inactive in dialogs and text fields.
