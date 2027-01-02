import { create } from "zustand";
import { persist } from "zustand/middleware";

export const scenes = [
  { id: "tokyo", name: "Tokyo Rain" },
  { id: "seaside", name: "Seaside Sunset" },
  { id: "midnight", name: "Midnight" },
];
export const intervals = ["Focus", "Short Break", "Long Break", "Countdown"] as const;
export type Interval = (typeof intervals)[number];
type Task = { id: string; title: string; done: boolean };
type Preferences = {
  durations: Record<Interval, number>;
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
