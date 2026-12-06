// Integer effect engine. The Arduino sketch uses the same formulas
// (sin table, distances, clamps) so the preview matches the cube.

export const SIN64 = new Int8Array([
  0, 12, 25, 37, 49, 60, 71, 81, 90, 98, 106, 112, 117, 122, 125, 126, 127, 126, 125,
  122, 117, 112, 106, 98, 90, 81, 71, 60, 49, 37, 25, 12, 0, -12, -25, -37, -49, -60,
  -71, -81, -90, -98, -106, -112, -117, -122, -125, -126, -127, -126, -125, -122, -117,
  -112, -106, -98, -90, -81, -71, -60, -49, -37, -25, -12,
]);

export function isin(a: number): number {
  return SIN64[a & 63];
}
export function icos(a: number): number {
  return SIN64[(a + 16) & 63];
}

function idiv(a: number, b: number): number {
  return Math.trunc(a / b);
}

export function setLED(frame: Uint8Array, x: number, y: number, z: number) {
  if (x < 0 || y < 0 || z < 0 || x > 7 || y > 7 || z > 7) return;
  frame[(z << 3) + y] |= 1 << x;
}

function clamp8(v: number): number {
  if (v < 0) return 0;
  if (v > 7) return 7;
  return v;
}

function dist2(x: number, y: number, z: number): number {
  const dx = x * 2 - 7;
  const dy = y * 2 - 7;
  const dz = z * 2 - 7;
  return dx * dx + dy * dy + dz * dz;
}

function adist(x: number, y: number, z: number, x0: number, y0: number, z0: number): number {
  let a = Math.abs(x - x0);
  let b = Math.abs(y - y0);
  let c = Math.abs(z - z0);
  if (a < b) {
    const t = a;
    a = b;
    b = t;
  }
  if (a < c) {
    const t = a;
    a = c;
    c = t;
  }
  if (b < c) {
    const t = b;
    b = c;
    c = t;
  }
  return a + (b >> 1) + (c >> 2);
}

function toVox(v: number): number {
  let s = v + 112;
  if (s < 0) s = 0;
  let q = idiv(s * 8, 225);
  if (q > 7) q = 7;
  return q;
}

const CORNERS: ReadonlyArray<readonly [number, number, number]> = [
  [-100, -100, -100],
  [100, -100, -100],
  [-100, 100, -100],
  [100, 100, -100],
  [-100, -100, 100],
  [100, -100, 100],
  [-100, 100, 100],
  [100, 100, 100],
];

const EDGES: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [2, 3],
  [4, 5],
  [6, 7],
  [0, 2],
  [1, 3],
  [4, 6],
  [5, 7],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
];

const BEAT = [2, 3, 5, 7, 5, 3, 2, 5, 9, 12, 8, 4, 2, 2, 2, 2];

export type EffectInfo = {
  id: number;
  group: number;
  name: string;
  hint: string;
  ms: number;
};

export const EFFECTS: EffectInfo[] = [
  { id: 0, group: 0, name: "Dâng đầy", hint: "Lớp sáng dâng từ đáy rồi rút xuống", ms: 90 },
  { id: 1, group: 0, name: "Nhịp thở", hint: "Khối đặc ở giữa nở ra rồi khép lại", ms: 80 },
  { id: 2, group: 0, name: "Mưa rơi", hint: "Giọt rơi từ đỉnh, tóe khi chạm đáy", ms: 70 },
  { id: 3, group: 0, name: "Đom đóm", hint: "Một đàn điểm sáng đi lang thang", ms: 80 },
  { id: 4, group: 0, name: "Mặt phẳng", hint: "Một lớp quét lần lượt trục Z, Y, X", ms: 70 },
  { id: 5, group: 1, name: "Rắn cột", hint: "Cột dọc bò theo hàng trên mặt đáy", ms: 45 },
  { id: 6, group: 1, name: "Vỏ cầu", hint: "Mặt cầu rỗng nở ra từ tâm", ms: 80 },
  { id: 7, group: 1, name: "Cầu đặc", hint: "Khối cầu đặc co về tâm rồi nở", ms: 80 },
  { id: 8, group: 1, name: "Bước chân", hint: "Một voxel đi ngẫu nhiên, để lại đuôi", ms: 55 },
  { id: 9, group: 1, name: "Sóng chéo", hint: "Hai mặt chéo trôi qua khối", ms: 50 },
  { id: 10, group: 2, name: "Pháo hoa", hint: "Tên lửa bay lên rồi nổ thành tàn", ms: 40 },
  { id: 11, group: 2, name: "Mưa matrix", hint: "Cột sáng rơi xuống, đuôi ở phía trên", ms: 55 },
  { id: 12, group: 2, name: "Xoắn kép", hint: "Hai chuỗi xoắn và các cầu nối", ms: 70 },
  { id: 13, group: 2, name: "Tim đập", hint: "Cầu nở theo nhịp lub-dub", ms: 50 },
  { id: 14, group: 2, name: "Bầu trời", hint: "Sao nhấp nháy, thỉnh thoảng một sao băng", ms: 70 },
  { id: 15, group: 3, name: "Lửa", hint: "Cột lửa bốc lên từ đáy rồi tàn", ms: 55 },
  { id: 16, group: 3, name: "Giao thoa", hint: "Hai nguồn sóng cầu chồng lên nhau", ms: 50 },
  { id: 17, group: 3, name: "Sét", hint: "Tia ziczac từ đỉnh xuống đáy", ms: 60 },
  { id: 18, group: 3, name: "Bóng nảy", hint: "Khối 2×2×2 nảy trong lòng, có vệt", ms: 36 },
  { id: 19, group: 3, name: "Khối xoay", hint: "Khung lập phương 12 cạnh xoay 3D", ms: 50 },
];

export const GROUPS = [
  { pin: "A0", name: "Nền", range: "0–4" },
  { pin: "A1", name: "Hình", range: "5–9" },
  { pin: "A2", name: "Sóng", range: "10–14" },
  { pin: "A3", name: "Dày", range: "15–19" },
] as const;

export const LEDS = [
  { id: "red", label: "Đỏ", vf: 2.0, color: "#ff4a28", glow: "#ffb199" },
  { id: "amber", label: "Hổ phách", vf: 2.1, color: "#ff8a1e", glow: "#ffd0a2" },
  { id: "green", label: "Lục", vf: 2.15, color: "#5dff78", glow: "#c8ffd4" },
  { id: "blue", label: "Lam", vf: 3.15, color: "#4c92ff", glow: "#c5dbff" },
] as const;

export type LedId = (typeof LEDS)[number]["id"];

export const AUTO_MS = 8000;
export const PWM_STEPS = 4;

export function pressGroup(current: number, group: number): number {
  const base = group * 5;
  if (current >= base && current < base + 5) return base + ((current - base + 1) % 5);
  return base;
}

export function countLayers(frame: Uint8Array): { total: number; max: number } {
  let total = 0;
  let max = 0;
  for (let z = 0; z < 8; z++) {
    let n = 0;
    for (let y = 0; y < 8; y++) {
      let v = frame[(z << 3) + y];
      v = v - ((v >> 1) & 0x55);
      v = (v & 0x33) + ((v >> 2) & 0x33);
      n += (v + (v >> 4)) & 0x0f;
    }
    total += n;
    if (n > max) max = n;
  }
  return { total, max };
}

/** Average and peak supply current, in mA, for this logical frame. */
export function supplyMa(
  total: number,
  maxLayer: number,
  brightness: number,
  vf: number,
  split: boolean,
): { avg: number; peak: number; ledMa: number } {
  const ledMa = Math.max(0, ((5 - vf) / 330) * 1000);
  const col = split ? 0.5 : 1;
  const pwm = brightness / PWM_STEPS;
  const avg = (ledMa * total * col * pwm) / 8;
  const peak = ledMa * maxLayer * col;
  return { avg, peak, ledMa };
}

type Pool = {
  frame: Uint8Array;
  n: number;
  dir: number;
  ax: number;
  ay: number;
  x: Int16Array;
  y: Int16Array;
  z: Int16Array;
  vx: Int8Array;
  vy: Int8Array;
  vz: Int8Array;
  life: Uint8Array;
  heat: Uint8Array;
  rand: (n: number) => number;
};

function clear(p: Pool) {
  p.frame.fill(0);
}

function line(p: Pool, x0: number, y0: number, x1: number, y1: number, z: number) {
  let dx = Math.abs(x1 - x0);
  const sx = x0 < x1 ? 1 : -1;
  let dy = -Math.abs(y1 - y0);
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (let guard = 0; guard < 16; guard++) {
    setLED(p.frame, x0, y0, z);
    if (x0 === x1 && y0 === y1) break;
    const e2 = err << 1;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
}

function project(
  x: number,
  y: number,
  z: number,
  ay: number,
  ax: number,
): [number, number, number] {
  const cy = icos(ay);
  const sy = isin(ay);
  const cx = icos(ax);
  const sx = isin(ax);
  const rx = idiv(x * cy - z * sy, 127);
  const rz = idiv(x * sy + z * cy, 127);
  const ny = idiv(y * cx - rz * sx, 127);
  const nz = idiv(y * sx + rz * cx, 127);
  return [toVox(rx), toVox(ny), toVox(nz)];
}

const INIT: Array<(p: Pool) => void> = [];
const UPDATE: Array<(p: Pool) => void> = [];

// 0 tide
INIT[0] = (p) => {
  p.n = 0;
  p.dir = 1;
};
UPDATE[0] = (p) => {
  clear(p);
  const fill = p.dir > 0 ? p.n : p.n;
  for (let z = 0; z < fill && z < 8; z++) {
    for (let y = 0; y < 8; y++) p.frame[(z << 3) + y] = 0xff;
  }
  p.n += p.dir;
  if (p.n > 8) {
    p.n = 8;
    p.dir = -1;
  } else if (p.n < 0) {
    p.n = 0;
    p.dir = 1;
  }
};

// 1 breathe — solid cube growing from the center
INIT[1] = (p) => {
  p.n = 0;
};
UPDATE[1] = (p) => {
  clear(p);
  const tri = p.n < 8 ? p.n : 15 - p.n;
  const size = tri + 1;
  const o = (8 - size) >> 1;
  for (let z = o; z < o + size; z++) {
    for (let y = o; y < o + size; y++) {
      for (let x = o; x < o + size; x++) setLED(p.frame, x, y, z);
    }
  }
  p.n = (p.n + 1) & 15;
};

// 2 rain, falling, with a splash
INIT[2] = (p) => {
  for (let i = 0; i < 10; i++) {
    p.x[i] = p.rand(8);
    p.y[i] = p.rand(8);
    p.z[i] = p.rand(14);
    p.life[i] = 0;
  }
};
UPDATE[2] = (p) => {
  clear(p);
  for (let i = 0; i < 10; i++) {
    if (p.life[i] > 0) {
      const x = p.x[i];
      const y = p.y[i];
      setLED(p.frame, x, y, 0);
      setLED(p.frame, x - 1, y, 0);
      setLED(p.frame, x + 1, y, 0);
      setLED(p.frame, x, y - 1, 0);
      setLED(p.frame, x, y + 1, 0);
      p.life[i]--;
      if (p.life[i] === 0) {
        p.x[i] = p.rand(8);
        p.y[i] = p.rand(8);
        p.z[i] = 8 + p.rand(6);
      }
      continue;
    }
    p.z[i]--;
    if (p.z[i] < 0) {
      p.life[i] = 3;
      continue;
    }
    if (p.z[i] <= 7) setLED(p.frame, p.x[i], p.y[i], p.z[i]);
  }
};

// 3 fireflies — replaces full-frame noise (that pattern pulled max current)
INIT[3] = (p) => {
  for (let i = 0; i < 16; i++) {
    p.x[i] = p.rand(8);
    p.y[i] = p.rand(8);
    p.z[i] = p.rand(8);
    p.life[i] = p.rand(8);
  }
};
UPDATE[3] = (p) => {
  clear(p);
  for (let i = 0; i < 16; i++) {
    p.life[i]++;
    if ((p.life[i] & 7) === 0) {
      const axis = p.rand(3);
      const step = p.rand(3) - 1;
      if (axis === 0) p.x[i] = clamp8(p.x[i] + step);
      else if (axis === 1) p.y[i] = clamp8(p.y[i] + step);
      else p.z[i] = clamp8(p.z[i] + step);
    }
    if (p.rand(40) === 0) {
      p.x[i] = p.rand(8);
      p.y[i] = p.rand(8);
      p.z[i] = p.rand(8);
    }
    if (p.life[i] & 2) setLED(p.frame, p.x[i], p.y[i], p.z[i]);
  }
};

// 4 planes across Z, then Y, then X
INIT[4] = (p) => {
  p.n = 0;
  p.ax = 0;
};
UPDATE[4] = (p) => {
  clear(p);
  const pos = p.n;
  if (p.ax === 0) {
    for (let y = 0; y < 8; y++) p.frame[(pos << 3) + y] = 0xff;
  } else if (p.ax === 1) {
    for (let z = 0; z < 8; z++) p.frame[(z << 3) + pos] = 0xff;
  } else {
    for (let z = 0; z < 8; z++) for (let y = 0; y < 8; y++) setLED(p.frame, pos, y, z);
  }
  p.n++;
  if (p.n > 7) {
    p.n = 0;
    p.ax = (p.ax + 1) % 3;
  }
};

// 5 column snake
INIT[5] = (p) => {
  p.n = 0;
};
UPDATE[5] = (p) => {
  clear(p);
  for (let t = 0; t < 4; t++) {
    const i = (p.n - t + 64) & 63;
    const yy = i >> 3;
    let xx = i & 7;
    if (yy & 1) xx = 7 - xx;
    for (let z = 0; z < 8; z++) setLED(p.frame, xx, yy, z);
  }
  p.n = (p.n + 1) & 63;
};

// 6 hollow sphere
INIT[6] = (p) => {
  p.n = 6;
};
UPDATE[6] = (p) => {
  clear(p);
  const r = p.n;
  const hi = r * r;
  const lo = r > 2 ? (r - 2) * (r - 2) : 0;
  for (let z = 0; z < 8; z++) {
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const d = dist2(x, y, z);
        if (d >= lo && d <= hi) setLED(p.frame, x, y, z);
      }
    }
  }
  p.n++;
  if (p.n > 14) p.n = 2;
};

// 7 solid sphere
INIT[7] = (p) => {
  p.n = 13;
  p.dir = -1;
};
UPDATE[7] = (p) => {
  if (p.n < 2) {
    p.n = 2;
    p.dir = 1;
  }
  clear(p);
  const hi = p.n * p.n;
  for (let z = 0; z < 8; z++) {
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        if (dist2(x, y, z) <= hi) setLED(p.frame, x, y, z);
      }
    }
  }
  p.n += p.dir;
  if (p.n < 2) {
    p.n = 2;
    p.dir = 1;
  } else if (p.n > 13) {
    p.n = 13;
    p.dir = -1;
  }
};

// 8 random walk with a real tail
INIT[8] = (p) => {
  for (let i = 0; i < 12; i++) {
    p.x[i] = 3;
    p.y[i] = 3;
    p.z[i] = 4;
  }
  p.n = 0;
};
UPDATE[8] = (p) => {
  const next = (p.n + 1) % 12;
  p.x[next] = clamp8(p.x[p.n] + p.rand(3) - 1);
  p.y[next] = clamp8(p.y[p.n] + p.rand(3) - 1);
  p.z[next] = clamp8(p.z[p.n] + p.rand(3) - 1);
  p.n = next;
  clear(p);
  for (let i = 0; i < 12; i++) setLED(p.frame, p.x[i], p.y[i], p.z[i]);
};

// 9 two diagonal sheets
INIT[9] = (p) => {
  p.n = 0;
};
UPDATE[9] = (p) => {
  clear(p);
  const ph = p.n & 7;
  for (let z = 0; z < 8; z++) {
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const m = (x + y + z + ph) & 7;
        if (m === 0 || m === 4) setLED(p.frame, x, y, z);
      }
    }
  }
  p.n++;
};

// 10 fireworks
INIT[10] = (p) => {
  p.ax = 0;
  p.x[15] = 40 + p.rand(32);
  p.y[15] = 40 + p.rand(32);
  p.z[15] = 0;
  for (let i = 0; i < 14; i++) p.life[i] = 0;
};
UPDATE[10] = (p) => {
  if (p.ax === 1) {
    let alive = 0;
    for (let i = 0; i < 14; i++) {
      if (p.life[i] === 0) continue;
      p.x[i] += p.vx[i];
      p.y[i] += p.vy[i];
      p.z[i] += p.vz[i];
      if (p.vz[i] > -8) p.vz[i]--;
      if (p.life[i] > 1) alive++;
      p.life[i]--;
    }
    if (alive === 0) {
      p.ax = 0;
      p.x[15] = 40 + p.rand(32);
      p.y[15] = 40 + p.rand(32);
      p.z[15] = 0;
    }
  }
  clear(p);
  if (p.ax === 0) {
    p.z[15] += 20;
    const x = p.x[15] >> 4;
    const y = p.y[15] >> 4;
    const z = p.z[15] >> 4;
    setLED(p.frame, x, y, z);
    setLED(p.frame, x, y, z - 1);
    setLED(p.frame, x, y, z - 2);
    if (z >= 5) {
      p.ax = 1;
      for (let i = 0; i < 14; i++) {
        const ang = (i * 9) & 63;
        p.x[i] = p.x[15];
        p.y[i] = p.y[15];
        p.z[i] = p.z[15];
        p.vx[i] = idiv(icos(ang) * 3, 64);
        p.vy[i] = idiv(isin(ang) * 3, 64);
        p.vz[i] = idiv(isin(ang << 1) * 3, 64);
        p.life[i] = 14 + (i & 3);
      }
    }
    return;
  }
  for (let i = 0; i < 14; i++) {
    if (p.life[i] === 0) continue;
    const sx = p.x[i] >> 4;
    const sy = p.y[i] >> 4;
    const sz = p.z[i] >> 4;
    setLED(p.frame, sx, sy, sz);
    if ((p.life[i] & 3) === 0) setLED(p.frame, sx, sy, sz + 1);
  }
};

// 11 matrix rain — head falls, tail stays above it
INIT[11] = (p) => {
  for (let i = 0; i < 12; i++) {
    p.x[i] = p.rand(8);
    p.y[i] = p.rand(8);
    p.z[i] = p.rand(16) - 2;
    p.life[i] = 3 + p.rand(3);
  }
};
UPDATE[11] = (p) => {
  clear(p);
  for (let i = 0; i < 12; i++) {
    p.z[i]--;
    const len = p.life[i];
    if (p.z[i] + len < 0) {
      p.x[i] = p.rand(8);
      p.y[i] = p.rand(8);
      p.z[i] = 8 + p.rand(8);
      p.life[i] = 3 + p.rand(3);
    }
    for (let t = 0; t < p.life[i]; t++) setLED(p.frame, p.x[i], p.y[i], p.z[i] + t);
  }
};

// 12 double helix + rungs
INIT[12] = (p) => {
  p.n = 0;
};
UPDATE[12] = (p) => {
  clear(p);
  for (let z = 0; z < 8; z++) {
    const a = (z * 8 + p.n) & 63;
    const s = isin(a);
    const c = icos(a);
    const x1 = clamp8(3 + idiv(c * 6, 128));
    const y1 = clamp8(3 + idiv(s * 6, 128));
    const x2 = clamp8(3 - idiv(c * 6, 128));
    const y2 = clamp8(3 - idiv(s * 6, 128));
    setLED(p.frame, x1, y1, z);
    setLED(p.frame, x2, y2, z);
    if ((z & 1) === 0) line(p, x1, y1, x2, y2, z);
  }
  p.n = (p.n + 1) & 63;
};

// 13 heartbeat sphere
INIT[13] = (p) => {
  p.n = 0;
};
UPDATE[13] = (p) => {
  clear(p);
  const r = BEAT[p.n & 15];
  const hi = r * r;
  for (let z = 0; z < 8; z++) {
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        if (dist2(x, y, z) <= hi) setLED(p.frame, x, y, z);
      }
    }
  }
  p.n++;
};

// 14 stars + rare meteor
INIT[14] = (p) => {
  for (let i = 0; i < 14; i++) {
    p.x[i] = p.rand(8);
    p.y[i] = p.rand(8);
    p.z[i] = p.rand(8);
    p.life[i] = p.rand(6);
  }
  p.ax = 0;
};
UPDATE[14] = (p) => {
  clear(p);
  for (let i = 0; i < 14; i++) {
    p.life[i]++;
    if (p.life[i] & 3) setLED(p.frame, p.x[i], p.y[i], p.z[i]);
    if (p.rand(36) === 0) {
      p.x[i] = p.rand(8);
      p.y[i] = p.rand(8);
      p.z[i] = p.rand(8);
    }
  }
  if (p.ax === 0) {
    if (p.rand(18) === 0) {
      p.ax = 1;
      p.x[15] = p.rand(8);
      p.y[15] = p.rand(8);
      p.z[15] = 7;
      p.vx[0] = p.rand(3) - 1;
      p.vy[0] = p.rand(3) - 1;
      p.life[15] = 6;
    }
  } else {
    setLED(p.frame, p.x[15], p.y[15], p.z[15]);
    setLED(p.frame, p.x[15] - p.vx[0], p.y[15] - p.vy[0], p.z[15] + 1);
    p.x[15] += p.vx[0];
    p.y[15] += p.vy[0];
    p.z[15]--;
    p.life[15]--;
    if (p.life[15] === 0 || p.z[15] < 0) p.ax = 0;
  }
};

// 15 fire columns
INIT[15] = (p) => {
  p.heat.fill(0);
};
UPDATE[15] = (p) => {
  for (let i = 0; i < 64; i++) {
    let h = p.heat[i];
    const cool = 8 + ((i + p.n) & 3) * 4;
    h = h > cool ? h - cool : 0;
    p.heat[i] = h;
  }
  for (let k = 0; k < 5; k++) p.heat[p.rand(64)] = 220 + p.rand(36);
  // a little sideways spread so flames aren't only needles
  for (let i = 0; i < 64; i++) {
    if (p.heat[i] > 160 && p.rand(3) === 0) {
      const n = i + (p.rand(2) === 0 ? 1 : 8);
      if (n < 64 && p.heat[n] < p.heat[i]) p.heat[n] = p.heat[i] >> 1;
    }
  }
  clear(p);
  for (let i = 0; i < 64; i++) {
    const x = i & 7;
    const y = i >> 3;
    const levels = p.heat[i] >> 5;
    for (let z = 0; z < levels; z++) setLED(p.frame, x, y, z);
  }
  p.n++;
};

// 16 two spherical wavefronts crossing — thin shells, not a solid blob
INIT[16] = (p) => {
  p.n = 0;
};
UPDATE[16] = (p) => {
  clear(p);
  const w1 = p.n % 12;
  const w2 = (p.n + 5) % 12;
  for (let z = 0; z < 8; z++) {
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        if (adist(x, y, z, 1, 1, 2) === w1 || adist(x, y, z, 6, 5, 6) === w2) {
          setLED(p.frame, x, y, z);
        }
      }
    }
  }
  p.n++;
};

// 17 lightning — no full-cube strobe (that pulsed ~0.5 A from the Uno)
INIT[17] = (p) => {
  p.n = 0;
};
UPDATE[17] = (p) => {
  clear(p);
  p.n++;
  if (p.rand(7) === 0) return;
  let x = 1 + p.rand(6);
  let y = 1 + p.rand(6);
  const branchAt = 2 + p.rand(4);
  let bx = x;
  let by = y;
  let bvx = p.rand(3) - 1;
  let bvy = p.rand(3) - 1;
  for (let z = 7; z >= 0; z--) {
    setLED(p.frame, x, y, z);
    if ((z & 1) === 0) setLED(p.frame, clamp8(x + 1), y, z);
    if (z === branchAt) {
      bx = x;
      by = y;
    }
    if (p.rand(2) === 0) x = clamp8(x + p.rand(3) - 1);
    if (p.rand(2) === 0) y = clamp8(y + p.rand(3) - 1);
  }
  for (let z = branchAt; z >= 1; z--) {
    setLED(p.frame, bx, by, z);
    bx = clamp8(bx + bvx);
    by = clamp8(by + bvy);
  }
};

// 18 bouncing 2×2×2, kept inside so it never clips
INIT[18] = (p) => {
  p.x[0] = 32;
  p.y[0] = 48;
  p.z[0] = 80;
  p.vx[0] = 5;
  p.vy[0] = -4;
  p.vz[0] = -6;
  p.x[1] = 2;
  p.y[1] = 3;
  p.z[1] = 5;
  p.x[2] = 2;
  p.y[2] = 3;
  p.z[2] = 5;
};
UPDATE[18] = (p) => {
  p.x[2] = p.x[1];
  p.y[2] = p.y[1];
  p.z[2] = p.z[1];
  p.x[1] = p.x[0] >> 4;
  p.y[1] = p.y[0] >> 4;
  p.z[1] = p.z[0] >> 4;
  p.x[0] += p.vx[0];
  p.y[0] += p.vy[0];
  p.z[0] += p.vz[0];
  if (p.x[0] < 0) {
    p.x[0] = 0;
    p.vx[0] = Math.abs(p.vx[0]);
  } else if (p.x[0] > 96) {
    p.x[0] = 96;
    p.vx[0] = -Math.abs(p.vx[0]);
  }
  if (p.y[0] < 0) {
    p.y[0] = 0;
    p.vy[0] = Math.abs(p.vy[0]);
  } else if (p.y[0] > 96) {
    p.y[0] = 96;
    p.vy[0] = -Math.abs(p.vy[0]);
  }
  if (p.z[0] < 0) {
    p.z[0] = 0;
    p.vz[0] = Math.abs(p.vz[0]);
  } else if (p.z[0] > 96) {
    p.z[0] = 96;
    p.vz[0] = -Math.abs(p.vz[0]);
  }
  clear(p);
  setLED(p.frame, p.x[2], p.y[2], p.z[2]);
  setLED(p.frame, p.x[1], p.y[1], p.z[1]);
  const ox = p.x[0] >> 4;
  const oy = p.y[0] >> 4;
  const oz = p.z[0] >> 4;
  for (let dz = 0; dz < 2; dz++) {
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) setLED(p.frame, ox + dx, oy + dy, oz + dz);
    }
  }
};

// 19 wireframe cube, 12 edges
INIT[19] = (p) => {
  p.ay = 0;
  p.ax = 8;
};
UPDATE[19] = (p) => {
  clear(p);
  const proj: number[] = [];
  for (let i = 0; i < 8; i++) {
    const c = CORNERS[i];
    const v = project(c[0], c[1], c[2], p.ay & 63, p.ax & 63);
    proj.push(v[0], v[1], v[2]);
  }
  for (let e = 0; e < 12; e++) {
    const a = EDGES[e][0] * 3;
    const b = EDGES[e][1] * 3;
    for (let s = 0; s <= 4; s++) {
      const x = idiv(proj[a] * (4 - s) + proj[b] * s, 4);
      const y = idiv(proj[a + 1] * (4 - s) + proj[b + 1] * s, 4);
      const z = idiv(proj[a + 2] * (4 - s) + proj[b + 2] * s, 4);
      setLED(p.frame, x, y, z);
    }
  }
  p.ay = (p.ay + 1) & 63;
  if (p.ay & 1) p.ax = (p.ax + 1) & 63;
};

export class CubeEngine {
  frame = new Uint8Array(64);
  effect = 6;
  off = false;
  auto = false;
  brightness = 3;
  speed = 100;
  private acc = 0;
  private autoAcc = 0;
  private blanked = false;
  private pool: Pool;

  constructor(effect = 6) {
    const self = this;
    this.pool = {
      frame: this.frame,
      n: 0,
      dir: 1,
      ax: 0,
      ay: 0,
      x: new Int16Array(16),
      y: new Int16Array(16),
      z: new Int16Array(16),
      vx: new Int8Array(16),
      vy: new Int8Array(16),
      vz: new Int8Array(16),
      life: new Uint8Array(16),
      heat: new Uint8Array(64),
      rand: (n: number) => {
        self.rng ^= self.rng << 13;
        self.rng ^= self.rng >>> 17;
        self.rng ^= self.rng << 5;
        const u = self.rng >>> 0;
        return n <= 1 ? 0 : u % n;
      },
    };
    this.rng = 0xC0FFEE ^ (effect * 997);
    this.setEffect(effect);
  }

  private rng: number;

  setEffect(e: number) {
    this.effect = ((e % 20) + 20) % 20;
    this.off = false;
    this.blanked = false;
    this.acc = 0;
    INIT[this.effect](this.pool);
    UPDATE[this.effect](this.pool);
  }

  /** Step the simulation. Returns true when the framebuffer changed. */
  tick(dtMs: number): boolean {
    const dt = Math.min(100, Math.max(0, dtMs));
    if (this.off) {
      if (!this.blanked) {
        this.frame.fill(0);
        this.blanked = true;
        return true;
      }
      return false;
    }
    this.blanked = false;
    let changed = false;
    const base = EFFECTS[this.effect].ms;
    const iv = Math.max(16, Math.round((base * 100) / this.speed));
    this.acc += dt;
    let steps = 0;
    while (this.acc >= iv && steps < 2) {
      this.acc -= iv;
      UPDATE[this.effect](this.pool);
      steps++;
      changed = true;
    }
    if (this.acc > iv * 4) this.acc = 0;
    if (this.auto) {
      this.autoAcc += dt;
      const autoIv = Math.round((AUTO_MS * 100) / this.speed);
      if (this.autoAcc >= autoIv) {
        this.autoAcc = 0;
        this.setEffect(this.effect + 1);
        changed = true;
      }
    } else {
      this.autoAcc = 0;
    }
    return changed;
  }
}
