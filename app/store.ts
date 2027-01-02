import { create } from "zustand";
import { initialSession, type Session, type Lengths } from "./timing";
import { createJSONStorage, persist } from "zustand/middleware";

export const scenes = [
  { id: "tokyo", name: "Tokyo Rain" },
  { id: "seaside", name: "Seaside Sunset" },
  { id: "midnight", name: "Midnight" },
];
type Task = { id: string; title: string; done: boolean };
type Preferences = {
  durations: Lengths;
  countdownSeconds: number;
  chime: boolean;
  autoStart: boolean;
  scene: number;
  dim: number;
  accent: string;
  tasks: Task[];
  volume: number;
};

export const useStudy = create<Preferences & { update: (patch: Partial<Preferences>) => void }>()(
  persist(
    (set) => ({
      durations: { Focus: 25, "Short Break": 5, "Long Break": 15, Countdown: 10 },
      countdownSeconds: 0,
      chime: true,
      autoStart: false,
      scene: 0,
      dim: 18,
      accent: "#d2baff",
      tasks: [],
      volume: 55,
      update: (patch) => set(patch),
    }),
    { name: "lofi-study-clock", skipHydration: true },
  ),
);

// Preferences are shared. Each tab keeps its own independent timer snapshot
// across reloads so opening a new tab won't start a second copy of an alarm.
export const useSession = create<Session>()(
  persist(() => initialSession, {
    name: "lofi-timer-session",
    storage: createJSONStorage(() => sessionStorage),
    skipHydration: true,
  }),
);

export function lengthsMs({ durations, countdownSeconds }: Preferences): Lengths {
  return {
    Focus: durations.Focus * 60000,
    "Short Break": durations["Short Break"] * 60000,
    "Long Break": durations["Long Break"] * 60000,
    Countdown: durations.Countdown * 60000 + countdownSeconds * 1000,
  };
}
