<script lang="ts">
	import { onMount } from 'svelte';
	import { LINES, LINES_AT, PARTS, PART_SIZE, SIDES, blank, shapes } from '$lib/iso';

	/**
	 * Fondo: equipos isométricos de línea fina alrededor de cada `[data-station]`.
	 * Quietos mientras no hay scroll; al bajar viajan al siguiente cuadro y se transforman
	 * en otro equipo. Toman el color de `data-tone` y se desvanecen junto a `data-quiet`.
	 */
	type Box = { left: number; top: number; width: number; height: number };
	type Station = Box & { spots: Spot[]; el: HTMLElement; bottom: number };
	/** x, y como fracción del cuadro; `below` coloca el dibujo en el hueco bajo la sección */
	type Spot = { x: number; y: number; s: number; below?: boolean };

	const wide: Record<string, Spot[]> = {
		hero: [
			{ x: 0.27, y: -0.1, s: 0.9 },
			{ x: 0.97, y: 0.06, s: 0.95 },
			{ x: 0.82, y: 1.72, s: 1.25 },
			{ x: 0.2, y: 1.82, s: 1.1 }
		],
		pair: [
			{ x: 0.2, y: -0.07, s: 1.15 },
			{ x: 0.97, y: 0.08, s: 1 },
			{ x: 0.98, y: 1.1, s: 1.1 },
			{ x: 0.3, y: 95, s: 1.15, below: true }
		],
		flank: [
			{ x: 0.08, y: 0.13, s: 1.35 },
			{ x: 0.93, y: 0.13, s: 1.35 },
			{ x: 0.93, y: 1.12, s: 1 },
			{ x: 0.5, y: 80, s: 1.1, below: true }
		],
		trio: [
			{ x: 0.17, y: -0.02, s: 1.1 },
			{ x: 0.84, y: -0.03, s: 1.1 },
			{ x: 0.92, y: 0.95, s: 1.1 },
			{ x: 0.12, y: 0.98, s: 1.1 }
		],
		card: [
			{ x: 0.04, y: 0.02, s: 1.15 },
			{ x: 0.92, y: 0, s: 1.1 },
			{ x: 0.95, y: 1.06, s: 1 },
			{ x: 0.1, y: 1.12, s: 1.15 }
		]
	};
	/** En pantallas angostas el espacio libre está entre secciones */
	const narrow: Record<string, Spot[]> = {
		hero: [
			{ x: 0.9, y: 0.02, s: 0.6 },
			{ x: 0.06, y: 0.9, s: 0.55 },
			{ x: 0.72, y: 2.3, s: 0.65 }
		],
		default: [
			{ x: 0.12, y: -0.02, s: 0.55 },
			{ x: 0.94, y: 0.1, s: 0.55 },
			{ x: 0.7, y: 46, s: 0.62, below: true }
		]
	};

	let canvas: HTMLCanvasElement;

	onMount(() => {
		const ctx = canvas.getContext('2d')!;
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const clamp = (v: number) => Math.max(0, Math.min(1, v));
		const smooth = (v: number) => v * v * (3 - 2 * v);
		const mix = (a: number, b: number, k: number) => a + (b - a) * k;
		const rgb = (hex: string) =>
			[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as number[];
		const css = (c: number[]) => `rgb(${c.map(Math.round).join(' ')})`;

		let w = 0;
		let h = 0;
		let dpr = 1;
		let stations: Station[] = [];
		let quiet: Box[] = [];
		let wall = [0, 0, 0];
		let ink = [0, 0, 0];
		let tone: number[] | null = null;
		/** Avance por la página: 2.4 es a 40 % del camino entre los cuadros 2 y 3 */
		let at = -1;
		let frame = 0;
		let mouse: { x: number; y: number } | null = null;
		const lift = [0, 0, 0, 0];
		const shape = blank();
		const flatPts = new Float32Array(SIDES * 2);

		function readColors() {
			const s = getComputedStyle(document.documentElement);
			wall = rgb(s.getPropertyValue('--wall').trim());
			ink = rgb(s.getPropertyValue('--soft').trim());
		}

		function measure() {
			w = innerWidth;
			h = canvas.clientHeight;
			dpr = Math.min(devicePixelRatio || 1, 2);
			canvas.width = w * dpr;
			canvas.height = h * dpr;
			const page = (el: Element): Box => {
				const r = el.getBoundingClientRect();
				return { left: r.left, top: r.top + scrollY, width: r.width, height: r.height };
			};
			stations = [...document.querySelectorAll<HTMLElement>('[data-station]')].map((el) => {
				const kind = el.dataset.station!;
				const section = page(el.closest('article, section')!);
				return {
					...page(el),
					el,
					bottom: section.top + section.height,
					spots: w < 1240 ? (narrow[kind] ?? narrow.default) : wide[kind]
				};
			});
			quiet = [...document.querySelectorAll('[data-quiet]')].map(page);
		}

		function progress() {
			const focus = scrollY + h * 0.5;
			const mid = (s: Station) => s.top + s.height / 2;
			const last = stations.length - 1;
			let k = 0;
			while (k < last && focus > mid(stations[k + 1])) k++;
			if (k === last) return last;
			const raw = clamp((focus - mid(stations[k])) / (mid(stations[k + 1]) - mid(stations[k])));
			// Cerca de cada cuadro el dibujo ya está armado y se queda con él.
			return reduced ? k + Math.round(raw) : k + clamp((raw - 0.24) / 0.52);
		}

		const place = (s: Station, spot: Spot) => ({
			x: s.left + s.width * spot.x,
			y: (spot.below ? s.bottom + spot.y : s.top + s.height * spot.y) - scrollY,
			s: spot.s
		});

		/** Cable que solo gira sobre los ejes isométricos */
		function cable(x0: number, y0: number, x1: number, y1: number, drawn: number) {
			const a = ((x1 - x0) / 0.866 + (y1 - y0) / 0.5) / 2;
			const b = (y1 - y0) / 0.5 - a;
			const p1 = [x0 + a * 0.433, y0 + a * 0.25];
			const p2 = [p1[0] - b * 0.866, p1[1] + b * 0.5];
			const r = Math.min(12, Math.abs(a) / 4, Math.abs(b) / 2);
			const total = Math.abs(a) + Math.abs(b);
			ctx.setLineDash([total * drawn, total + 50]);
			ctx.beginPath();
			ctx.moveTo(x0, y0);
			ctx.arcTo(p1[0], p1[1], p2[0], p2[1], r);
			ctx.arcTo(p2[0], p2[1], x1, y1, r);
			ctx.lineTo(x1, y1);
			ctx.stroke();
			ctx.setLineDash([]);
		}

		function drawShape(
			from: Float32Array,
			to: Float32Array,
			t: number,
			x: number,
			y: number,
			s: number,
			open: number,
			c: { line: string; side: string; paper: string; accent: string }
		) {
			const sx = (i: number) => x + (shape[i] - shape[i + 1]) * 0.866 * s;
			const sy = (i: number) => y + ((shape[i] + shape[i + 1]) * 0.5 - shape[i + 2] + 45) * s;

			for (let p = 0; p <= PARTS; p++) {
				// Las piezas salen una tras otra, y se separan un poco a medio camino.
				const k = smooth(clamp(t * 1.5 - (p / PARTS) * 0.5));
				const rise = Math.sin(k * Math.PI) * (8 + p * 7) + open * p * 5;
				const start = p * PART_SIZE;
				const end = p === PARTS ? shape.length : start + PART_SIZE;
				for (let i = start; i < end; i++) shape[i] = mix(from[i], to[i], k);
				const points = p === PARTS ? LINES * 2 : SIDES;
				for (let i = 0; i < points; i++) shape[start + i * 3 + 2] += rise;
			}

			for (let p = 0; p < PARTS; p++) {
				const start = p * PART_SIZE;
				const n = start + SIDES * 3;
				const dx = (shape[n] - shape[n + 1]) * 0.866 * s;
				const dy = ((shape[n] + shape[n + 1]) * 0.5 - shape[n + 2]) * s;
				for (let i = 0; i < SIDES; i++) {
					flatPts[i * 2] = sx(start + i * 3);
					flatPts[i * 2 + 1] = sy(start + i * 3);
				}
				const body = new Path2D();
				const face = new Path2D();
				// Silueta: las dos caras y las aristas donde el costado cambia de lado.
				const outline = new Path2D();
				const last = SIDES * 2 - 2;
				let was = (flatPts[0] - flatPts[last]) * dy - (flatPts[1] - flatPts[last + 1]) * dx > 0;
				for (let i = 0; i < SIDES; i++) {
					const j = (i + 1) % SIDES;
					const [ax, ay, bx, by] = [
						flatPts[i * 2],
						flatPts[i * 2 + 1],
						flatPts[j * 2],
						flatPts[j * 2 + 1]
					];
					if (i) face.lineTo(ax, ay);
					else face.moveTo(ax, ay);
					// Todos los lados con el mismo giro, para que el relleno no deje huecos.
					const turn = (bx - ax) * dy - (by - ay) * dx > 0;
					if (turn !== was) {
						outline.moveTo(ax, ay);
						outline.lineTo(ax + dx, ay + dy);
					}
					was = turn;
					body.moveTo(ax, ay);
					if (turn) {
						body.lineTo(bx, by);
						body.lineTo(bx + dx, by + dy);
						body.lineTo(ax + dx, ay + dy);
					} else {
						body.lineTo(ax + dx, ay + dy);
						body.lineTo(bx + dx, by + dy);
						body.lineTo(bx, by);
					}
					body.closePath();
				}
				face.closePath();
				outline.addPath(face);
				outline.addPath(face, new DOMMatrix([1, 0, 0, 1, dx, dy]));
				// Contorno exterior: trazo doble y encima el relleno.
				ctx.strokeStyle = c.line;
				ctx.lineWidth = 2.4;
				ctx.stroke(outline);
				ctx.fillStyle = c.side;
				ctx.fill(body);
				ctx.fillStyle = c.paper;
				ctx.fill(face);
				ctx.lineWidth = 1.2;
				ctx.stroke(face);
			}

			// Los detalles se borran al desarmarse y vuelven cuando el equipo nuevo está listo.
			ctx.globalAlpha = smooth(clamp(Math.abs(t * 2 - 1) * 2 - 1));
			ctx.strokeStyle = c.accent;
			ctx.lineWidth = 2.2 * s;
			ctx.beginPath();
			for (let i = 0; i < LINES; i++) {
				const a = LINES_AT + i * 6;
				ctx.moveTo(sx(a), sy(a));
				ctx.lineTo(sx(a + 3), sy(a + 3));
			}
			ctx.stroke();
			ctx.globalAlpha = 1;
		}

		/** Dibuja un cuadro. Devuelve true mientras algo siga acomodándose. */
		function render() {
			const goal = progress();
			if (at < 0 || reduced || Math.abs(goal - at) > 1.6) at = goal;
			at += (goal - at) * 0.16;
			let busy = Math.abs(goal - at) > 0.001;
			if (!busy) at = goal;

			const k = Math.min(Math.floor(at), stations.length - 1);
			const t = at - k;
			const a = stations[k];
			const b = stations[Math.min(k + 1, stations.length - 1)];
			const toneOf = (s: Station) => {
				if (!s.el.dataset.tone) return ink;
				const c = rgb(s.el.dataset.tone);
				// Los colores muy claros, como el amarillo, necesitan algo de tinta para leerse.
				const pale = clamp((c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 - 125) / 100);
				return c.map((v, i) => mix(v, ink[i], pale * 0.6));
			};
			const want = toneOf(a).map((v, i) => mix(v, toneOf(b)[i], smooth(t)));
			if (!tone || reduced) tone = want;
			tone = tone.map((v, i) => v + (want[i] - v) * 0.14);
			if (tone.some((v, i) => Math.abs(v - want[i]) > 1)) busy = true;

			const shade = (amount: number) => css(wall.map((v, i) => mix(v, tone![i], amount)));
			const colors = {
				line: shade(0.42),
				side: shade(0.1),
				paper: css(wall),
				accent: shade(0.34)
			};

			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, w, h);
			ctx.lineCap = 'round';
			ctx.lineJoin = 'round';

			const go = smooth(t);
			const items = a.spots.map((spot, i) => {
				const p = place(a, spot);
				const q = place(b, b.spots[i]);
				return { x: mix(p.x, q.x, go), y: mix(p.y, q.y, go), s: mix(p.s, q.s, go) };
			});

			// Cada equipo está conectado al cuadro: se suelta al salir y se conecta al llegar.
			const plugged = smooth(clamp(Math.abs(t * 2 - 1) * 1.6 - 0.6));
			const host = t < 0.5 ? a : b;
			ctx.strokeStyle = shade(0.36);
			ctx.lineWidth = 1.6;
			if (plugged > 0.01 && w >= 1240)
				for (const it of items)
					cable(
						host.left + host.width * 0.45,
						host.top + host.height * 0.45 - scrollY,
						it.x,
						it.y + 28 * it.s,
						plugged
					);

			items.forEach((it, i) => {
				const near = mouse ? clamp(1 - Math.hypot(mouse.x - it.x, mouse.y - it.y) / 210) : 0;
				const wanted = reduced ? 0 : smooth(near);
				lift[i] += (wanted - lift[i]) * 0.14;
				if (Math.abs(wanted - lift[i]) > 0.004) busy = true;
				if (it.y < -170 || it.y > h + 170) return;
				const type = (n: number) => shapes[(n + i) % shapes.length];
				drawShape(type(k), type(k + 1), t, it.x, it.y, it.s, lift[i], colors);
			});

			// Los textos quedan limpios, con un borde difuminado.
			ctx.globalCompositeOperation = 'destination-out';
			ctx.shadowColor = '#000';
			ctx.shadowBlur = 26 * dpr;
			ctx.shadowOffsetX = 9000 * dpr;
			ctx.fillStyle = '#000';
			for (const r of quiet) {
				const top = r.top - scrollY;
				if (top > h + 40 || top + r.height < -40) continue;
				ctx.fillRect(r.left - 9014, top - 10, r.width + 28, r.height + 20);
			}
			ctx.globalCompositeOperation = 'source-over';
			ctx.shadowColor = 'transparent';
			ctx.shadowOffsetX = 0;
			return busy;
		}

		function loop() {
			frame = render() ? requestAnimationFrame(loop) : 0;
		}
		function wake() {
			if (!frame) frame = requestAnimationFrame(loop);
		}
		function remeasure() {
			measure();
			// Cambiar el tamaño borra el canvas: se vuelve a pintar en el mismo cuadro.
			render();
			wake();
		}
		function move(e: PointerEvent) {
			if (e.pointerType !== 'mouse') return;
			mouse = { x: e.clientX, y: e.clientY };
			wake();
		}
		function leave() {
			mouse = null;
			wake();
		}

		readColors();
		const resize = new ResizeObserver(remeasure);
		resize.observe(document.body);
		resize.observe(canvas);
		addEventListener('scroll', wake, { passive: true });
		addEventListener('pointermove', move, { passive: true });
		document.documentElement.addEventListener('pointerleave', leave);
		const watch = new MutationObserver(() => {
			readColors();
			wake();
		});
		watch.observe(document.documentElement, {
			attributeFilter: ['data-lights', 'data-tone'],
			subtree: true
		});
		return () => {
			cancelAnimationFrame(frame);
			resize.disconnect();
			watch.disconnect();
			removeEventListener('scroll', wake);
			removeEventListener('pointermove', move);
			document.documentElement.removeEventListener('pointerleave', leave);
		};
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		position: fixed;
		inset: 0;
		z-index: -1;
		width: 100%;
		height: 100lvh;
		pointer-events: none;
	}
</style>
