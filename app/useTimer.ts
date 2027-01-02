import { useEffect, useRef, useState } from "react";
import { enableChime, ring } from "./chime";
import { lengthsMs, useSession, useStudy } from "./store";
import { advance, elapsed, idle, settle, toggle, type Phase } from "./timing";

export function useTimer() {
  const session = useSession();
  const { mode, Pomodoro, Countdown, Stopwatch } = session;
  const [now, setNow] = useState(0);
  const [notice, setNotice] = useState("");
  const clearNotice = useRef<number | undefined>(undefined);
  const timing = Pomodoro.started !== null || Countdown.started !== null;
  const watching = mode === "Stopwatch" && Stopwatch.started !== null;
  const clock = mode === "Clock" || mode === "Flip Clock";

  // Tick the view, but only write session storage on an action or boundary.
  // Read fresh snapshots so two callbacks can't ring the same alarm twice.
  function tick() {
    const time = Date.now();
    const state = useSession.getState();
    const preferences = useStudy.getState();
    const { next, completed } = settle(state, lengthsMs(preferences), preferences.autoStart, time);
    if (completed.length) {
      useSession.setState(next);
      if (preferences.chime) ring();
      setNotice(completed.join(" and ") + " complete");
      window.clearTimeout(clearNotice.current);
      clearNotice.current = window.setTimeout(() => setNotice(""), 5000);
    }
    setNow(time);
    return time;
  }

  useEffect(() => {
    tick();
    if (!timing && !watching && !clock) return;
    const id = window.setInterval(tick, watching ? 30 : timing ? 200 : 500);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("pageshow", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("pageshow", tick);
    };
  }, [timing, watching, clock, mode]);

  useEffect(() => {
    function unlock() {
      const state = useSession.getState();
      if (useStudy.getState().chime && (state.Pomodoro.started !== null || state.Countdown.started !== null)) {
        enableChime();
      }
    }
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.clearTimeout(clearNotice.current);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  function action(command: "toggle" | "reset" | "skip" | "lap" | Phase) {
    const time = tick();
    const current = useSession.getState();
    const { mode, phase, laps } = current;
    if (mode === "Clock" || mode === "Flip Clock") return;
    const preferences = useStudy.getState();
    const duration = mode === "Stopwatch" ? Infinity : lengthsMs(preferences)[mode === "Pomodoro" ? phase : mode];
    const span = current[mode];
    setNotice("");
    switch (command) {
      case "toggle":
        if (mode === "Pomodoro" && span.elapsed >= duration) {
          useSession.setState(advance(current));
          return;
        }
        if (preferences.chime && mode !== "Stopwatch") enableChime();
        useSession.setState({ [mode]: toggle(span, time, duration) });
        break;
      case "reset":
        useSession.setState(mode === "Stopwatch" ? { Stopwatch: idle, laps: [] } : { [mode]: idle });
        break;
      case "skip":
        if (mode === "Pomodoro") useSession.setState(advance(current));
        break;
      case "lap": {
        if (mode !== "Stopwatch" || span.started === null) return;
        const total = elapsed(span, time);
        if (total > (laps.at(-1) ?? 0)) useSession.setState({ laps: [...laps, total] });
        break;
      }
      default:
        if (phase !== command) useSession.setState({ phase: command, Pomodoro: idle });
    }
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || event.repeat ||
          document.querySelector("dialog[open]") || !(event.target instanceof HTMLElement) ||
          event.target.isContentEditable || event.target.closest("input, textarea, select, a")) return;
      const key = event.key.toLowerCase();
      if (key === "f") {
        document.querySelector<HTMLButtonElement>(".fullscreen")?.click();
      } else if (key === " ") {
        // Keep native Space activation for keyboard users tabbing between buttons.
        if (event.target.closest("button:focus-visible")) return;
        event.preventDefault();
        action("toggle");
      } else if (key === "r") action("reset");
      else if (key === "n") action("skip");
      else if (key === "l") action("lap");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return { session, now, action, notice };
}
