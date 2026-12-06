import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Download, c as ChevronLeft, i as Power, n as RotateCcw, o as Copy, r as Repeat, s as ChevronRight } from "../_libs/lucide-react.mjs";
import { t as create } from "../_libs/zustand.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-jdQLAag6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SIN64 = new Int8Array([
	0,
	12,
	25,
	37,
	49,
	60,
	71,
	81,
	90,
	98,
	106,
	112,
	117,
	122,
	125,
	126,
	127,
	126,
	125,
	122,
	117,
	112,
	106,
	98,
	90,
	81,
	71,
	60,
	49,
	37,
	25,
	12,
	0,
	-12,
	-25,
	-37,
	-49,
	-60,
	-71,
	-81,
	-90,
	-98,
	-106,
	-112,
	-117,
	-122,
	-125,
	-126,
	-127,
	-126,
	-125,
	-122,
	-117,
	-112,
	-106,
	-98,
	-90,
	-81,
	-71,
	-60,
	-49,
	-37,
	-25,
	-12
]);
function isin(a) {
	return SIN64[a & 63];
}
function icos(a) {
	return SIN64[a + 16 & 63];
}
function idiv(a, b) {
	return Math.trunc(a / b);
}
function setLED(frame, x, y, z) {
	if (x < 0 || y < 0 || z < 0 || x > 7 || y > 7 || z > 7) return;
	frame[(z << 3) + y] |= 1 << x;
}
function clamp8(v) {
	if (v < 0) return 0;
	if (v > 7) return 7;
	return v;
}
function dist2(x, y, z) {
	const dx = x * 2 - 7;
	const dy = y * 2 - 7;
	const dz = z * 2 - 7;
	return dx * dx + dy * dy + dz * dz;
}
function adist(x, y, z, x0, y0, z0) {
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
function toVox(v) {
	let s = v + 112;
	if (s < 0) s = 0;
	let q = idiv(s * 8, 225);
	if (q > 7) q = 7;
	return q;
}
var CORNERS = [
	[
		-100,
		-100,
		-100
	],
	[
		100,
		-100,
		-100
	],
	[
		-100,
		100,
		-100
	],
	[
		100,
		100,
		-100
	],
	[
		-100,
		-100,
		100
	],
	[
		100,
		-100,
		100
	],
	[
		-100,
		100,
		100
	],
	[
		100,
		100,
		100
	]
];
var EDGES = [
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
	[3, 7]
];
var BEAT = [
	2,
	3,
	5,
	7,
	5,
	3,
	2,
	5,
	9,
	12,
	8,
	4,
	2,
	2,
	2,
	2
];
var EFFECTS = [
	{
		id: 0,
		group: 0,
		name: "Dâng đầy",
		hint: "Lớp sáng dâng từ đáy rồi rút xuống",
		ms: 90
	},
	{
		id: 1,
		group: 0,
		name: "Nhịp thở",
		hint: "Khối đặc ở giữa nở ra rồi khép lại",
		ms: 80
	},
	{
		id: 2,
		group: 0,
		name: "Mưa rơi",
		hint: "Giọt rơi từ đỉnh, tóe khi chạm đáy",
		ms: 70
	},
	{
		id: 3,
		group: 0,
		name: "Đom đóm",
		hint: "Một đàn điểm sáng đi lang thang",
		ms: 80
	},
	{
		id: 4,
		group: 0,
		name: "Mặt phẳng",
		hint: "Một lớp quét lần lượt trục Z, Y, X",
		ms: 70
	},
	{
		id: 5,
		group: 1,
		name: "Rắn cột",
		hint: "Cột dọc bò theo hàng trên mặt đáy",
		ms: 45
	},
	{
		id: 6,
		group: 1,
		name: "Vỏ cầu",
		hint: "Mặt cầu rỗng nở ra từ tâm",
		ms: 80
	},
	{
		id: 7,
		group: 1,
		name: "Cầu đặc",
		hint: "Khối cầu đặc co về tâm rồi nở",
		ms: 80
	},
	{
		id: 8,
		group: 1,
		name: "Bước chân",
		hint: "Một voxel đi ngẫu nhiên, để lại đuôi",
		ms: 55
	},
	{
		id: 9,
		group: 1,
		name: "Sóng chéo",
		hint: "Hai mặt chéo trôi qua khối",
		ms: 50
	},
	{
		id: 10,
		group: 2,
		name: "Pháo hoa",
		hint: "Tên lửa bay lên rồi nổ thành tàn",
		ms: 40
	},
	{
		id: 11,
		group: 2,
		name: "Mưa matrix",
		hint: "Cột sáng rơi xuống, đuôi ở phía trên",
		ms: 55
	},
	{
		id: 12,
		group: 2,
		name: "Xoắn kép",
		hint: "Hai chuỗi xoắn và các cầu nối",
		ms: 70
	},
	{
		id: 13,
		group: 2,
		name: "Tim đập",
		hint: "Cầu nở theo nhịp lub-dub",
		ms: 50
	},
	{
		id: 14,
		group: 2,
		name: "Bầu trời",
		hint: "Sao nhấp nháy, thỉnh thoảng một sao băng",
		ms: 70
	},
	{
		id: 15,
		group: 3,
		name: "Lửa",
		hint: "Cột lửa bốc lên từ đáy rồi tàn",
		ms: 55
	},
	{
		id: 16,
		group: 3,
		name: "Giao thoa",
		hint: "Hai nguồn sóng cầu chồng lên nhau",
		ms: 50
	},
	{
		id: 17,
		group: 3,
		name: "Sét",
		hint: "Tia ziczac từ đỉnh xuống đáy",
		ms: 60
	},
	{
		id: 18,
		group: 3,
		name: "Bóng nảy",
		hint: "Khối 2×2×2 nảy trong lòng, có vệt",
		ms: 36
	},
	{
		id: 19,
		group: 3,
		name: "Khối xoay",
		hint: "Khung lập phương 12 cạnh xoay 3D",
		ms: 50
	}
];
var GROUPS = [
	{
		pin: "A0",
		name: "Nền",
		range: "0–4"
	},
	{
		pin: "A1",
		name: "Hình",
		range: "5–9"
	},
	{
		pin: "A2",
		name: "Sóng",
		range: "10–14"
	},
	{
		pin: "A3",
		name: "Dày",
		range: "15–19"
	}
];
var LEDS = [
	{
		id: "red",
		label: "Đỏ",
		vf: 2,
		color: "#ff4a28",
		glow: "#ffb199"
	},
	{
		id: "amber",
		label: "Hổ phách",
		vf: 2.1,
		color: "#ff8a1e",
		glow: "#ffd0a2"
	},
	{
		id: "green",
		label: "Lục",
		vf: 2.15,
		color: "#5dff78",
		glow: "#c8ffd4"
	},
	{
		id: "blue",
		label: "Lam",
		vf: 3.15,
		color: "#4c92ff",
		glow: "#c5dbff"
	}
];
var AUTO_MS = 8e3;
function pressGroup(current, group) {
	const base = group * 5;
	if (current >= base && current < base + 5) return base + (current - base + 1) % 5;
	return base;
}
function countLayers(frame) {
	let total = 0;
	let max = 0;
	for (let z = 0; z < 8; z++) {
		let n = 0;
		for (let y = 0; y < 8; y++) {
			let v = frame[(z << 3) + y];
			v = v - (v >> 1 & 85);
			v = (v & 51) + (v >> 2 & 51);
			n += v + (v >> 4) & 15;
		}
		total += n;
		if (n > max) max = n;
	}
	return {
		total,
		max
	};
}
/** Average and peak supply current, in mA, for this logical frame. */
function supplyMa(total, maxLayer, brightness, vf, split) {
	const ledMa = Math.max(0, (5 - vf) / 330 * 1e3);
	const col = split ? .5 : 1;
	const pwm = brightness / 4;
	return {
		avg: ledMa * total * col * pwm / 8,
		peak: ledMa * maxLayer * col,
		ledMa
	};
}
function clear(p) {
	p.frame.fill(0);
}
function line(p, x0, y0, x1, y1, z) {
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
function project(x, y, z, ay, ax) {
	const cy = icos(ay);
	const sy = isin(ay);
	const cx = icos(ax);
	const sx = isin(ax);
	const rx = idiv(x * cy - z * sy, 127);
	const rz = idiv(x * sy + z * cy, 127);
	const ny = idiv(y * cx - rz * sx, 127);
	const nz = idiv(y * sx + rz * cx, 127);
	return [
		toVox(rx),
		toVox(ny),
		toVox(nz)
	];
}
var INIT = [];
var UPDATE = [];
INIT[0] = (p) => {
	p.n = 0;
	p.dir = 1;
};
UPDATE[0] = (p) => {
	clear(p);
	const fill = p.dir > 0 ? p.n : p.n;
	for (let z = 0; z < fill && z < 8; z++) for (let y = 0; y < 8; y++) p.frame[(z << 3) + y] = 255;
	p.n += p.dir;
	if (p.n > 8) {
		p.n = 8;
		p.dir = -1;
	} else if (p.n < 0) {
		p.n = 0;
		p.dir = 1;
	}
};
INIT[1] = (p) => {
	p.n = 0;
};
UPDATE[1] = (p) => {
	clear(p);
	const size = (p.n < 8 ? p.n : 15 - p.n) + 1;
	const o = 8 - size >> 1;
	for (let z = o; z < o + size; z++) for (let y = o; y < o + size; y++) for (let x = o; x < o + size; x++) setLED(p.frame, x, y, z);
	p.n = p.n + 1 & 15;
};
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
INIT[4] = (p) => {
	p.n = 0;
	p.ax = 0;
};
UPDATE[4] = (p) => {
	clear(p);
	const pos = p.n;
	if (p.ax === 0) for (let y = 0; y < 8; y++) p.frame[(pos << 3) + y] = 255;
	else if (p.ax === 1) for (let z = 0; z < 8; z++) p.frame[(z << 3) + pos] = 255;
	else for (let z = 0; z < 8; z++) for (let y = 0; y < 8; y++) setLED(p.frame, pos, y, z);
	p.n++;
	if (p.n > 7) {
		p.n = 0;
		p.ax = (p.ax + 1) % 3;
	}
};
INIT[5] = (p) => {
	p.n = 0;
};
UPDATE[5] = (p) => {
	clear(p);
	for (let t = 0; t < 4; t++) {
		const i = p.n - t + 64 & 63;
		const yy = i >> 3;
		let xx = i & 7;
		if (yy & 1) xx = 7 - xx;
		for (let z = 0; z < 8; z++) setLED(p.frame, xx, yy, z);
	}
	p.n = p.n + 1 & 63;
};
INIT[6] = (p) => {
	p.n = 6;
};
UPDATE[6] = (p) => {
	clear(p);
	const r = p.n;
	const hi = r * r;
	const lo = r > 2 ? (r - 2) * (r - 2) : 0;
	for (let z = 0; z < 8; z++) for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
		const d = dist2(x, y, z);
		if (d >= lo && d <= hi) setLED(p.frame, x, y, z);
	}
	p.n++;
	if (p.n > 14) p.n = 2;
};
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
	for (let z = 0; z < 8; z++) for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (dist2(x, y, z) <= hi) setLED(p.frame, x, y, z);
	p.n += p.dir;
	if (p.n < 2) {
		p.n = 2;
		p.dir = 1;
	} else if (p.n > 13) {
		p.n = 13;
		p.dir = -1;
	}
};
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
INIT[9] = (p) => {
	p.n = 0;
};
UPDATE[9] = (p) => {
	clear(p);
	const ph = p.n & 7;
	for (let z = 0; z < 8; z++) for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
		const m = x + y + z + ph & 7;
		if (m === 0 || m === 4) setLED(p.frame, x, y, z);
	}
	p.n++;
};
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
				const ang = i * 9 & 63;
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
INIT[12] = (p) => {
	p.n = 0;
};
UPDATE[12] = (p) => {
	clear(p);
	for (let z = 0; z < 8; z++) {
		const a = z * 8 + p.n & 63;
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
	p.n = p.n + 1 & 63;
};
INIT[13] = (p) => {
	p.n = 0;
};
UPDATE[13] = (p) => {
	clear(p);
	const r = BEAT[p.n & 15];
	const hi = r * r;
	for (let z = 0; z < 8; z++) for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (dist2(x, y, z) <= hi) setLED(p.frame, x, y, z);
	p.n++;
};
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
INIT[15] = (p) => {
	p.heat.fill(0);
};
UPDATE[15] = (p) => {
	for (let i = 0; i < 64; i++) {
		let h = p.heat[i];
		const cool = 8 + (i + p.n & 3) * 4;
		h = h > cool ? h - cool : 0;
		p.heat[i] = h;
	}
	for (let k = 0; k < 5; k++) p.heat[p.rand(64)] = 220 + p.rand(36);
	for (let i = 0; i < 64; i++) if (p.heat[i] > 160 && p.rand(3) === 0) {
		const n = i + (p.rand(2) === 0 ? 1 : 8);
		if (n < 64 && p.heat[n] < p.heat[i]) p.heat[n] = p.heat[i] >> 1;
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
INIT[16] = (p) => {
	p.n = 0;
};
UPDATE[16] = (p) => {
	clear(p);
	const w1 = p.n % 12;
	const w2 = (p.n + 5) % 12;
	for (let z = 0; z < 8; z++) for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (adist(x, y, z, 1, 1, 2) === w1 || adist(x, y, z, 6, 5, 6) === w2) setLED(p.frame, x, y, z);
	p.n++;
};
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
	for (let dz = 0; dz < 2; dz++) for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) setLED(p.frame, ox + dx, oy + dy, oz + dz);
};
INIT[19] = (p) => {
	p.ay = 0;
	p.ax = 8;
};
UPDATE[19] = (p) => {
	clear(p);
	const proj = [];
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
	p.ay = p.ay + 1 & 63;
	if (p.ay & 1) p.ax = p.ax + 1 & 63;
};
var CubeEngine = class {
	frame = /* @__PURE__ */ new Uint8Array(64);
	effect = 6;
	off = false;
	auto = false;
	brightness = 3;
	speed = 100;
	acc = 0;
	autoAcc = 0;
	blanked = false;
	pool;
	constructor(effect = 6) {
		const self = this;
		this.pool = {
			frame: this.frame,
			n: 0,
			dir: 1,
			ax: 0,
			ay: 0,
			x: /* @__PURE__ */ new Int16Array(16),
			y: /* @__PURE__ */ new Int16Array(16),
			z: /* @__PURE__ */ new Int16Array(16),
			vx: /* @__PURE__ */ new Int8Array(16),
			vy: /* @__PURE__ */ new Int8Array(16),
			vz: /* @__PURE__ */ new Int8Array(16),
			life: /* @__PURE__ */ new Uint8Array(16),
			heat: /* @__PURE__ */ new Uint8Array(64),
			rand: (n) => {
				self.rng ^= self.rng << 13;
				self.rng ^= self.rng >>> 17;
				self.rng ^= self.rng << 5;
				const u = self.rng >>> 0;
				return n <= 1 ? 0 : u % n;
			}
		};
		this.rng = 12648430 ^ effect * 997;
		this.setEffect(effect);
	}
	rng;
	setEffect(e) {
		this.effect = (e % 20 + 20) % 20;
		this.off = false;
		this.blanked = false;
		this.acc = 0;
		INIT[this.effect](this.pool);
		UPDATE[this.effect](this.pool);
	}
	/** Step the simulation. Returns true when the framebuffer changed. */
	tick(dtMs) {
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
		const iv = Math.max(16, Math.round(base * 100 / this.speed));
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
			const autoIv = Math.round(AUTO_MS * 100 / this.speed);
			if (this.autoAcc >= autoIv) {
				this.autoAcc = 0;
				this.setEffect(this.effect + 1);
				changed = true;
			}
		} else this.autoAcc = 0;
		return changed;
	}
};
var KEY = "cube8.v1";
var initial = {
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
	lit: 0
};
function persist(s) {
	try {
		localStorage.setItem(KEY, JSON.stringify({
			effect: s.effect,
			brightness: s.brightness,
			speed: s.speed,
			led: s.led,
			split: s.split
		}));
	} catch {}
}
var useCube = create((set, get) => ({
	...initial,
	pressGroup: (group) => {
		const next = pressGroup(get().effect, group);
		const s = {
			...get(),
			effect: next,
			off: false,
			auto: false,
			nonce: get().nonce + 1
		};
		set(s);
		persist(s);
	},
	stepEffect: (delta) => {
		const effect = (get().effect + delta + 20) % 20;
		const s = {
			...get(),
			effect,
			off: false,
			auto: false,
			nonce: get().nonce + 1
		};
		set(s);
		persist(s);
	},
	toggleOff: () => set({ off: !get().off }),
	toggleAuto: () => set({
		auto: !get().auto,
		off: false
	}),
	reset: () => {
		const s = {
			...get(),
			effect: 0,
			off: false,
			auto: false,
			nonce: get().nonce + 1
		};
		set(s);
		persist(s);
	},
	setBrightness: (n) => {
		const brightness = Math.min(4, Math.max(1, n));
		set({ brightness });
		persist({
			...get(),
			brightness
		});
	},
	setSpeed: (n) => {
		set({ speed: n });
		persist({
			...get(),
			speed: n
		});
	},
	setLed: (id) => {
		if (!LEDS.some((l) => l.id === id)) return;
		set({ led: id });
		persist({
			...get(),
			led: id
		});
	},
	toggleSplit: () => {
		const split = !get().split;
		set({ split });
		persist({
			...get(),
			split
		});
	},
	syncEffect: (effect) => {
		if (get().effect === effect) return;
		set({ effect });
		persist({
			...get(),
			effect
		});
	},
	setMeter: (lit, avgMa, peakMa) => {
		const g = get();
		if (g.lit === lit && g.avgMa === avgMa && g.peakMa === peakMa) return;
		set({
			lit,
			avgMa,
			peakMa
		});
	},
	hydrate: () => {
		try {
			const raw = localStorage.getItem(KEY);
			if (!raw) return;
			const data = JSON.parse(raw);
			set({
				effect: typeof data.effect === "number" ? data.effect % 20 : 6,
				brightness: typeof data.brightness === "number" ? Math.min(4, Math.max(1, data.brightness)) : 3,
				speed: typeof data.speed === "number" ? data.speed : 100,
				led: LEDS.some((l) => l.id === data.led) ? data.led : "amber",
				split: typeof data.split === "boolean" ? data.split : true,
				nonce: get().nonce + 1,
				off: false,
				auto: false
			});
		} catch {}
	}
}));
var GAP = .46;
var CubeStage = (0, import_react.memo)(function CubeStage() {
	const host = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const el = host.current;
		if (!el) return;
		let dead = false;
		let cleanup = () => {};
		(async () => {
			const THREE = await import("../_libs/three.mjs").then((n) => n.t);
			if (dead || !host.current) return;
			useCube.getState().hydrate();
			const boot = useCube.getState();
			const engine = new CubeEngine(boot.effect);
			let nonce = boot.nonce;
			const scene = new THREE.Scene();
			scene.background = new THREE.Color(790033);
			scene.fog = new THREE.Fog(790033, 12, 22);
			const camera = new THREE.PerspectiveCamera(30, 1, .1, 40);
			const renderer = new THREE.WebGLRenderer({
				antialias: true,
				alpha: false,
				powerPreference: "high-performance"
			});
			renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
			renderer.outputColorSpace = THREE.SRGBColorSpace;
			renderer.toneMapping = THREE.NoToneMapping;
			el.appendChild(renderer.domElement);
			scene.add(new THREE.AmbientLight(16777215, .4));
			const key = new THREE.DirectionalLight(16773604, 1.25);
			key.position.set(4.5, 7, 3);
			scene.add(key);
			const rim = new THREE.DirectionalLight(12965088, .45);
			rim.position.set(-5, 2.5, -4);
			scene.add(rim);
			const metal = new THREE.MeshStandardMaterial({
				color: 3949904,
				metalness: .72,
				roughness: .32
			});
			const deckMat = new THREE.MeshStandardMaterial({
				color: 1185307,
				metalness: .4,
				roughness: .62
			});
			const padMat = new THREE.MeshStandardMaterial({
				color: 1712412,
				metalness: .25,
				roughness: .7
			});
			const E = 1.82;
			const y0 = -1.64;
			const y1 = 1.7;
			const corners = [
				[-1.82, -1.82],
				[E, -1.82],
				[E, E],
				[-1.82, E]
			];
			const rodGeo = new THREE.CylinderGeometry(.028, .028, 1, 8);
			function rod(x1, yA, z1, x2, yB, z2) {
				const dir = new THREE.Vector3(x2 - x1, yB - yA, z2 - z1);
				const len = dir.length();
				const mesh = new THREE.Mesh(rodGeo, metal);
				mesh.scale.set(1, len, 1);
				mesh.position.set((x1 + x2) / 2, (yA + yB) / 2, (z1 + z2) / 2);
				mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
				scene.add(mesh);
			}
			for (const [x, z] of corners) rod(x, y0, z, x, y1, z);
			for (let i = 0; i < 4; i++) {
				const a = corners[i];
				const b = corners[(i + 1) % 4];
				rod(a[0], y0, a[1], b[0], y0, b[1]);
				rod(a[0], y1, a[1], b[0], y1, b[1]);
			}
			const base = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.55, .16, 48), deckMat);
			base.position.y = -1.7999999999999998;
			scene.add(base);
			const pad = new THREE.Mesh(new THREE.BoxGeometry(3.35, .05, 3.35), padMat);
			pad.position.y = -1.68;
			scene.add(pad);
			const bodyGeo = new THREE.SphereGeometry(.092, 14, 10);
			const haloGeo = new THREE.SphereGeometry(.2, 10, 8);
			const bodyMat = new THREE.MeshBasicMaterial({
				color: 16777215,
				toneMapped: false
			});
			const haloMat = new THREE.MeshBasicMaterial({
				color: 16777215,
				transparent: true,
				opacity: .34,
				blending: THREE.AdditiveBlending,
				depthWrite: false,
				toneMapped: false
			});
			const body = new THREE.InstancedMesh(bodyGeo, bodyMat, 512);
			const halo = new THREE.InstancedMesh(haloGeo, haloMat, 512);
			body.frustumCulled = false;
			halo.frustumCulled = false;
			const dummy = new THREE.Object3D();
			let n = 0;
			for (let z = 0; z < 8; z++) for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
				dummy.position.set((x - 3.5) * GAP, (z - 3.5) * GAP, (y - 3.5) * GAP);
				dummy.updateMatrix();
				body.setMatrixAt(n, dummy.matrix);
				halo.setMatrixAt(n, dummy.matrix);
				n++;
			}
			body.instanceMatrix.needsUpdate = true;
			halo.instanceMatrix.needsUpdate = true;
			scene.add(halo);
			scene.add(body);
			const lit = new THREE.Color();
			const dim = new THREE.Color();
			const glow = new THREE.Color();
			const black = new THREE.Color(0);
			let colorKey = "";
			function paint(force) {
				const st = useCube.getState();
				const led = LEDS.find((item) => item.id === st.led) ?? LEDS[1];
				const key = `${led.id}:${st.brightness}:${st.split}:${st.off}`;
				if (!force && key === colorKey) return;
				colorKey = key;
				const punch = (.4 + .6 * (st.brightness / 4)) * (st.split ? .8 : 1);
				lit.set(led.color).multiplyScalar(punch);
				dim.set(led.color).multiplyScalar(.075);
				glow.set(led.glow).multiplyScalar(.5 * punch);
				const frame = engine.frame;
				let i = 0;
				for (let z = 0; z < 8; z++) for (let y = 0; y < 8; y++) {
					const bits = frame[(z << 3) + y];
					for (let x = 0; x < 8; x++) {
						const on = (bits >> x & 1) === 1 && !st.off;
						body.setColorAt(i, on ? lit : dim);
						halo.setColorAt(i, on ? glow : black);
						i++;
					}
				}
				if (body.instanceColor) body.instanceColor.needsUpdate = true;
				if (halo.instanceColor) halo.instanceColor.needsUpdate = true;
			}
			let az = .62;
			let pol = 1;
			let dist = 8.15;
			const pointers = /* @__PURE__ */ new Map();
			let lastPinch = 0;
			let idle = 0;
			const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			function applyCam() {
				const sp = Math.sin(pol);
				camera.position.set(sp * Math.sin(az) * dist, Math.cos(pol) * dist - .15, sp * Math.cos(az) * dist);
				camera.lookAt(0, -.12, 0);
			}
			applyCam();
			function resize() {
				const w = el.clientWidth || 1;
				const h = el.clientHeight || 1;
				camera.aspect = w / h;
				camera.updateProjectionMatrix();
				renderer.setSize(w, h, false);
			}
			resize();
			const ro = new ResizeObserver(resize);
			ro.observe(el);
			function onDown(e) {
				pointers.set(e.pointerId, {
					x: e.clientX,
					y: e.clientY
				});
				el.setPointerCapture(e.pointerId);
				idle = 0;
			}
			function onMove(e) {
				const prev = pointers.get(e.pointerId);
				if (!prev) return;
				if (pointers.size === 1) {
					az -= (e.clientX - prev.x) * .008;
					pol = Math.min(1.32, Math.max(.38, pol + (e.clientY - prev.y) * .006));
					prev.x = e.clientX;
					prev.y = e.clientY;
					applyCam();
				} else if (pointers.size >= 2) {
					prev.x = e.clientX;
					prev.y = e.clientY;
					const pts = [...pointers.values()];
					const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
					if (lastPinch > 0) {
						dist = Math.min(12, Math.max(5.4, dist - (d - lastPinch) * .012));
						applyCam();
					}
					lastPinch = d;
				}
			}
			function onUp(e) {
				pointers.delete(e.pointerId);
				if (pointers.size < 2) lastPinch = 0;
				idle = 0;
			}
			function onWheel(e) {
				e.preventDefault();
				dist = Math.min(12, Math.max(5.4, dist + e.deltaY * .006));
				applyCam();
			}
			el.addEventListener("pointerdown", onDown);
			el.addEventListener("pointermove", onMove);
			el.addEventListener("pointerup", onUp);
			el.addEventListener("pointercancel", onUp);
			el.addEventListener("wheel", onWheel, { passive: false });
			paint(true);
			publishMeter();
			let last = performance.now();
			let hud = 0;
			let raf = 0;
			function publishMeter() {
				const st = useCube.getState();
				const led = LEDS.find((item) => item.id === st.led) ?? LEDS[1];
				const counts = countLayers(engine.frame);
				const supply = supplyMa(counts.total, counts.max, st.brightness, led.vf, st.split);
				useCube.getState().setMeter(counts.total, Math.round(supply.avg), Math.round(supply.peak));
			}
			function frame(now) {
				raf = requestAnimationFrame(frame);
				const dt = Math.min(.05, (now - last) / 1e3);
				last = now;
				const st = useCube.getState();
				if (st.nonce !== nonce) {
					engine.setEffect(st.effect);
					nonce = st.nonce;
					colorKey = "";
				}
				engine.off = st.off;
				engine.auto = st.auto;
				engine.brightness = st.brightness;
				engine.speed = st.speed;
				const changed = engine.tick(dt * 1e3);
				if (engine.effect !== useCube.getState().effect) {
					useCube.getState().syncEffect(engine.effect);
					colorKey = "";
				}
				if (changed) colorKey = "";
				paint(false);
				if (pointers.size === 0 && !reduce) {
					idle += dt;
					if (idle > 1.4) {
						az += dt * .18;
						applyCam();
					}
				}
				if (now - hud > 250) {
					hud = now;
					publishMeter();
				}
				renderer.render(scene, camera);
			}
			raf = requestAnimationFrame(frame);
			cleanup = () => {
				cancelAnimationFrame(raf);
				ro.disconnect();
				el.removeEventListener("pointerdown", onDown);
				el.removeEventListener("pointermove", onMove);
				el.removeEventListener("pointerup", onUp);
				el.removeEventListener("pointercancel", onUp);
				el.removeEventListener("wheel", onWheel);
				bodyGeo.dispose();
				haloGeo.dispose();
				rodGeo.dispose();
				bodyMat.dispose();
				haloMat.dispose();
				metal.dispose();
				deckMat.dispose();
				padMat.dispose();
				renderer.dispose();
				if (renderer.domElement.parentElement === el) el.removeChild(renderer.domElement);
			};
		})();
		return () => {
			dead = true;
			cleanup();
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: host,
		className: "absolute inset-0"
	});
});
var SPEEDS = [
	{
		id: 50,
		label: "½"
	},
	{
		id: 100,
		label: "1×"
	},
	{
		id: 150,
		label: "1½"
	},
	{
		id: 200,
		label: "2×"
	}
];
var PINS = [
	["MOSI / DS", "D11"],
	["SCK / SH", "D13"],
	["Chốt / ST", "D10"],
	["Lớp 0–5", "D2–D7"],
	["Lớp 6–7", "D8–D9"],
	["Nhóm hiệu ứng", "A0–A3"],
	["Tắt", "A4"],
	["Reset", "A5"],
	["Auto", "D12"]
];
function ControlDeck() {
	const effect = useCube((s) => s.effect);
	const off = useCube((s) => s.off);
	const auto = useCube((s) => s.auto);
	const brightness = useCube((s) => s.brightness);
	const speed = useCube((s) => s.speed);
	const led = useCube((s) => s.led);
	const split = useCube((s) => s.split);
	const avgMa = useCube((s) => s.avgMa);
	const peakMa = useCube((s) => s.peakMa);
	const lit = useCube((s) => s.lit);
	const pressGroup = useCube((s) => s.pressGroup);
	const stepEffect = useCube((s) => s.stepEffect);
	const toggleOff = useCube((s) => s.toggleOff);
	const toggleAuto = useCube((s) => s.toggleAuto);
	const reset = useCube((s) => s.reset);
	const setBrightness = useCube((s) => s.setBrightness);
	const setSpeed = useCube((s) => s.setSpeed);
	const setLed = useCube((s) => s.setLed);
	const toggleSplit = useCube((s) => s.toggleSplit);
	const info = EFFECTS[effect];
	const group = Math.floor(effect / 5);
	const ms = Math.max(16, Math.round(info.ms * 100 / speed));
	const hot = peakMa > 400;
	const ledSpec = LEDS.find((item) => item.id === led) ?? LEDS[1];
	const perLed = Math.round((5 - ledSpec.vf) / 330 * 1e3 * 10) / 10;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "kicker",
							children: [
								"Đang xem ",
								String(effect).padStart(2, "0"),
								" / 19"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 text-xl font-semibold leading-tight",
							children: off ? "Đã tắt" : info.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: info.hint
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-mono text-xs text-muted",
						children: [ms, " ms"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-surface-2 text-fg",
							onClick: () => stepEffect(-1),
							"aria-label": "Hiệu ứng trước",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-surface-2 text-fg",
							onClick: () => stepEffect(1),
							"aria-label": "Hiệu ứng sau",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "self-center text-sm text-muted",
							children: "Phím ← → · cách = auto"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "kicker",
						children: "Nút trên mạch"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 grid grid-cols-2 gap-2",
						children: GROUPS.map((item, index) => {
							const active = group === index && !off;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => pressGroup(index),
								className: clsx("flex min-h-14 flex-col items-start justify-center rounded-xl border px-3 py-2 text-left", active ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface-2 text-fg"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono text-xs tracking-wider",
									children: item.pin
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-sm font-medium",
									children: [item.name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: clsx("ml-2 font-mono text-xs", active ? "text-primary-fg" : "text-muted"),
										children: item.range
									})]
								})]
							}, item.pin);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 grid grid-cols-3 gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: toggleOff,
								className: clsx("inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2 text-sm font-medium", off ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface-2 text-fg"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Power, { className: "size-4" }), "A4"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: reset,
								className: "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-2 px-2 text-sm font-medium text-fg",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-4" }), "A5"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: toggleAuto,
								className: clsx("inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2 text-sm font-medium", auto ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface-2 text-fg"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Repeat, { className: "size-4" }), "D12"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted",
						children: "A0–A3 chỉ vòng trong nhóm 5 hiệu ứng, giống firmware. Nút nối về GND, kéo lên sẵn trên Uno."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "kicker",
						children: "Độ sáng PWM"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 grid grid-cols-4 gap-2",
						children: [
							1,
							2,
							3,
							4
						].map((step) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setBrightness(step),
							className: clsx("min-h-11 rounded-xl border font-mono text-sm", brightness === step ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface-2 text-fg"),
							children: [step, "/4"]
						}, step))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "kicker mt-4",
						children: "Tốc độ"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 grid grid-cols-4 gap-2",
						children: SPEEDS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSpeed(item.id),
							className: clsx("min-h-11 rounded-xl border font-mono text-sm", speed === item.id ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface-2 text-fg"),
							children: item.label
						}, item.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "kicker mt-4",
						children: "Màu LED trên khối"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 grid grid-cols-4 gap-2",
						children: LEDS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setLed(item.id),
							className: clsx("min-h-11 rounded-xl border text-sm", led === item.id ? "border-primary text-fg" : "border-line text-muted"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mr-1.5 inline-block size-2.5 rounded-full align-middle",
								style: { background: item.color }
							}), item.label]
						}, item.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-sm text-muted",
						children: [
							"Màu chỉ để xem thử và tính dòng. Trở 330Ω, Vf ",
							ledSpec.vf.toFixed(2),
							" V → khoảng ",
							perLed,
							" mA mỗi LED khi được cấp."
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-end justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "kicker",
								children: "Dòng lấy từ Uno"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 font-mono text-2xl font-medium text-fg",
								children: [avgMa, " mA"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted",
								children: [
									"trung bình · ",
									lit,
									" LED đang tính"
								]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: clsx("text-right font-mono text-sm", hot ? "text-primary" : "text-muted"),
							children: [
								"đỉnh ",
								peakMa,
								" mA"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "meter mt-3",
						"aria-hidden": true,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${Math.min(100, Math.max(avgMa, peakMa) / 500 * 100)}%` } }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
							className: "meter-tick",
							style: { left: "70%" }
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-1 flex justify-between font-mono text-xs text-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "0" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "USB ~350" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "500" })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: toggleSplit,
						className: clsx("mt-3 min-h-11 w-full rounded-xl border px-3 text-left text-sm", split ? "border-primary text-fg" : "border-line bg-surface-2 text-muted"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-medium text-fg",
							children: ["Chia cột ", split ? "bật" : "tắt"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-0.5 block text-muted",
							children: split ? "COLUMN_SPLIT = 1 trong file .ino. Đỉnh dòng khoảng một nửa, an toàn hơn khi cắm USB." : "Sáng gấp đôi nhưng đỉnh có thể vượt 2N2222 và cầu chì USB. Chỉ dùng khi có nguồn 5V ≥ 1A."
						})]
					}),
					hot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-primary",
						children: "Đỉnh trên 400 mA — transistor và cổng USB đang ở vùng rủi ro."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirmwareCard, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "kicker",
					children: "Chân Uno"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
					className: "mt-3 grid grid-cols-2 gap-x-3 gap-y-2",
					children: PINS.map(([name, pin]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline justify-between gap-2 border-b border-line pb-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-sm text-muted",
							children: name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "font-mono text-sm text-fg",
							children: pin
						})]
					}, pin + name))
				})]
			})
		]
	});
}
function FirmwareCard() {
	const [copied, setCopied] = (0, import_react.useState)("idle");
	const [source, setSource] = (0, import_react.useState)(null);
	async function copy() {
		try {
			const text = source ?? await (await fetch("/led-cube-8x8x8.ino")).text();
			setSource(text);
			await navigator.clipboard.writeText(text);
			setCopied("ok");
		} catch {
			setCopied("err");
		}
		window.setTimeout(() => setCopied("idle"), 1600);
	}
	async function openSource(open) {
		if (!open || source) return;
		const text = await (await fetch("/led-cube-8x8x8.ino")).text();
		setSource(text);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "kicker",
				children: "Firmware v2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mt-1 text-lg font-semibold",
				children: "Sửa quét, giảm dòng, 20 hiệu ứng số nguyên"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-3 flex flex-col gap-2 text-sm text-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Ngắt quét đọc lại SPDR để xóa cờ SPIF. Bản cũ có thể chốt 595 trước khi đủ 8 byte." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Đệm kép, khung không bị xé giữa lúc dịch bit." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Chia cột 2 pha: khối sáng hết khoảng 290 mA đỉnh thay vì ~580 mA. Mỗi 74HC595 chỉ 4 LED một lúc." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "PWM 4 nấc, mặc định 3. EEPROM nhớ hiệu ứng, độ sáng, tốc độ." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Không còn float. Mưa rơi xuống. Bóng 2×2 không cụt ở mép. Lập phương vẽ đủ 12 cạnh." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Bỏ nháy trắng cả khối và nhiễu đặc — hai kiểu đó kéo dòng đỉnh." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Lúc mở nguồn, mỗi lớp sáng một nhịp để kiểm tra transistor." })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-fg",
				children: "Base mỗi 2N2222 đi qua trở 470Ω. Đừng nối thẳng vào D2–D9. Đặt file vào thư mục cùng tên rồi mở bằng Arduino IDE, board Uno."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: "/led-cube-8x8x8.ino",
					download: true,
					className: "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-3 text-sm font-medium text-primary-fg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" }), "Tải .ino"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: copy,
					className: "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface-2 px-3 text-sm font-medium text-fg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-4" }), copied === "ok" ? "Đã chép" : copied === "err" ? "Chép lỗi" : "Chép mã"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 font-mono text-xs text-muted",
				children: "115200  ·  e0–19  b1–4  s50–200  a  o  r"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "mt-3",
				onToggle: (event) => openSource(event.currentTarget.open),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "text-sm text-fg",
					children: "Xem toàn bộ mã"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
					className: "source",
					children: source ?? "Đang tải…"
				})]
			})
		]
	});
}
function Home() {
	const effect = useCube((s) => s.effect);
	const off = useCube((s) => s.off);
	const auto = useCube((s) => s.auto);
	const avgMa = useCube((s) => s.avgMa);
	const peakMa = useCube((s) => s.peakMa);
	const info = EFFECTS[effect];
	(0, import_react.useEffect)(() => {
		function onKey(event) {
			const target = event.target;
			if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
			if (event.key === "ArrowRight") useCube.getState().stepEffect(1);
			else if (event.key === "ArrowLeft") useCube.getState().stepEffect(-1);
			else if (event.key === " ") {
				event.preventDefault();
				useCube.getState().toggleAuto();
			}
		}
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-bg text-fg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 pt-4 pb-3 lg:px-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "mark",
					"aria-hidden": true,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-lg font-semibold leading-none tracking-tight",
					children: "CUBE 8"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Khối LED 8×8×8 · Uno R3"
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-xs text-muted",
				children: auto ? "AUTO" : "THỦ CÔNG"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "layout",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "stage-wrap",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "stage",
					"aria-label": "Khối LED mô phỏng",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CubeStage, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "kicker",
								children: ["Hiệu ứng ", String(effect).padStart(2, "0")]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "mt-1 text-2xl font-semibold leading-tight",
								children: off ? "Tắt" : info.name
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-line bg-surface px-3 py-2 text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-mono text-lg leading-none",
									children: [avgMa, " mA"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 font-mono text-xs text-muted",
									children: ["đỉnh ", peakMa]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "pointer-events-none absolute inset-x-0 bottom-0 p-4 text-sm text-muted",
							children: "Kéo để xoay · hai ngón hoặc cuộn để lại gần"
						})
					]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ControlDeck, {})]
		})]
	});
}
//#endregion
export { Home as component };
