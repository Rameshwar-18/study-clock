"use client";

import { useEffect, useState, type CSSProperties } from "react";
import {
  AudioLines, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3, Hourglass, Image,
  ListChecks, MapPin, Maximize, Minimize, Palette, Settings, Timer as TimerIcon,
  TimerReset, GalleryHorizontalEnd,
} from "lucide-react";
import Timer from "./Timer";
import type { Mode } from "./timing";
import { Panel, Scenes, Style, Tasks, TimerSettings } from "./Panels";
import { Sound } from "./Sound";
import { scenes, useSession, useStudy } from "./store";

const modes = { Pomodoro: TimerIcon, Countdown: Hourglass, Stopwatch: TimerReset, Clock: Clock3, "Flip Clock": GalleryHorizontalEnd } satisfies Record<Mode, typeof TimerIcon>;
const tools = { Tasks: ListChecks, Sounds: AudioLines, Scenes: Image, Style: Palette };
type Popup = keyof typeof tools | "Timer settings" | "Mode";

function Fullscreen() {
  const [full, setFull] = useState(false);
  useEffect(() => {
    const sync = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  const label = full ? "Exit fullscreen" : "Fullscreen";
  return (
    <button className="round glass fullscreen" aria-keyshortcuts="F" aria-label={label} title={label} onClick={async () => {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.fullscreenEnabled) await document.documentElement.requestFullscreen();
      else {
        // Compact focus view for mobile browsers without the Fullscreen API.
        document.body.classList.toggle("compact", !full);
        setFull(!full);
      }
    }}>
      {full ? <Minimize /> : <Maximize />}
    </button>
  );
}

export default function Home() {
  const { scene, dim, accent, update } = useStudy();
  const mode = useSession((s) => s.mode);
  const [popup, setPopup] = useState<Popup>();
  const close = () => setPopup(undefined);
  const changeScene = (delta: number) => update({ scene: (scene + delta + scenes.length) % scenes.length });
  const ModeIcon = modes[mode];

  useEffect(() => {
    void useStudy.persist?.rehydrate();
    void useSession.persist?.rehydrate();
    if (!Object.hasOwn(modes, useSession.getState().mode)) {
      useSession.setState({ mode: "Pomodoro" });
    }
  }, []);

  return (
    <div className="workspace" style={{ "--accent": accent, "--dim": dim / 100 } as CSSProperties}>
      <div className={"backdrop " + scenes[scene].id} aria-hidden />
      <header className="flex items-center justify-between">
        <h1 className="brand flex items-center">
          <img src="/cat.svg" alt="" width="46" height="42" />
          <span>Lofi Study Clock</span>
        </h1>
        <div className="header-actions flex items-center">
          <button className="glass mode" onClick={() => setPopup("Mode")} aria-haspopup="dialog"
            aria-label={"Change mode, current mode " + mode}>
            <ModeIcon size={19} />
            <span>{mode}</span>
            <ChevronDown size={16} />
          </button>
          <button className="glass round" aria-label="Timer settings" title="Timer settings"
            onClick={() => setPopup("Timer settings")}><Settings /></button>
          <Fullscreen />
        </div>
      </header>

      <main aria-label={mode} className="flex flex-col items-center justify-center">
        <Timer settings={() => setPopup("Timer settings")} />
      </main>

      <footer>
        <Sound open={popup === "Sounds"} show={() => setPopup("Sounds")} close={close} />
        <nav aria-label="Study tools" className="dock glass">
          {Object.entries(tools).map(([key, Icon]) => (
            <button key={key} onClick={() => setPopup(key as keyof typeof tools)} aria-haspopup="dialog">
              <Icon size={21} /> {key}
            </button>
          ))}
        </nav>
        <div className="location flex items-center">
          <button className="scene-name flex items-center gap-2" aria-label="Choose a scene" onClick={() => setPopup("Scenes")}>
            <MapPin size={17} />
            <span aria-live="polite">{scenes[scene].name}</span>
          </button>
          <button className="glass round" aria-label="Previous scene" onClick={() => changeScene(-1)}>
            <ChevronLeft />
          </button>
          <button className="glass round" aria-label="Next scene" onClick={() => changeScene(1)}>
            <ChevronRight />
          </button>
        </div>
      </footer>

      {popup && popup !== "Sounds" && (
        <Panel title={popup} close={close}>
          {popup === "Tasks" && <Tasks />}
          {popup === "Scenes" && <Scenes close={close} />}
          {popup === "Style" && <Style />}
          {popup === "Timer settings" && <TimerSettings close={close} />}
          {popup === "Mode" && Object.entries(modes).map(([name, Icon]) => (
            <button className="choice" aria-pressed={name === mode} key={name} onClick={() => {
              useSession.setState({ mode: name as Mode });
              close();
            }}>
              <Icon size={20} />{name}
              {name === mode && <Check className="ml-auto" size={18} />}
            </button>
          ))}
        </Panel>
      )}
    </div>
  );
}
