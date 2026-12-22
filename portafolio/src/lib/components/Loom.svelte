<script lang="ts">
	import { onMount } from 'svelte';
	import { projects } from '$lib/content';

	/**
	 * Mazo de cables de la página. Bajan por el margen izquierdo, cada uno entra a su
	 * proyecto, sale por la derecha y todos terminan en el conector de contacto.
	 * El orden de los carriles evita cualquier cruce.
	 */
	type Run = {
		el: SVGGElement;
		kind: 'in' | 'out';
		i: number;
		total: number;
		/** Largo dibujado según la altura a la que va el scroll */
		at: (head: number) => number;
		drawn: number;
		goal: number;
		done: boolean;
	};

	let svg: SVGSVGElement;
	let shapes = $state<{ d: string; color: string; key: string }[]>([]);
	const groups: SVGGElement[] = $state([]);

	onMount(() => {
		const host = svg.parentElement!;
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		let runs: Run[] = [];
		let frame = 0;
		let top = 0;

		function build() {
			const box = host.getBoundingClientRect();
			const small = innerWidth < 1240;
			const gap = small ? 4.6 : 14;
			const n = projects.length;
			const r = small ? 12 : 30;
			const rel = (el: Element) => {
				const b = el.getBoundingClientRect();
				return {
					left: b.left - box.left,
					right: b.right - box.left,
					top: b.top - box.top,
					bottom: b.bottom - box.top,
					cy: b.top + b.height / 2 - box.top,
					cx: b.left + b.width / 2 - box.left
				};
			};
			top = box.top + scrollY;
			const origin = rel(document.querySelector('[data-loom-origin]')!).bottom - 3;
			const final = rel(host.querySelector('[data-final]')!);
			const next: typeof shapes = [];
			const plans: Omit<Run, 'el' | 'total' | 'drawn' | 'goal' | 'done'>[] = [];

			projects.forEach((p, i) => {
				const section = host.querySelector(`[data-cable="${i}"]`)!;
				const run = rel(section.querySelector('[data-run]')!);
				const input = rel(section.querySelector('[data-in]')!);
				const output = rel(section.querySelector('[data-out]')!);
				const lane = (small ? 5 : 26) + (n - 1 - i) * gap;
				const back = box.width - (small ? 5 : 26) - i * gap;
				// El primero que sale va por fuera, así que entra más abajo al conector final.
				const end = final.cy + ((n - 1) / 2 - i) * (small ? 5 : 13);

				next.push({
					key: `in${i}`,
					color: p.color,
					d: `M${lane} ${origin}V${run.cy - r}q0 ${r} ${r} ${r}H${input.cx - r}q${r} 0 ${r} ${r}V${input.cy}`
				});
				plans.push({
					kind: 'in',
					i,
					at: (head) => (head >= run.cy - r ? Infinity : head - origin)
				});

				const rr = Math.min(r, back - output.right);
				next.push({
					key: `out${i}`,
					color: p.color,
					d: `M${output.cx} ${output.cy}H${back - rr}q${rr} 0 ${rr} ${rr}V${end - r}q0 ${r} ${-r} ${r}H${final.cx}`
				});
				plans.push({
					kind: 'out',
					i,
					at: (head) =>
						head >= end - r ? Infinity : back - output.cx + Math.max(0, head - output.cy)
				});
			});

			shapes = next;
			requestAnimationFrame(() => {
				runs = plans.map((plan, k) => {
					const el = groups[k];
					const total = (el.firstElementChild as SVGPathElement).getTotalLength();
					const was = runs[k];
					const drawn = was?.done ? total : Math.min(was?.drawn ?? 0, total);
					return { ...plan, el, total, drawn, goal: drawn, done: was?.done ?? false };
				});
				for (const run of runs) paint(run);
				scroll();
			});
		}

		function paint(run: Run) {
			const dash = `${run.drawn.toFixed(1)} ${run.total + 40}`;
			run.el.style.opacity = run.drawn > 1 ? '1' : '0';
			for (const path of run.el.children) (path as SVGPathElement).style.strokeDasharray = dash;
		}

		function scroll() {
			const head = scrollY + innerHeight * 0.74 - top;
			for (const run of runs) {
				if (run.kind === 'out' && !runs.find((o) => o.kind === 'in' && o.i === run.i)?.done)
					continue;
				run.goal = Math.max(run.goal, Math.min(run.total, run.at(head)));
			}
			if (!frame && runs.some((run) => run.goal - run.drawn > 0.5))
				frame = requestAnimationFrame(tick);
		}

		function tick() {
			frame = 0;
			let connected = false;
			let busy = false;
			for (const run of runs) {
				const left = run.goal - run.drawn;
				if (left <= 0) continue;
				run.drawn = reduced || left < 1 ? run.goal : run.drawn + Math.max(left * 0.11, 1);
				if (run.total - run.drawn < 1 && !run.done) {
					run.drawn = run.total;
					run.done = true;
					connected = true;
					const host_ = run.kind === 'in' ? `[data-cable="${run.i}"]` : '[data-final-panel]';
					const target = host.querySelector<HTMLElement>(host_);
					if (run.kind === 'in') target?.setAttribute('data-live', '');
					else target?.style.setProperty(`--lit-${run.i}`, projects[run.i].color);
				}
				paint(run);
				if (run.goal - run.drawn > 0) busy = true;
			}
			if (connected) scroll();
			if (busy && !frame) frame = requestAnimationFrame(tick);
		}

		build();
		const resize = new ResizeObserver(build);
		resize.observe(host);
		addEventListener('scroll', scroll, { passive: true });
		return () => {
			cancelAnimationFrame(frame);
			resize.disconnect();
			removeEventListener('scroll', scroll);
		};
	});
</script>

<svg bind:this={svg} aria-hidden="true">
	{#each shapes as s, k (s.key)}
		<g bind:this={groups[k]} style:--c={s.color}>
			<path class="shade" d={s.d} />
			<path class="halo" d={s.d} />
			<path class="edge" d={s.d} />
			<path class="body" d={s.d} />
			<path class="shine" d={s.d} />
		</g>
	{/each}
</svg>

<style>
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
	}
	path {
		fill: none;
	}
	.shade {
		stroke: var(--cast);
		stroke-width: 9;
		transform: translate(4px, 6px);
		opacity: 0.4;
	}
	.halo {
		stroke: var(--c);
		stroke-width: 18;
		opacity: calc(var(--glow) * 0.8);
	}
	.edge {
		stroke: color-mix(in oklab, var(--c), #000 34%);
		stroke-width: 9.5;
	}
	.body {
		stroke: var(--c);
		stroke-width: 7;
	}
	.shine {
		stroke: color-mix(in oklab, var(--c), #fff 62%);
		stroke-width: 1.6;
		transform: translate(-1.5px, -1.5px);
		opacity: 0.8;
	}
	@media (max-width: 1239px) {
		.shade {
			display: none;
		}
		.halo {
			stroke-width: 9;
		}
		.edge {
			stroke-width: 3.8;
		}
		.body {
			stroke-width: 2.8;
		}
		.shine {
			stroke-width: 0.8;
			transform: translate(-0.6px, -0.6px);
		}
	}
</style>
