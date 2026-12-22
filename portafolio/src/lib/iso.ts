/**
 * Dibujos isométricos hechos con las mismas 6 piezas y los mismos 14 trazos, para que
 * cualquiera se pueda transformar en otro moviendo solo sus puntos.
 * Ejes: x baja a la derecha, y baja a la izquierda, z sube.
 */
export const PARTS = 6;
export const SIDES = 32;
export const LINES = 14;
/** Puntos de la cara frontal y, al final, el vector de grosor */
export const PART_SIZE = SIDES * 3 + 3;
export const LINES_AT = PARTS * PART_SIZE;
const SIZE = LINES_AT + LINES * 6;

type Pair = [number, number];
type Line = [number, number, number, number, number, number];

function rounded(w: number, h: number, r: number): Pair[] {
	const out: Pair[] = [];
	const per = SIDES / 4;
	for (let c = 0; c < 4; c++) {
		const cx = (w / 2 - r) * (c === 0 || c === 3 ? 1 : -1);
		const cy = (h / 2 - r) * (c < 2 ? 1 : -1);
		for (let i = 0; i < per; i++) {
			const a = ((c + i / (per - 1)) * Math.PI) / 2;
			out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
		}
	}
	return out;
}

/** Contorno de nube: el punto más lejano de tres círculos en cada dirección. */
function puffs(): Pair[] {
	const circles = [
		[-32, 6, 22],
		[-4, -10, 32],
		[32, 4, 24]
	];
	return Array.from({ length: SIDES }, (_, i) => {
		const a = (i / SIDES) * Math.PI * 2;
		const [dx, dy] = [Math.cos(a), Math.sin(a)];
		let far = 0;
		for (const [x, y, r] of circles) {
			const along = x * dx + y * dy;
			const inside = r * r - (x * x + y * y - along * along);
			if (inside > 0) far = Math.max(far, along + Math.sqrt(inside));
		}
		if (dy > 0) far = Math.min(far, 27 / dy);
		return [dx * far, dy * far];
	});
}

/** Pieza acostada */
const flat = (x: number, y: number, z: number, w: number, d: number, h: number, r: number) => [
	...rounded(w, d, r).flatMap(([a, b]) => [x + a, y + b, z + h]),
	0,
	0,
	-h
];
/** Pieza de pie, viendo hacia la izquierda */
const upright = (shape: Pair[], x: number, y: number, z: number, thick: number, lean = 0) => [
	...shape.flatMap(([a, b]) => [x + a, y + b * lean, z - b]),
	0,
	-thick,
	0
];
const panel = (x: number, y: number, z: number, w: number, h: number, thick: number, r: number) =>
	upright(rounded(w, h, r), x, y, z, thick);

function build(parts: number[][], lines: Line[]) {
	const all = new Float32Array(SIZE);
	parts.forEach((p, i) => all.set(p, i * PART_SIZE));
	for (let i = 0; i < LINES; i++) all.set(lines[i % lines.length], LINES_AT + i * 6);
	return all;
}
const level = (x: number, y: number, z: number, w: number): Line => [x, y, z, x + w, y, z];

const server = build(
	[0, 1, 2, 3, 4, 5].map((i) => flat(0, 0, i * 19, 66, 66, 15, 8)),
	[
		...[0, 1, 2, 3, 4, 5].flatMap((i) => [
			level(-21, 33, i * 19 + 7.5, 16),
			level(14, 33, i * 19 + 7.5, 5)
		]),
		level(-12, -4, 110, 10),
		level(6, -4, 110, 5)
	]
);

const lean = 0.2;
const code = (x: number, up: number, w: number) => level(x, -40 - (up - 42) * lean, up, w);
const laptop = build(
	[
		upright(rounded(114, 74, 7), 0, -40, 43, 4, lean),
		flat(0, 0, 0, 114, 78, 6, 8),
		flat(0, -25, 6, 96, 7, 1.5, 2),
		flat(0, -14, 6, 96, 7, 1.5, 2),
		flat(0, -3, 6, 96, 7, 1.5, 2),
		flat(0, 20, 6, 38, 22, 0.8, 3)
	],
	[
		code(-44, 70, 14),
		code(-24, 70, 26),
		code(-38, 62, 20),
		code(-38, 54, 30),
		code(-32, 46, 16),
		code(-12, 46, 10),
		code(-32, 38, 24),
		code(-38, 30, 12),
		code(-44, 22, 18),
		code(18, 58, 26),
		code(18, 50, 18),
		code(18, 42, 26),
		code(18, 34, 12),
		code(18, 26, 20)
	]
);

const phone = build(
	[
		flat(0, 0, 0, 62, 112, 7, 11),
		flat(0, 0, 7, 54, 102, 0.5, 8),
		flat(0, -26, 20, 44, 32, 3, 5),
		flat(6, 4, 30, 44, 14, 3, 4),
		flat(0, 22, 20, 44, 14, 3, 4),
		flat(0, 40, 12, 44, 14, 3, 4)
	],
	[
		level(-14, -34, 23, 24),
		level(-14, -27, 23, 16),
		level(-14, -20, 23, 20),
		level(-9, 4, 33, 4),
		level(1, 1.5, 33, 20),
		level(1, 6.5, 33, 12),
		level(-15, 22, 23, 4),
		level(-5, 19.5, 23, 20),
		level(-5, 24.5, 23, 14),
		level(-15, 40, 15, 4),
		level(-5, 37.5, 15, 20),
		level(-5, 42.5, 15, 10),
		level(-7, -47, 7.5, 14),
		level(-7, 48, 7.5, 14)
	]
);

const monitor = build(
	[
		flat(0, -4, 0, 56, 38, 3, 8),
		panel(0, -6, 14, 22, 28, 4, 3),
		panel(0, 0, 66, 150, 92, 6, 8),
		panel(-34, 10, 66, 50, 62, 2.5, 4),
		panel(28, 18, 62, 58, 68, 2.5, 4),
		panel(54, 26, 84, 20, 20, 4, 10)
	],
	[
		level(-52, 10, 88, 20),
		level(-52, 10, 80, 30),
		level(-52, 10, 72, 24),
		level(-52, 10, 56, 32),
		level(-52, 10, 48, 18),
		level(6, 18, 84, 5),
		level(17, 18, 84, 18),
		level(6, 18, 70, 5),
		level(17, 18, 70, 28),
		level(6, 18, 56, 5),
		level(17, 18, 56, 24),
		level(6, 18, 42, 5),
		level(17, 18, 42, 30),
		level(50, 26, 84, 8)
	]
);

const cloud = build(
	[
		flat(0, 6, 0, 88, 52, 5, 12),
		panel(-20, 0, 26, 9, 20, 5, 2),
		panel(0, 0, 26, 9, 20, 5, 2),
		panel(20, 0, 26, 9, 20, 5, 2),
		upright(puffs(), 0, 6, 62, 14),
		panel(0, 9, 62, 34, 34, 3, 17)
	],
	[
		[0, 9, 53, 0, 9, 71],
		[0, 9, 71, -7, 9, 64],
		[0, 9, 71, 7, 9, 64],
		[-20, 0, 16, -20, 0, 5],
		[0, 0, 16, 0, 0, 5],
		[20, 0, 16, 20, 0, 5],
		level(-30, 24, 5, 12),
		level(-10, 24, 5, 26)
	]
);

const database = build(
	[
		flat(0, 0, 0, 76, 76, 20, 38),
		flat(0, 0, 27, 76, 76, 20, 38),
		flat(0, 0, 54, 76, 76, 20, 38),
		flat(0, 0, 74, 54, 54, 0.5, 27),
		flat(62, 14, 0, 24, 24, 14, 5),
		flat(50, 50, 0, 24, 24, 24, 5)
	],
	[
		...[10, 37, 64].flatMap((z): Line[] => [
			[-14, 35.3, z, -5, 37.7, z],
			[2, 38, z, 8, 37, z],
			[16, 34.4, z, 21, 31.7, z]
		]),
		level(-12, -4, 74.5, 24),
		level(-12, 6, 74.5, 14),
		level(57, 14, 14, 10),
		level(45, 47, 24, 10),
		level(45, 53, 24, 6)
	]
);

export const shapes = [server, cloud, phone, monitor, database, laptop];
export const blank = () => new Float32Array(SIZE);
