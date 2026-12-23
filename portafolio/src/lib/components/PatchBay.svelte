<script lang="ts">
	import { onMount } from 'svelte';
	import { projects, ui, contact, type Lang } from '$lib/content';
	import { avif, laptopSizes, phoneSizes } from '$lib/images';
	import { Rope } from '$lib/rope';
	import Devices from './Devices.svelte';

	let { lang }: { lang: Lang } = $props();
	const t = $derived(ui[lang]);

	const PLUG = 46;
	const UP = -Math.PI / 2;
	const FLY_MS = 460;
	const PULSE_MS = 420;
	/** Tiempo que cada proyecto se queda en pantalla */
	const STAY_MS = 7000;
	const hang = [150, 214, 128, 190, 236, 160];

	/** Cable conectado; `shown` cambia cuando el pulso llega a la pantalla. */
	let active = $state(0);
	let shown = $state(0);
	let paused = $state(false);
	let seated = $state(false);
	let ready = $state(false);
	let order = $state(projects.map((_, i) => i));

	let root: HTMLElement;
	let socket: HTMLElement;
	let stage: HTMLElement;
	let controls: HTMLElement;
	const holes: HTMLElement[] = $state([]);
	const cableEls: SVGGElement[] = $state([]);
	const plugEls: SVGGElement[] = $state([]);
	const pulseEls: SVGPathElement[] = $state([]);

	let connect: (i: number) => void = (i) => {
		active = i;
		shown = i;
	};

	const next = () => connect((active + 1) % projects.length);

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
		let stayed = 0;
		let gone = false;
		let intro: ReturnType<typeof setTimeout>;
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

			ropes.forEach((rope) => {
				const speed = rope.step();
				const natural = rope.naturalAngle();
				const plugged = rope.state !== 'free';
				const turn = rope.turnTo(plugged ? UP : natural, plugged ? 0.22 : 0.3);
				if (speed > 0.12 || turn > 0.01) moving = true;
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
			shown = i;
			fetchAhead((i + 1) % projects.length);
		}

		/** Descarga las pantallas del proyecto que sigue, para que el cambio no parpadee. */
		function fetchAhead(i: number) {
			const { desktops, phones } = projects[i];
			const load = (srcset: string, sizes: string) => Object.assign(new Image(), { sizes, srcset });
			if (desktops[0]) load(avif(desktops[0].src, 'desktop'), laptopSizes.hero);
			load(avif(phones[0].src, 'phone'), phoneSizes.hero);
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
			for (const rope of ropes) rope.lay();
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
			stayed = 0;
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

		measure();
		if (reduced.matches) {
			ropes[0].state = 'in';
			ropes[0].hold = seat();
			seated = true;
			settle();
		} else {
			// Al abrir la página, La Mejor Opción se conecta sola.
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
			if (gone) return;
			measure();
			if (reduced.matches) settle();
			else wake();
		});
		const seen = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			if (visible) wake();
		});
		seen.observe(root);

		// El siguiente proyecto entra solo, salvo que alguien esté mirando de cerca este.
		const clock = setInterval(() => {
			const busy =
				paused ||
				reduced.matches ||
				!visible ||
				document.hidden ||
				!seated ||
				stage.matches(':hover, :focus-within') ||
				controls.matches(':focus-visible, :has(:focus-visible)');
			if (busy) return;
			stayed += 250;
			if (stayed >= STAY_MS) next();
		}, 250);
		return () => {
			cancelAnimationFrame(frame);
			clearTimeout(intro);
			clearInterval(clock);
			gone = true;
			resize.disconnect();
			seen.disconnect();
		};
	});
</script>

<section class="bay" bind:this={root}>
	<div class="copy" data-quiet>
		<h1>
			{t.h1a}
			<span>{t.h1b}</span>
		</h1>
		<p>{t.support}</p>
		<a class="key" href="mailto:{contact.email}">{t.write}</a>
	</div>

	<a
		class="display"
		data-station="hero"
		data-tone={projects[shown].color}
		href="#{projects[shown].id}"
		aria-label="{t.see}: {projects[shown].name}"
		bind:this={stage}
	>
		<Devices project={projects[shown]} {lang} eager />
	</a>

	<div class="controls" data-quiet bind:this={controls}>
		<a href="#{projects[shown].id}">
			<b>{projects[shown].name}</b>
			<span>{t.see}</span>
		</a>
		<div>
			<button class="press" type="button" onclick={next}>
				{t.next}
				<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.500 4l4 4-4 4" /></svg>
			</button>
			<button
				class="press square"
				type="button"
				aria-label={paused ? t.resume : t.pause}
				title={paused ? t.resume : t.pause}
				onclick={() => (paused = !paused)}
			>
				<svg viewBox="0 0 16 16" aria-hidden="true">
					<path d={paused ? 'M5 3l8 5-8 5z' : 'M5.500 3.500v9M10.500 3.500v9'} />
				</svg>
			</button>
		</div>
	</div>

	<div class="rail" data-loom-origin aria-hidden="true">
		<i class="screw"></i>
		<i class="screw right"></i>
		{#each projects as p, i (p.id)}
			<div
				class="source"
				class:on={active === i}
				style:--c={p.color}
				style:--i={i < 3 ? i + 1 : i + 2}
			>
				<span class="label"><b>{i + 1}</b> <span>{p.short[lang]}</span></span>
				<i class="hole" data-n={i + 1} bind:this={holes[i]}></i>
			</div>
		{/each}
		<div class="input">
			<span class="label">{t.input}</span>
			<i class="socket" bind:this={socket}></i>
		</div>
	</div>

	<div class="hang" aria-hidden="true"></div>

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
				<g class="plug" bind:this={plugEls[i]}>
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
		line-height: 0.98;
		letter-spacing: -0.02em;
		margin: 0;
		text-wrap: balance;
	}
	h1 span {
		display: block;
		font-size: 0.72em;
		margin-top: 0.28em;
		letter-spacing: -0.01em;
	}
	.copy p {
		max-width: 47ch;
		margin: 24px 0 0;
		color: var(--soft);
	}
	.copy .key {
		margin-top: 26px;
	}
	.display {
		display: block;
		align-self: end;
		margin: 0 -44px 0 -34px;
		color: inherit;
		border-radius: 12px;
	}

	/* Mandos, montados sobre el panel junto a la entrada */
	.controls {
		grid-column: 2;
		grid-row: 2;
		z-index: 1;
		align-self: center;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 80px;
	}
	.controls a {
		display: grid;
		line-height: 1.25;
		text-decoration: none;
	}
	.controls a span {
		font-size: 1rem;
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.controls div {
		display: flex;
		gap: 10px;
	}
	.press {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 9px;
		min-width: 46px;
		height: 46px;
		padding: 0 16px;
		border: 0;
		border-radius: 10px;
		background: linear-gradient(var(--hi), var(--plastic));
		box-shadow:
			0 0 0 1px var(--recess),
			0 4px 0 var(--recess),
			0 9px 10px -4px var(--cast);
		color: inherit;
		font: 600 1.05rem/1 var(--body);
		cursor: pointer;
		transition:
			transform 0.12s,
			box-shadow 0.12s;
	}
	.press:active {
		transform: translateY(4px);
		box-shadow:
			0 0 0 1px var(--recess),
			0 0 0 var(--recess);
	}
	.square {
		padding: 0;
	}
	.press svg {
		width: 17px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* Panel de conexiones */
	.rail {
		grid-column: 1 / -1;
		grid-row: 2;
		position: relative;
		display: flex;
		height: 88px;
		margin-inline: calc(var(--gutter-l) * -1) calc(var(--gutter-r) * -1);
		padding-inline: var(--gutter-l) var(--gutter-r);
		background: linear-gradient(var(--hi), var(--plastic) 30%);
		box-shadow:
			inset 0 1px 0 var(--hi),
			inset 0 -2px 0 var(--recess),
			0 14px 26px -12px var(--cast);
	}
	.source {
		flex: 1 1 0;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		padding: 13px 2px 0;
		color: var(--soft);
	}
	.source.on {
		color: var(--ink);
	}
	.label {
		font-size: 0.92rem;
		line-height: 1.15;
		text-align: center;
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
	.source.on .label span {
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

	/* El panel baja hasta dejar ver un tramo de cable; laptop y celular flotan arriba de él */
	@media (min-width: 1240px) {
		.bay {
			grid-template-rows: minmax(calc(min(100svh, 1080px) - 330px), auto);
		}
		.display {
			margin-bottom: 52px;
		}
	}
	@media (min-width: 1240px) and (max-width: 1420px) {
		.source .label {
			font-size: 0.8rem;
		}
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
		.copy .key {
			margin-top: 16px;
		}
		.display {
			width: min(100%, 560px);
			margin-inline: 0;
			justify-self: center;
			margin-bottom: 24px;
		}
		.controls,
		.rail {
			grid-column: 1;
			grid-row: auto;
		}
		.controls {
			gap: 12px;
			margin-bottom: 20px;
		}
		.rail {
			height: 60px;
		}
		.source {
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
</style>
