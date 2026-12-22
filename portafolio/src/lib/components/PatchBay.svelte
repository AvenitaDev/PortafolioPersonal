<script lang="ts">
	import { onMount } from 'svelte';
	import { projects, ui, contact, type Lang } from '$lib/content';
	import { Rope } from '$lib/rope';

	let { lang }: { lang: Lang } = $props();
	const t = $derived(ui[lang]);

	const PLUG = 46;
	const UP = -Math.PI / 2;
	const FLY_MS = 460;
	const PULSE_MS = 420;
	const hang = [150, 214, 128, 190, 236, 160];

	/** Cable conectado; `shown` cambia cuando el pulso llega a la pantalla. */
	let active = $state(0);
	let shown = $state(0);
	let previous = $state<number | null>(null);
	let dragging = $state<number | null>(null);
	let seated = $state(false);
	let ready = $state(false);
	let order = $state(projects.map((_, i) => i));

	let root: HTMLElement;
	let socket: HTMLElement;
	const holes: HTMLElement[] = $state([]);
	const cableEls: SVGGElement[] = $state([]);
	const plugEls: SVGGElement[] = $state([]);
	const pulseEls: SVGPathElement[] = $state([]);

	let connect: (i: number) => void = (i) => {
		active = i;
		shown = i;
	};

	onMount(() => {
		const reduced = matchMedia('(prefers-reduced-motion: reduce)');
		let ropes: Rope[] = [];
		let mouth = { x: 0, y: 0 };
		let frame = 0;
		let calm = 0;
		let last = 0;
		let visible = true;
		let fly: { i: number; start: number; from: { x: number; y: number } } | null = null;
		let pulse: { i: number; start: number } | null = null;
		let compress = 0;
		/** Dedo o cursor que sujeta el plug; los demás se ignoran */
		let finger: number | null = null;
		const life = new AbortController();
		let intro: ReturnType<typeof setTimeout>;
		let pointer = { x: 0, y: 0 };

		const local = (e: PointerEvent) => {
			const r = root.getBoundingClientRect();
			return { x: e.clientX - r.left, y: e.clientY - r.top };
		};
		const seat = () => ({ x: mouth.x, y: mouth.y + PLUG - 14 });

		function measure() {
			const r = root.getBoundingClientRect();
			const s = socket.getBoundingClientRect();
			const small = r.width < 1240;
			mouth = { x: s.left + s.width / 2 - r.left, y: s.bottom - r.top };
			const spots = holes.map((h) => {
				const b = h.getBoundingClientRect();
				return { x: b.left + b.width / 2 - r.left, y: b.bottom - r.top - 4 };
			});
			spots.forEach((anchor, i) => {
				const rest = small ? hang[i] * 0.5 + 8 : hang[i];
				const sag = small ? 58 : 150;
				if (!ropes[i]) ropes[i] = new Rope(anchor, rest, sag);
				else Object.assign(ropes[i], { anchor, restLength: rest, sag });
				if (ropes[i].state === 'in') ropes[i].hold = seat();
			});
		}

		function draw() {
			ropes.forEach((rope, i) => {
				const d = rope.path();
				for (const path of cableEls[i].children) path.setAttribute('d', d);
				const e = rope.end;
				const squash = rope.state === 'in' ? compress : 0;
				const deg = (rope.angle * 180) / Math.PI - 90;
				plugEls[i].setAttribute(
					'transform',
					`translate(${e.x.toFixed(1)} ${(e.y - squash).toFixed(1)}) rotate(${deg.toFixed(1)})`
				);
				// El número siempre se lee derecho, aunque el plug gire.
				plugEls[i].lastElementChild!.setAttribute('transform', `rotate(${-deg} 1.5 16)`);
			});
		}

		/** Un paso de física. Devuelve true mientras haya algo en movimiento. */
		function advance(now: number) {
			let moving = false;
			if (fly) {
				const k = Math.min(1, (now - fly.start) / FLY_MS);
				const target = seat();
				const rope = ropes[fly.i];
				const travel = Math.min(1, k / 0.78);
				const s = travel < 0.5 ? 2 * travel * travel : 1 - (-2 * travel + 2) ** 2 / 2;
				const near = { x: target.x, y: target.y + 44 };
				const mid = {
					x: (fly.from.x + near.x) / 2,
					y: Math.max(fly.from.y, near.y) + 60
				};
				const q = (a: number, b: number, c: number) =>
					(1 - s) * (1 - s) * a + 2 * (1 - s) * s * b + s * s * c;
				rope.hold = {
					x: q(fly.from.x, mid.x, near.x),
					y: q(fly.from.y, mid.y, near.y)
				};
				if (k > 0.78) rope.hold.y = near.y - 44 * ((k - 0.78) / 0.22) ** 2;
				if (k >= 1) {
					rope.hold = target;
					rope.state = 'in';
					seated = true;
					compress = 5;
					rope.push(0, 5, 8);
					pulse = { i: fly.i, start: now };
					fly = null;
				}
				moving = true;
			}
			compress *= 0.82;

			if (dragging !== null) follow(ropes[dragging], pointer);
			ropes.forEach((rope, i) => {
				const speed = rope.step();
				const natural = rope.naturalAngle();
				let turn: number;
				if (rope.state === 'in' || rope.state === 'fly') turn = rope.turnTo(UP, 0.22);
				else if (rope.state === 'drag') {
					const close = Math.hypot(rope.end.x - mouth.x, rope.end.y - mouth.y) < 260;
					turn = rope.turnTo(close ? UP : natural, 0.18);
				} else turn = rope.turnTo(natural, 0.3);
				if (speed > 0.12 || turn > 0.01 || i === dragging) moving = true;
			});
			return moving;
		}

		function drawPulse(now: number) {
			if (!pulse) return false;
			const k = (now - pulse.start) / PULSE_MS;
			const el = pulseEls[pulse.i];
			if (k >= 1) {
				el.style.opacity = '0';
				show(pulse.i);
				pulse = null;
				return false;
			}
			el.style.opacity = '1';
			el.style.strokeDashoffset = String(9 - 109 * k);
			return true;
		}

		function show(i: number) {
			if (shown === i) return;
			previous = shown;
			shown = i;
		}

		function loop(now: number) {
			// Física a 60 pasos por segundo sin importar los Hz de la pantalla.
			let moving = calm < 20;
			let steps = 0;
			if (now - last > 100) last = now - 16.7;
			while (now - last >= 16.6 && steps++ < 3) {
				moving = advance(now);
				last += 16.67;
				calm = moving ? 0 : calm + 1;
			}
			const pulsing = drawPulse(now);
			draw();
			frame = visible && (calm < 20 || pulsing) ? requestAnimationFrame(loop) : 0;
		}

		function wake() {
			calm = 0;
			if (frame || !visible || reduced.matches) return;
			last = performance.now() - 17;
			frame = requestAnimationFrame(loop);
		}

		/** Sin animación: deja todo en su posición de reposo en un solo cuadro. */
		function settle() {
			for (const rope of ropes) if (rope.state !== 'drag') rope.lay();
			for (let i = 0; i < 420; i++) advance(0);
			draw();
		}

		function eject(i: number) {
			const rope = ropes[i];
			if (rope.state !== 'in') return;
			rope.state = 'free';
			rope.push(rope.anchor.x < mouth.x ? -5 : 5, 9, 10);
		}

		connect = (i) => {
			if (dragging !== null) {
				// Eligieron otro proyecto con un plug en la mano: se suelta.
				ropes[dragging].state = 'free';
				dragging = null;
			}
			if (ropes[i].state === 'in' || fly?.i === i) return;
			if (fly) {
				ropes[fly.i].state = 'free';
				fly = null;
			}
			if (pulse) {
				pulseEls[pulse.i].style.opacity = '0';
				pulse = null;
			}
			eject(active);
			active = i;
			seated = false;
			order = [...order.filter((n) => n !== i), i];
			const rope = ropes[i];
			if (reduced.matches) {
				rope.state = 'in';
				rope.hold = seat();
				seated = true;
				show(i);
				settle();
				return;
			}
			rope.state = 'fly';
			rope.hold = { x: rope.end.x, y: rope.end.y };
			fly = { i, start: performance.now(), from: { x: rope.end.x, y: rope.end.y } };
			wake();
		};

		function down(e: PointerEvent) {
			const el = (e.target as Element).closest<SVGGElement>('[data-plug]');
			if (!el || e.button !== 0) return;
			const i = Number(el.dataset.plug);
			if (fly || finger !== null) return;
			finger = e.pointerId;
			e.preventDefault();
			el.setPointerCapture(e.pointerId);
			const at = local(e);
			const rope = ropes[i];
			pointer = at;
			if (rope.state === 'in') seated = false;
			rope.state = 'drag';
			rope.hold = { x: rope.end.x, y: rope.end.y };
			dragging = i;
			wake();
		}

		/** La mano sujeta el centro del conector, gire hacia donde gire. */
		function follow(rope: Rope, at: { x: number; y: number }) {
			rope.hold = { x: at.x - Math.cos(rope.angle) * 16, y: at.y - Math.sin(rope.angle) * 16 };
		}

		function move(e: PointerEvent) {
			if (finger !== null && e.pointerId !== finger) return;
			const at = local(e);
			if (dragging !== null) {
				const rope = ropes[dragging];
				follow(rope, at);
				if (Math.hypot(at.x - mouth.x, at.y - mouth.y - 14) < 56) {
					const i = dragging;
					dragging = null;
					if (active === i) {
						rope.state = 'in';
						rope.hold = seat();
						seated = true;
						compress = 5;
						pulse = { i, start: performance.now() };
						wake();
					} else connect(i);
				}
				if (reduced.matches) settle();
				else wake();
			} else if (e.pointerType === 'mouse' && !reduced.matches) {
				// Al pasar el cursor, los cables se mueven con la velocidad de la mano.
				const vx = Math.max(-14, Math.min(14, at.x - pointer.x));
				const vy = Math.max(-8, Math.min(8, at.y - pointer.y));
				for (const rope of ropes) {
					const hit = rope.distanceTo(at.x, at.y);
					if (hit.d > 26 || hit.i === 0) continue;
					const q = rope.points[hit.i];
					q.px -= vx * 0.45;
					q.py -= vy * 0.3;
					wake();
				}
			}
			pointer = at;
		}

		function up(e: PointerEvent) {
			if (e.pointerId !== finger) return;
			finger = null;
			if (dragging === null) return;
			const i = dragging;
			dragging = null;
			if (i === active) {
				// La pantalla nunca se queda sin señal: el cable activo regresa a la entrada.
				const rope = ropes[i];
				if (reduced.matches) {
					rope.state = 'in';
					rope.hold = seat();
					seated = true;
				} else {
					rope.state = 'fly';
					fly = { i, start: performance.now(), from: { x: rope.end.x, y: rope.end.y } };
				}
			} else ropes[i].state = 'free';
			if (reduced.matches) settle();
			else wake();
		}

		measure();
		if (reduced.matches) {
			ropes[0].state = 'in';
			ropes[0].hold = seat();
			seated = true;
			settle();
		} else {
			// Entrada: los cables caen del panel y La Mejor Opción se conecta sola.
			ropes.forEach((rope, i) => rope.push((i % 2 ? 1 : -1) * (3 + i), 0, 6));
			const rope = ropes[0];
			intro = setTimeout(() => {
				if (rope.state !== 'free' || active !== 0) return;
				rope.state = 'fly';
				fly = { i: 0, start: performance.now(), from: { x: rope.end.x, y: rope.end.y } };
				order = [1, 2, 3, 4, 5, 0];
				wake();
			}, 350);
			wake();
		}
		draw();
		ready = true;

		const resize = new ResizeObserver(() => {
			measure();
			if (reduced.matches) settle();
			else wake();
		});
		resize.observe(root);
		document.fonts?.ready.then(() => {
			if (life.signal.aborted) return;
			measure();
			if (reduced.matches) settle();
			else wake();
		});
		const seen = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			if (visible) wake();
		});
		seen.observe(root);

		// `touch-action` no aplica dentro del SVG: sin esto, el navegador toma el gesto como scroll.
		root.addEventListener(
			'touchstart',
			(e) => {
				if ((e.target as Element).closest('[data-plug]')) e.preventDefault();
			},
			{ passive: false, signal: life.signal }
		);
		root.addEventListener('pointerdown', down, { signal: life.signal });
		root.addEventListener('pointermove', move, { signal: life.signal });
		root.addEventListener('pointerup', up, { signal: life.signal });
		root.addEventListener('lostpointercapture', up, { signal: life.signal });
		root.addEventListener('pointercancel', up, { signal: life.signal });
		// Precarga las demás pantallas para que el cambio no parpadee.
		const preload = setTimeout(() => {
			for (const p of projects) new Image().src = p.shot;
		}, 1500);

		return () => {
			cancelAnimationFrame(frame);
			clearTimeout(preload);
			clearTimeout(intro);
			life.abort();
			resize.disconnect();
			seen.disconnect();
		};
	});
</script>

<section class="bay" bind:this={root} style:--cable={projects[active].color}>
	<div class="copy">
		<h1>
			{t.h1a}
			<span>{t.h1b}</span>
		</h1>
		<p>{t.support}</p>
		<div class="actions">
			<a class="key" href="mailto:{contact.email}">{t.write}</a>
			<span class="hint">{t.hint}</span>
		</div>
	</div>

	<a class="display" href="#{projects[shown].id}" class:off={!seated}>
		<span class="screen">
			{#if previous !== null}
				<img src={projects[previous].shot} alt="" width="1600" height="1000" />
			{/if}
			{#key shown}
				<img
					class:scan={previous !== null}
					src={projects[shown].shot}
					alt="{t.shotOf} {projects[shown].name}"
					width="1600"
					height="1000"
					fetchpriority="high"
				/>
			{/key}
		</span>
		<span class="bezel" aria-live="polite">
			<i class="led" class:on={seated}></i>
			<b>{projects[shown].name}</b>
			<span>{t.see}</span>
		</span>
	</a>

	<div class="rail" data-loom-origin role="group" aria-label={t.sources}>
		<i class="screw"></i>
		<i class="screw right"></i>
		{#each projects as p, i (p.id)}
			<button
				type="button"
				class="source"
				style:--c={p.color}
				style:--i={i < 3 ? i + 1 : i + 2}
				aria-pressed={active === i}
				onclick={() => connect(i)}
			>
				<span class="label"><b aria-hidden="true">{i + 1}</b> <span>{p.short[lang]}</span></span>
				<i class="hole" data-n={i + 1} bind:this={holes[i]}></i>
			</button>
		{/each}
		<div class="input" class:armed={dragging !== null}>
			<span class="label">{t.input}</span>
			<i class="socket" bind:this={socket}></i>
		</div>
	</div>

	<div class="hang" aria-hidden="true"></div>

	<ul class="legend" aria-label={t.sources}>
		{#each projects as p, i (p.id)}
			<li>
				<button
					type="button"
					style:--c={p.color}
					aria-pressed={active === i}
					onclick={() => connect(i)}
				>
					<b>{i + 1}</b>{p.short[lang]}
				</button>
			</li>
		{/each}
	</ul>

	<svg class="cables" class:ready aria-hidden="true">
		{#each order as i (i)}
			<g style:--c={projects[i].color}>
				<g class="cable" bind:this={cableEls[i]}>
					<path class="shade" />
					<path class="halo" />
					<path class="edge" />
					<path class="body" />
					<path class="shine" />
					<path class="pulse" pathLength="100" bind:this={pulseEls[i]} />
				</g>
				<g class="plug" class:held={dragging === i} data-plug={i} bind:this={plugEls[i]}>
					<rect class="grip" x="-24" y="-16" width="48" height="76" />
					<rect class="tip" x="-7" y="30" width="14" height="16" rx="2" />
					<path class="contacts" d="M-3.5 33v9M0 33v9M3.5 33v9" />
					<path class="boot" d="M-5 -14h10l3 16h-16z" />
					<path class="ribs" d="M-6 -9h12M-7 -4.500h14" />
					<rect class="shell" x="-13" y="0" width="26" height="32" rx="5" />
					<rect class="gloss" x="-10" y="3" width="4" height="26" rx="2" />
					<circle class="tag" cx="1.500" cy="16" r="8" />
					<text x="1.500" y="16" dy=".36em">{i + 1}</text>
				</g>
			</g>
		{/each}
	</svg>
</section>

<style>
	.bay {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr);
		column-gap: clamp(32px, 4vw, 72px);
		padding: 28px var(--gutter-r) 0 var(--gutter-l);
		z-index: 2;
	}
	.copy {
		align-self: center;
		padding-block: 8px 28px;
	}
	h1 {
		font-size: clamp(2.7rem, 5.1vw, 5.6rem);
		line-height: 0.93;
		letter-spacing: -0.045em;
		font-stretch: 86%;
		margin: 0;
		text-wrap: balance;
	}
	h1 span {
		display: block;
		font-size: 0.72em;
		margin-top: 0.28em;
		letter-spacing: -0.035em;
	}
	.copy p {
		max-width: 47ch;
		margin: 24px 0 0;
		color: var(--soft);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 22px;
		margin-top: 26px;
	}
	.hint {
		font-size: 0.95rem;
		color: var(--soft);
	}

	/* Pantalla */
	.display {
		position: relative;
		display: block;
		align-self: end;
		padding: 14px 14px 0;
		border-radius: 20px 20px 0 0;
		background: var(--plastic);
		box-shadow: var(--moulded);
		color: inherit;
		text-decoration: none;
	}
	.screen {
		position: relative;
		display: block;
		aspect-ratio: 16 / 10;
		overflow: hidden;
		border-radius: 8px;
		background: #101413;
		box-shadow: 0 0 0 2px var(--recess);
	}
	.screen img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.screen::after {
		content: '';
		position: absolute;
		inset: 0;
		background: #101413;
		opacity: 0;
		transition: opacity 0.25s;
		pointer-events: none;
	}
	.off .screen::after {
		opacity: 0.38;
	}
	.scan {
		animation: scan 0.38s cubic-bezier(0.2, 0.7, 0.2, 1);
	}
	@keyframes scan {
		from {
			clip-path: inset(100% 0 0 0);
			filter: brightness(2.2) saturate(0.2);
		}
		to {
			clip-path: inset(0);
			filter: none;
		}
	}
	.bezel {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 11px 6px 12px;
		font-size: 0.95rem;
	}
	.bezel > span {
		margin-left: auto;
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.led {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--recess);
		box-shadow: inset 0 1px 2px #0004;
		transition: background 0.2s;
	}
	.led.on {
		background: var(--cable);
		box-shadow: 0 0 8px var(--cable);
	}

	/* Panel de conexiones */
	.rail {
		grid-column: 1 / -1;
		position: relative;
		display: grid;
		grid-template-columns: subgrid;
		height: 88px;
		margin-inline: calc(var(--gutter-l) * -1) calc(var(--gutter-r) * -1);
		padding-inline: var(--gutter-l) var(--gutter-r);
		background: linear-gradient(var(--hi), var(--plastic) 30%);
		box-shadow:
			inset 0 1px 0 var(--hi),
			inset 0 -2px 0 var(--recess),
			0 14px 26px -12px var(--cast);
	}
	.rail {
		display: flex;
	}
	.source {
		flex: 1 1 0;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		padding: 13px 2px 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}
	.label {
		font-size: 0.8rem;
		line-height: 1.2;
		text-wrap: balance;
	}
	.source .label b {
		display: none;
	}
	.hole::before {
		content: attr(data-n);
		position: absolute;
		right: calc(100% + 5px);
		bottom: 3px;
		font: 700 0.82rem/1 var(--body);
	}
	.source:hover .label span,
	.source[aria-pressed='true'] .label span {
		text-decoration: underline;
		text-decoration-color: var(--c);
		text-decoration-thickness: 2px;
		text-underline-offset: 3px;
	}
	.hole,
	.socket {
		display: block;
		background: var(--plastic);
	}
	.hole {
		position: relative;
		width: 30px;
		height: 22px;
		border-radius: 8px 8px 0 0;
		background: radial-gradient(ellipse at 50% 100%, var(--deep) 38%, var(--recess) 42%);
		box-shadow: inset 0 2px 3px var(--cast);
	}
	.input {
		flex: 0 0 calc((100% + clamp(32px, 4vw, 72px)) * 0.519);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		padding-top: 13px;
	}
	.input .label {
		font-weight: 700;
	}
	.socket {
		width: 54px;
		height: 30px;
		margin-bottom: -8px;
		border-radius: 10px 10px 6px 6px;
		border: 4px solid var(--plastic);
		background: linear-gradient(var(--deep), #000);
		box-shadow:
			0 0 0 1px var(--recess),
			0 6px 10px -3px var(--cast);
		transition: box-shadow 0.2s;
	}
	.armed .socket {
		box-shadow:
			0 0 0 5px var(--cable),
			0 6px 10px -3px var(--cast);
	}
	.screw {
		position: absolute;
		top: 50%;
		right: calc(var(--gutter-r) / 2 - 8px);
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: linear-gradient(38deg, #0000 44%, var(--soft) 45% 55%, #0000 56%), var(--recess);
		box-shadow:
			inset 0 1px 1px var(--cast),
			0 1px 0 var(--hi);
	}
	.screw:not(.right) {
		display: none;
	}
	.hang {
		grid-column: 1 / -1;
		height: 268px;
	}
	.legend {
		display: none;
	}

	/* Cables */
	.cables {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
		opacity: 0;
	}
	.ready {
		opacity: 1;
	}
	.cable path {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.shade {
		stroke: var(--cast);
		stroke-width: 13;
		transform: translate(9px, 14px);
		opacity: 0.5;
	}
	.halo {
		stroke: var(--c);
		stroke-width: 34;
		opacity: var(--glow);
		filter: blur(7px);
	}
	.edge {
		stroke: color-mix(in oklab, var(--c), #000 34%);
		stroke-width: 13;
	}
	.body {
		stroke: var(--c);
		stroke-width: 10;
	}
	.shine {
		stroke: color-mix(in oklab, var(--c), #fff 62%);
		stroke-width: 2.4;
		transform: translate(-2.4px, -2px);
		opacity: 0.85;
	}
	.pulse {
		stroke: #fff;
		stroke-width: 7;
		stroke-dasharray: 9 200;
		opacity: 0;
	}
	.plug {
		pointer-events: auto;
		cursor: grab;
		touch-action: none;
	}
	.held {
		cursor: grabbing;
	}
	.grip {
		fill: transparent;
	}
	.boot {
		fill: color-mix(in oklab, var(--c), #000 22%);
	}
	.ribs {
		stroke: color-mix(in oklab, var(--c), #000 48%);
		stroke-width: 1.6;
	}
	.shell {
		fill: var(--c);
		stroke: color-mix(in oklab, var(--c), #000 30%);
	}
	.gloss {
		fill: #fff;
		opacity: 0.45;
	}
	.tip {
		fill: #d3d8d6;
		stroke: #7d8683;
	}
	.contacts {
		stroke: #b98a2c;
		stroke-width: 1.8;
	}
	.tag {
		fill: #fff;
	}
	.plug text {
		font: 700 11px var(--body);
		fill: #171d1b;
		text-anchor: middle;
	}

	@media (max-width: 1239px) {
		.bay {
			grid-template-columns: minmax(0, 1fr);
			padding-top: 8px;
		}
		.copy {
			padding-block: 0 22px;
		}
		h1 {
			font-size: clamp(2.45rem, 11vw, 4.6rem);
		}
		.copy p {
			margin-top: 14px;
			font-size: 1rem;
		}
		.actions {
			margin-top: 16px;
		}
		.hint {
			display: none;
		}
		.display {
			width: min(100%, 480px);
			justify-self: center;
			padding: 9px 9px 0;
			border-radius: 15px 15px 0 0;
		}
		.rail {
			height: 60px;
		}
		.source {
			pointer-events: none;
			order: var(--i);
			justify-content: flex-end;
		}
		.source .label {
			font-size: 0.95rem;
			margin-bottom: 6px;
		}
		.source .label span,
		.hole::before {
			display: none;
		}
		.source,
		.input {
			visibility: hidden;
		}
		.source > *,
		.input > * {
			visibility: visible;
		}
		.source .label b {
			display: inline;
		}
		.input {
			order: 4;
			flex: 0 0 62px;
			padding-top: 8px;
		}
		.input .label {
			font-size: 0.78rem;
		}
		.socket {
			width: 46px;
		}
		.screw.right {
			display: none;
		}
		.hang {
			height: 176px;
		}
		.legend {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
			gap: 8px;
			padding: 0;
			margin: 0 0 40px;
			list-style: none;
		}
		.legend button {
			display: flex;
			align-items: center;
			gap: 9px;
			width: 100%;
			min-height: 48px;
			padding: 6px 10px;
			border: 0;
			border-radius: 9px;
			background: var(--plastic);
			box-shadow: var(--moulded-sm);
			color: inherit;
			font: 600 0.92rem var(--body);
			text-align: left;
		}
		.legend b {
			display: grid;
			place-items: center;
			flex: none;
			width: 24px;
			height: 24px;
			border-radius: 50%;
			box-shadow: 0 0 0 4px var(--c);
			background: #fff;
			color: #171d1b;
			font-size: 0.78rem;
		}
		.legend [aria-pressed='true'] {
			box-shadow: 0 0 0 3px var(--c);
		}
		.shade,
		.edge {
			stroke-width: 10;
		}
		.body {
			stroke-width: 7.6;
		}
		.halo {
			stroke-width: 24;
		}
		.pulse {
			stroke-width: 5;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.scan {
			animation: none;
		}
	}
</style>
