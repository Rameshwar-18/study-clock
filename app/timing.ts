export const phases = ["Focus", "Short Break", "Long Break"] as const;
export type Phase = (typeof phases)[number];
export type Mode = "Pomodoro" | "Countdown" | "Stopwatch" | "Clock" | "Flip Clock";
export type Lengths = Record<Phase | "Countdown", number>;
export type Span = { elapsed: number; started: number | null };
export type Session = {
  mode: Mode;
  phase: Phase;
  round: number;
  Pomodoro: Span;
  Countdown: Span;
  Stopwatch: Span;
  laps: number[];
};

export const idle: Span = { elapsed: 0, started: null };
export const initialSession: Session = {
  mode: "Pomodoro", phase: "Focus", round: 1,
  Pomodoro: idle, Countdown: idle, Stopwatch: idle, laps: [],
};

export function elapsed(span: Span, now: number) {
  return span.elapsed + (span.started === null ? 0 : Math.max(0, now - span.started));
}

export function toggle(span: Span, now: number, duration = Infinity): Span {
  const passed = elapsed(span, now);
  if (passed >= duration) return { elapsed: 0, started: now };
  if (span.started !== null) return { elapsed: passed, started: null };
  return { elapsed: passed, started: now };
}

export function advance({ phase, round }: Session, started: number | null = null): Partial<Session> {
  const Pomodoro = { elapsed: 0, started };
  if (phase === "Focus") {
    return { Pomodoro, phase: round === 4 ? "Long Break" : "Short Break" };
  }
  return { Pomodoro, phase: "Focus", round: phase === "Long Break" ? 1 : round % 4 + 1 };
}

// The wall clock is the source of truth. A delayed tick may cross several
// boundaries, but we only emit one completion for each running timer.
export function settle(state: Session, lengths: Lengths, autoStart: boolean, now: number) {
  let next = state;
  const completed: string[] = [];
  if (state.Countdown.started !== null && elapsed(state.Countdown, now) >= lengths.Countdown) {
    completed.push("Countdown");
    next = { ...next, Countdown: { elapsed: lengths.Countdown, started: null } };
  }
  const duration = lengths[state.phase];
  const passed = elapsed(state.Pomodoro, now);
  if (state.Pomodoro.started !== null && passed >= duration) {
    completed.push(state.phase);
    if (!autoStart) {
      next = { ...next, Pomodoro: { elapsed: duration, started: null } };
    } else {
      // Skip whole cycles on wake. The first transition also normalizes a
      // manually selected long break, which always leads to round one.
      const cycle = 4 * lengths.Focus + 3 * lengths["Short Break"] + lengths["Long Break"];
      let carry = (passed - duration) % cycle;
      next = { ...next, ...advance(next, now - carry) };
      while (carry >= lengths[next.phase]) {
        carry -= lengths[next.phase];
        next = { ...next, ...advance(next, now - carry) };
      }
    }
  }
  return { next, completed };
}

export const pad = (n: number) => String(n).padStart(2, "0");

export function formatTime(seconds: number, hours = false) {
  const prefix = hours ? pad(Math.floor(seconds / 3600)) + ":" : "";
  const minutes = Math.floor(seconds / 60);
  return prefix + pad(hours ? minutes % 60 : minutes) + ":" + pad(seconds % 60);
}

export function formatLap(ms: number) {
  return formatTime(Math.floor(ms / 1000), ms >= 3600000) + "." + pad(Math.floor(ms / 10) % 100);
}
