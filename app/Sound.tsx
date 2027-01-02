import { useRef, useState } from "react";
import { CloudRain, Music2, Pause, Play } from "lucide-react";
import { Panel } from "./Panels";
import { useStudy } from "./store";

export function Sound({ open, show, close }: { open: boolean; show: () => void; close: () => void }) {
  const { volume, update } = useStudy();
  const music = useRef<HTMLAudioElement>(null);
  const rain = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [raining, setRaining] = useState(false);
  const [rainVolume, setRainVolume] = useState(30);
  const [error, setError] = useState(false);

  function playButton(isRain: boolean) {
    const active = isRain ? raining : playing;
    const label = (active ? "Pause " : "Play ") + (isRain ? "rain" : "lofi music");
    return (
      <button className="play" aria-label={label} title={label} onClick={() => {
        const audio = isRain ? rain.current! : music.current!;
        setError(false);
        audio.volume = (isRain ? rainVolume : volume) / 100;
        if (audio.paused) audio.play().catch(() => setError(true));
        else audio.pause();
      }}>
        {active ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
      </button>
    );
  }

  return (
    <>
      <audio ref={music} onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
        loop preload="none" src="/notes.mp3" />
      <audio ref={rain} onPlaying={() => setRaining(true)} onPause={() => setRaining(false)}
        loop preload="none" src="/rain.mp3" />
      <div className="player glass">
        <button className="flex items-center gap-3 text-left" aria-label="Open sound mixer" onClick={show}>
          <span className="cover" aria-hidden />
          <span className="track">
            <strong>Midnight Notes</strong>
            <span className="flex items-center gap-1.5">
              <Music2 size={13} /> Lofi Beats
            </span>
          </span>
        </button>
        {playButton(false)}
      </div>
      {error && !open && <p role="alert">Audio unavailable. Try again.</p>}
      {open && (
        <Panel title="Sounds" close={close}>
          <div className="flex items-center gap-3">
            <Music2 size={20} />
            <span className="mr-auto">Midnight Notes</span>
            {playButton(false)}
          </div>
          <input className="mt-3 mb-6 w-full" type="range" aria-label="Music volume" value={volume}
            onChange={(e) => {
              update({ volume: +e.target.value });
              music.current!.volume = +e.target.value / 100;
            }} />
          <div className="flex items-center gap-3">
            <CloudRain size={20} />
            <span className="mr-auto">Soft rain</span>
            {playButton(true)}
          </div>
          <input className="mt-3 w-full" type="range" aria-label="Rain volume" value={rainVolume}
            onChange={(e) => {
              setRainVolume(+e.target.value);
              rain.current!.volume = +e.target.value / 100;
            }} />
          {error && <p role="alert">Audio unavailable. Try again.</p>}
        </Panel>
      )}
    </>
  );
}
