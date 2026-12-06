import { create } from "zustand";
import { LEDS, type LedId, pressGroup } from "@/lib/cube/engine";

const KEY = "cube8.v1";

export type CubeSettings = {
  effect: number;
  nonce: number;
  off: boolean;
  auto: boolean;
  brightness: number;
  speed: number;
  led: LedId;
  split: boolean;
  avgMa: number;
  peakMa: number;
  lit: number;
};

type Store = CubeSettings & {
  pressGroup: (group: number) => void;
  stepEffect: (delta: number) => void;
  toggleOff: () => void;
  toggleAuto: () => void;
  reset: () => void;
  setBrightness: (n: number) => void;
  setSpeed: (n: number) => void;
  setLed: (id: LedId) => void;
  toggleSplit: () => void;
  syncEffect: (effect: number) => void;
  setMeter: (lit: number, avgMa: number, peakMa: number) => void;
  hydrate: () => void;
};

const initial: CubeSettings = {
  effect: 6,
  nonce: 0,
  off: false,
  auto: false,
  brightness: 3,
  speed: 100,
  led: "amber",
  split: true,
  avgMa: 0,
  peakMa: 0,
  lit: 0,
};

function persist(s: CubeSettings) {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        effect: s.effect,
        brightness: s.brightness,
        speed: s.speed,
        led: s.led,
        split: s.split,
      }),
    );
  } catch {
    /* private mode */
  }
}

export const useCube = create<Store>((set, get) => ({
  ...initial,
  pressGroup: (group) => {
    const next = pressGroup(get().effect, group);
    const s = { ...get(), effect: next, off: false, auto: false, nonce: get().nonce + 1 };
    set(s);
    persist(s);
  },
  stepEffect: (delta) => {
    const effect = (get().effect + delta + 20) % 20;
    const s = { ...get(), effect, off: false, auto: false, nonce: get().nonce + 1 };
    set(s);
    persist(s);
  },
  toggleOff: () => set({ off: !get().off }),
  toggleAuto: () => set({ auto: !get().auto, off: false }),
  reset: () => {
    const s = { ...get(), effect: 0, off: false, auto: false, nonce: get().nonce + 1 };
    set(s);
    persist(s);
  },
  setBrightness: (n) => {
    const brightness = Math.min(4, Math.max(1, n));
    set({ brightness });
    persist({ ...get(), brightness });
  },
  setSpeed: (n) => {
    set({ speed: n });
    persist({ ...get(), speed: n });
  },
  setLed: (id) => {
    if (!LEDS.some((l) => l.id === id)) return;
    set({ led: id });
    persist({ ...get(), led: id });
  },
  toggleSplit: () => {
    const split = !get().split;
    set({ split });
    persist({ ...get(), split });
  },
  syncEffect: (effect) => {
    if (get().effect === effect) return;
    set({ effect });
    persist({ ...get(), effect });
  },
  setMeter: (lit, avgMa, peakMa) => {
    const g = get();
    if (g.lit === lit && g.avgMa === avgMa && g.peakMa === peakMa) return;
    set({ lit, avgMa, peakMa });
  },
  hydrate: () => {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const data = JSON.parse(raw) as Partial<CubeSettings>;
      const effect = typeof data.effect === "number" ? data.effect % 20 : 6;
      const brightness =
        typeof data.brightness === "number" ? Math.min(4, Math.max(1, data.brightness)) : 3;
      const speed = typeof data.speed === "number" ? data.speed : 100;
      const led = LEDS.some((l) => l.id === data.led) ? (data.led as LedId) : "amber";
      const split = typeof data.split === "boolean" ? data.split : true;
      set({ effect, brightness, speed, led, split, nonce: get().nonce + 1, off: false, auto: false });
    } catch {
      /* ignore broken storage */
    }
  },
}));
