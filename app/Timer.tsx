import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { intervals, useStudy, type Interval } from "./store";

export type Mode = "Pomodoro" | "Countdown" | "Stopwatch" | "Clock";
const pad = (n: number) => String(n).padStart(2, "0");

function Readout({ value }: { value: string }) {
  return (
    <div role="timer" className="readout" aria-label={value}>
      {value.split("").map((digit, index) => (
        <span key={index} aria-hidden className={digit === ":" ? "colon" : ""}>{digit}</span>
      ))}
    </div>
  );
}

function Clock() {
  const [date, setDate] = useState<Date>();
  useEffect(() => {
    setDate(new Date());
    const id = setInterval(() => setDate(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <>
      <Readout value={date ? pad(date.getHours()) + ":" + pad(date.getMinutes()) : "--:--"} />
      <p className="mt-5 text-lg font-medium">
        {date?.toLocaleDateString(undefined, { dateStyle: "full" })}
      </p>
    </>
  );
}

function Counter({ minutes, next }: { minutes?: number; next?: () => void }) {
  // Read the wall clock on each tick so throttled tabs catch up immediately.
  const [started, setStarted] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [now, setNow] = useState(0);
  const running = started !== null;
  const duration = minutes ? minutes * 60000 : Infinity;
  const passed = elapsed + (running ? Math.max(0, now - started) : 0);
  const finished = passed >= duration;
  const seconds = minutes ? Math.max(0, Math.ceil((duration - passed) / 1000)) : Math.floor(passed / 1000);
  const value = pad(Math.floor(seconds / 60)) + ":" + pad(seconds % 60);

  useEffect(() => {
    if (!running || finished) return;
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [running, finished]);

  function reset() {
    setStarted(null);
    setElapsed(0);
  }

  function toggle() {
    const time = Date.now();
    if (finished && next) return next();
    if (running && !finished) {
      setElapsed(elapsed + Math.max(0, time - started));
      setStarted(null);
    } else {
      if (finished) setElapsed(0);
      setNow(time);
      setStarted(time);
    }
  }

  const label = finished ? (next ? "Next" : "Restart") : running ? "Pause" : elapsed ? "Resume" : "Start";
  return (
    <>
      <Readout value={value} />
      <div className="controls flex items-center justify-center">
        <button className="primary" onClick={toggle}>
          {running && !finished ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
          {label}
        </button>
        <button className="glass round" onClick={reset} aria-label="Reset timer" title="Reset timer">
          <RotateCcw />
        </button>
        {next && <button className="glass round" onClick={next} aria-label="Skip interval" title="Skip interval">
          <SkipForward />
        </button>}
      </div>
      <span className="sr-only" role="status">{finished ? "Time is up" : ""}</span>
    </>
  );
}

export default function Timer({ mode }: { mode: Mode }) {
  const durations = useStudy((s) => s.durations);
  const [phase, setPhase] = useState<Interval>("Focus");
  const [session, setSession] = useState(1);

  function advance() {
    if (phase === "Focus") {
      setPhase(session === 4 ? "Long Break" : "Short Break");
    } else {
      setSession(phase === "Long Break" ? 1 : (session % 4) + 1);
      setPhase("Focus");
    }
  }

  if (mode === "Clock") return <Clock />;
  if (mode === "Stopwatch") return <Counter />;
  if (mode === "Countdown") return <Counter key={durations.Countdown} minutes={durations.Countdown} />;
  return (
    <>
      <div role="group" aria-label="Pomodoro interval" className="tabs glass">
        {intervals.slice(0, 3).map((name) => (
          <button key={name} aria-pressed={phase === name} onClick={() => setPhase(name)}>
            {name}
          </button>
        ))}
      </div>
      <Counter key={phase + durations[phase]} minutes={durations[phase]} next={advance} />
      <div className="session flex items-center">
        <div className="flex gap-2" aria-hidden>
          {[1, 2, 3, 4].map((n) => <i key={n} className={n <= session ? "filled" : ""} />)}
        </div>
        Session {session} of 4
      </div>
    </>
  );
}
