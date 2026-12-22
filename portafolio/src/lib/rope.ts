/** Cable simulado con Verlet: un extremo fijo en el panel y un plug con peso en el otro. */
export type Point = { x: number; y: number; px: number; py: number };
export type RopeState = 'free' | 'drag' | 'fly' | 'in';

const NODES = 20;
const GRAVITY = 0.85;
const DAMPING = 0.982;
const ITERATIONS = 18;

export class Rope {
	points: Point[] = [];
	state: RopeState = 'free';
	length: number;
	angle = Math.PI / 2;
	/** Punto al que se amarra el extremo libre mientras no cuelga */
	hold = { x: 0, y: 0 };

	constructor(
		public anchor: { x: number; y: number },
		public restLength: number,
		public sag: number
	) {
		this.length = restLength;
		for (let i = 0; i < NODES; i++) {
			const y = anchor.y + (restLength * i) / (NODES - 1);
			this.points.push({ x: anchor.x, y, px: anchor.x, py: y });
		}
	}

	get end() {
		return this.points[NODES - 1];
	}

	/** Largo necesario para llegar al agarre con una curva de cable, sin quedar tenso. */
	private targetLength() {
		if (this.state === 'free') return this.restLength;
		const d = Math.hypot(this.hold.x - this.anchor.x, this.hold.y - this.anchor.y) || 1;
		return d + Math.min(1.7 * this.sag, (8 * this.sag * this.sag) / (3 * d));
	}

	push(dx: number, dy: number, from = 1) {
		for (let i = from; i < NODES; i++) {
			this.points[i].px -= dx;
			this.points[i].py -= dy;
		}
	}

	/** Coloca el cable cerca de su reposo, para mostrarlo sin animación. */
	lay() {
		const free = this.state === 'free';
		this.length = this.targetLength();
		this.points.forEach((q, i) => {
			const k = i / (NODES - 1);
			q.x = free ? this.anchor.x : this.anchor.x + (this.hold.x - this.anchor.x) * k;
			q.y = free
				? this.anchor.y + this.length * k
				: this.anchor.y + (this.hold.y - this.anchor.y) * k + 4 * this.sag * k * (1 - k);
			q.px = q.x;
			q.py = q.y;
		});
		this.angle = free ? Math.PI / 2 : -Math.PI / 2;
	}

	/** Avanza un cuadro y devuelve cuánto se movió el punto más rápido. */
	step(): number {
		const p = this.points;
		const target = this.targetLength();
		const diff = target - this.length;
		// El cable sale rápido del panel y se recoge con más calma.
		this.length += diff > 0 ? diff * 0.4 : Math.max(diff * 0.09, -26);
		const seg = this.length / (NODES - 1);

		for (let i = 1; i < NODES; i++) {
			const q = p[i];
			const vx = (q.x - q.px) * DAMPING;
			const vy = (q.y - q.py) * DAMPING;
			q.px = q.x;
			q.py = q.y;
			q.x += vx;
			q.y += vy + GRAVITY * (i > NODES - 4 ? 1.5 : 1);
		}

		// El panel es sólido: un cable suelto no puede azotar por encima de su salida.
		if (this.state === 'free')
			for (let i = 1; i < NODES; i++) {
				const floor = this.anchor.y + 6;
				if (p[i].y < floor) {
					p[i].y = floor;
					p[i].py = floor;
					p[i].px += (p[i].x - p[i].px) * 0.3;
				}
			}

		for (let k = 0; k < ITERATIONS; k++) {
			this.pin(seg);
			for (let i = 0; i < NODES - 1; i++) this.link(i, i + 1, seg, 1);
			// Rigidez: mayor junto al plug, como el hule de un conector real.
			for (let i = 0; i < NODES - 2; i++) {
				const nearPlug = i > NODES - 6;
				this.link(i, i + 2, seg * 2, nearPlug ? 0.35 : 0.04, true);
			}
		}
		this.pin(seg);

		let fastest = Math.abs(diff) > 0.5 ? 1 : 0;
		for (const q of p) fastest = Math.max(fastest, Math.hypot(q.x - q.px, q.y - q.py));
		return fastest;
	}

	private pin(seg: number) {
		const p = this.points;
		p[0].x = this.anchor.x;
		p[0].y = this.anchor.y;
		p[1].x += (this.anchor.x - p[1].x) * 0.6;
		if (this.state === 'free') return;
		const e = this.end;
		e.x = this.hold.x;
		e.y = this.hold.y;
		if (this.state === 'in') {
			const q = p[NODES - 2];
			q.x += (e.x - q.x) * 0.8;
			q.y += (e.y + seg - q.y) * 0.8;
		}
	}

	private link(a: number, b: number, dist: number, k: number, onlyExpand = false) {
		const p = this.points[a];
		const q = this.points[b];
		const dx = q.x - p.x;
		const dy = q.y - p.y;
		const d = Math.hypot(dx, dy) || 0.001;
		if (onlyExpand && d >= dist) return;
		const wa = a === 0 ? 0 : 1;
		const wb = b === NODES - 1 && this.state !== 'free' ? 0 : 1;
		if (wa + wb === 0) return;
		const f = (((d - dist) / d) * k) / (wa + wb);
		p.x += dx * f * wa;
		p.y += dy * f * wa;
		q.x -= dx * f * wb;
		q.y -= dy * f * wb;
	}

	/** Dirección natural del plug: la prolongación del cable. */
	naturalAngle() {
		const a = this.points[NODES - 3];
		const e = this.end;
		return Math.atan2(e.y - a.y, e.x - a.x);
	}

	turnTo(target: number, amount: number) {
		let d = target - this.angle;
		d = Math.atan2(Math.sin(d), Math.cos(d));
		this.angle += d * amount;
		return Math.abs(d);
	}

	path() {
		const p = this.points;
		const f = (n: number) => n.toFixed(1);
		let d = `M${f(p[0].x)} ${f(p[0].y)}`;
		for (let i = 1; i < NODES - 1; i++) {
			const last = i === NODES - 2;
			const ex = last ? p[i + 1].x : (p[i].x + p[i + 1].x) / 2;
			const ey = last ? p[i + 1].y : (p[i].y + p[i + 1].y) / 2;
			d += `Q${f(p[i].x)} ${f(p[i].y)} ${f(ex)} ${f(ey)}`;
		}
		return d;
	}

	distanceTo(x: number, y: number) {
		let best = { d: Infinity, i: 0 };
		this.points.forEach((q, i) => {
			const d = Math.hypot(q.x - x, q.y - y);
			if (d < best.d) best = { d, i };
		});
		return best;
	}
}
