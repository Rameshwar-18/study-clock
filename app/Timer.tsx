import { useEffect, useState } from "react";
import { BellRing, Flag, ListOrdered, Pause, Pencil, Play, RotateCcw, SkipForward } from "lucide-react";
import { Clock, Readout } from "./Clock";
import { Panel } from "./Panels";
import { lengthsMs, useStudy } from "./store";
import { elapsed, formatLap, formatTime, pad, phases } from "./timing";
import { useTimer } from "./useTimer";

function Laps({ laps }: { laps: number[] }) {
  const [show, setShow] = useState(false);
  const last = laps.length - 1;
  return (
    <>
      <button className="glass lap-summary" onClick={() => setShow(true)} aria-haspopup="dialog">
        <ListOrdered size={18} /> Lap {laps.length}
        <span>{formatLap(laps[last] - (laps[last - 1] ?? 0))}</span>
      </button>
      {show && (
        <Panel title="Stopwatch laps" close={() => setShow(false)}>
          <table className="lap-table">
            <thead><tr><th>Lap</th><th>Split</th><th>Total</th></tr></thead>
            <tbody>
              {laps.map((total, i) => (
                <tr key={i}>
                  <td>{pad(i + 1)}</td>
                  <td>{formatLap(total - (laps[i - 1] ?? 0))}</td>
                  <td>{formatLap(total)}</td>
                </tr>
              )).reverse()}
            </tbody>
          </table>
        </Panel>
      )}
    </>
  );
}

export default function Timer({ settings }: { settings: () => void }) {
  const { session, now, action, notice } = useTimer();
  const { mode, round, phase, laps } = session;
  const lengths = lengthsMs(useStudy());
  const pomodoro = mode === "Pomodoro";
  const stopwatch = mode === "Stopwatch";
  const clock = mode === "Clock" || mode === "Flip Clock";
  const span = clock ? null : session[mode];
  const running = span !== null && span.started !== null;
  const passed = span ? elapsed(span, now) : 0;
  const duration = pomodoro ? lengths[phase] : lengths.Countdown;
  const finished = !clock && !stopwatch && passed >= duration;
  const seconds = stopwatch ? Math.floor(passed / 1000) : Math.max(0, Math.ceil((duration - passed) / 1000));
  const value = formatTime(seconds, stopwatch ? seconds >= 3600 : !pomodoro && duration >= 3600000);
  const label = finished ? (pomodoro ? "Next" : "Restart") : running ? "Pause" : passed ? "Resume" : "Start";
  const name = pomodoro ? phase : mode;
  const title = finished ? name + " complete" : running || passed ? value + " · " + name : "";

  useEffect(() => {
    document.title = title ? title + " | Lofi Study Clock" : "Lofi Study Clock — Pomodoro Timer & Focus Music";
  }, [title]);

  return (
    <>
      {notice && <div className="glass completion" role="status"><BellRing size={17} />{notice}</div>}
      {clock ? (
        <Clock now={now} flip={mode === "Flip Clock"} />
      ) : (
        <>
          {pomodoro && (
            <div role="group" aria-label="Pomodoro interval" className="tabs glass">
              {phases.map((item) => (
                <button key={item} aria-pressed={phase === item} onClick={() => action(item)}>{item}</button>
              ))}
            </div>
          )}
          {mode === "Countdown" && (
            <button className="glass edit-duration" onClick={settings} aria-haspopup="dialog">
              <Pencil size={16} /> Set duration
            </button>
          )}
          <Readout value={value} fraction={stopwatch ? pad(Math.floor(passed / 10) % 100) : undefined} />
          <div className="controls flex items-center justify-center">
            <button className="primary" onClick={() => action("toggle")} aria-keyshortcuts="Space">
              {running && !finished ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
              {label}
            </button>
            <button className="glass round" onClick={() => action("reset")} aria-label="Reset timer"
              title="Reset timer (R)" aria-keyshortcuts="R">
              <RotateCcw />
            </button>
            {pomodoro && <button className="glass round" onClick={() => action("skip")}
              aria-label="Skip interval" title="Skip interval (N)" aria-keyshortcuts="N">
              <SkipForward />
            </button>}
            {stopwatch && <button className="glass round" onClick={() => action("lap")} disabled={!running}
              aria-label="Record lap" title="Record lap (L)" aria-keyshortcuts="L">
              <Flag />
            </button>}
          </div>
          {pomodoro && (
            <div className="session flex items-center">
              <div className="flex gap-2" aria-hidden>
                {[1, 2, 3, 4].map((n) => <i key={n} className={n <= round ? "filled" : ""} />)}
              </div>
              Session {round} of 4
            </div>
          )}
          {stopwatch && (
            <div className="laps">
              {laps.length > 0 && <Laps laps={laps} />}
            </div>
          )}
        </>
      )}
    </>
  );
}
