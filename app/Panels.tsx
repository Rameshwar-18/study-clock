import { useEffect, useRef, useState, type ReactNode } from "react";
import { BellRing, Check, Plus, Trash2, X } from "lucide-react";
import { scenes, useSession, useStudy } from "./store";
import { idle, phases } from "./timing";
import { enableChime, ring } from "./chime";

export function Panel({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} aria-labelledby="panel-title" onCancel={close}
      onClick={(event) => { if (event.target === ref.current) close(); }}>
      <div className="p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight" id="panel-title">{title}</h2>
          <button className="icon-button -mr-2" onClick={close} aria-label="Close"><X size={21} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function TimerSettings({ close }: { close: () => void }) {
  const { durations, countdownSeconds, autoStart, chime, update } = useStudy();
  const [error, setError] = useState(false);
  const units = [
    ["Hours", Math.floor(durations.Countdown / 60), 23],
    ["Minutes", durations.Countdown % 60, 59],
    ["Seconds", countdownSeconds, 59],
  ] as const;

  return (
    <form className="settings" onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const values = { ...durations };
      phases.forEach((name) => { values[name] = Number(data.get(name)); });
      values.Countdown = Number(data.get("Hours")) * 60 + Number(data.get("Minutes"));
      const seconds = Number(data.get("Seconds"));
      if (!values.Countdown && !seconds) {
        setError(true);
        return;
      }
      const { phase } = useSession.getState();
      if (values[phase] !== durations[phase]) useSession.setState({ Pomodoro: idle });
      if (values.Countdown !== durations.Countdown || seconds !== countdownSeconds) {
        useSession.setState({ Countdown: idle });
      }
      if (data.has("chime")) enableChime();
      update({
        durations: values, countdownSeconds: seconds,
        autoStart: data.has("autoStart"), chime: data.has("chime"),
      });
      close();
    }}>
      <fieldset>
        <legend>Pomodoro <span>· minutes</span></legend>
        {phases.map((name) => (
          <label key={name}>{name}
            <input type="number" name={name} min={1} max={99} required defaultValue={durations[name]} />
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Countdown</legend>
        {units.map(([name, value, max]) => (
          <label key={name}>{name}
            <input type="number" name={name} min={0} max={max} required defaultValue={value} />
          </label>
        ))}
      </fieldset>
      {error && <p role="alert" className="mb-4 text-sm text-rose-200">Set a countdown of at least one second.</p>}
      <label className="flex items-center gap-3">
        <input type="checkbox" name="autoStart" defaultChecked={autoStart} />
        Auto-start next Pomodoro interval
      </label>
      <div className="my-2 flex items-center justify-between">
        <label className="flex items-center gap-3">
          <input type="checkbox" name="chime" defaultChecked={chime} />
          Completion chime
        </label>
        <button type="button" className="icon-button" title="Preview chime" aria-label="Preview chime"
          onClick={() => { enableChime(); ring(); }}><BellRing size={18} /></button>
      </div>
      <details>
        <summary>Keyboard shortcuts</summary>
        {[["Space", "Start or pause"], ["R", "Reset timer"], ["N", "Skip interval"], ["L", "Record lap"], ["F", "Fullscreen"]].map(([key, name]) => (
          <div key={key} className="mt-2 flex items-center justify-between">{name}<kbd>{key}</kbd></div>
        ))}
      </details>
      <p className="my-4 text-sm text-white/70">Changing a duration resets its timer.</p>
      <button className="primary w-full">Save settings</button>
    </form>
  );
}

export function Tasks() {
  const { tasks, update } = useStudy();
  const [text, setText] = useState("");
  return (
    <>
      <form className="flex gap-2" onSubmit={(event) => {
        event.preventDefault();
        if (!text.trim()) return;
        update({ tasks: [...tasks, { id: crypto.getRandomValues(new Uint32Array(2)).join("-"), title: text.trim(), done: false }] });
        setText("");
      }}>
        <input className="min-w-0 flex-1" type="text" placeholder="Add a study task" aria-label="New task"
          value={text} onChange={(e) => setText(e.target.value)} maxLength={160} />
        <button className="primary aspect-square" aria-label="Add task" disabled={!text.trim()}><Plus /></button>
      </form>
      <ul>
        {tasks.map((task) => (
          <li key={task.id} className="mt-3 flex items-center gap-2">
            <label className="flex flex-1 items-center gap-3 wrap-anywhere">
              <input type="checkbox" checked={task.done} onChange={() => update({
                tasks: tasks.map((t) => t === task ? { ...t, done: !t.done } : t),
              })} />
              <span className={task.done ? "text-white/60 line-through" : ""}>{task.title}</span>
            </label>
            <button className="icon-button" aria-label={"Delete " + task.title}
              onClick={() => update({ tasks: tasks.filter((t) => t !== task) })}><Trash2 size={17} /></button>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-white/70">
        {tasks.length > 0 && tasks.filter((t) => t.done).length + " of " + tasks.length + " completed · "}
        Saved on this device
      </p>
    </>
  );
}

export function Scenes({ close }: { close: () => void }) {
  const { scene, update } = useStudy();
  return (
    <div className="grid gap-3">
      {scenes.map(({ id, name }, i) => (
        <button key={id} className={"preview " + id} aria-pressed={scene === i}
          onClick={() => { update({ scene: i }); close(); }}>
          {name} {scene === i && <Check size={18} />}
        </button>
      ))}
    </div>
  );
}

export function Style() {
  const { dim, accent, update } = useStudy();
  const colors = { Lavender: "#d2baff", Peach: "#ffc7ac", Mint: "#abe2d1", Rose: "#ffbad2", Snow: "#ffffff" };
  return (
    <>
      <h3>Accent color</h3>
      <div className="mt-4 mb-6 flex justify-between">
        {Object.entries(colors).map(([name, hex]) => (
          <button key={hex} aria-label={name} title={name} aria-pressed={accent === hex}
            style={{ background: hex }} className="grid size-10 place-items-center rounded-full text-black"
            onClick={() => update({ accent: hex })}>
            {accent === hex && <Check size={18} />}
          </button>
        ))}
      </div>
      <label className="grid gap-3">
        <span>Dim background <span className="float-right">{dim}%</span></span>
        <input type="range" value={dim} max={90} onChange={(e) => update({ dim: +e.target.value })} />
      </label>
    </>
  );
}
