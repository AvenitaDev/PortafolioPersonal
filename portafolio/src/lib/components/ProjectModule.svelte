<script lang="ts">
	import { ui, type Lang, type Project } from '$lib/content';
	import { avif } from '$lib/images';
	import Devices from './Devices.svelte';

	let { project: p, index, lang }: { project: Project; index: number; lang: Lang } = $props();
	const t = $derived(ui[lang]);
	/** Logos en `static/stack`. El de WebSocket es negro y se invierte con la luz apagada. */
	const logos: Record<string, string> = {
		SvelteKit: 'svelte',
		WebSocket: 'websocket',
		Go: 'go',
		PostgreSQL: 'postgresql',
		S3: 's3',
		'React Native': 'react',
		Stripe: 'stripe',
		Drizzle: 'drizzle',
		Docker: 'docker',
		Flutter: 'flutter',
		Traefik: 'traefik',
		Chrome: 'chrome'
	};
	let at = $state(0);
	let phoneAt = $state(0);
	const trio = $derived(p.layout === 'trio');
	const thumbs = $derived(trio ? 0 : p.desktops.length);
</script>

<article class="module {p.layout}" id={p.id} data-cable={index} style:--c={p.color}>
	<ul class="run" data-run>
		{#each p.chain as part (part)}
			<li>
				{#each part.split(' + ') as name, i (name)}
					<span class="tech" class:extra={i > 0}>
						{#if i}<span>+</span>{/if}
						<img class={logos[name]} src="/stack/{logos[name]}.svg" alt="" />{name}
					</span>
				{/each}
			</li>
		{/each}
	</ul>

	<div class="text" data-quiet>
		<div class="intro">
			<p class="scratch">
				<svg viewBox="0 0 26 24" aria-hidden="true">
					<rect x="1" y="13" width="11" height="10" rx="2" /><rect
						x="14"
						y="13"
						width="11"
						height="10"
						rx="2"
					/><rect class="top" x="7.500" y="1" width="11" height="10" rx="2" />
				</svg>
				{t.scratch}
			</p>
			<h2>{p.name}</h2>
			<p class="kind">{p.kind[lang]}<br />{p.period[lang]}</p>
			<p class="line">{p.line[lang]}</p>
		</div>
		<div class="role">
			<h3>{t.did}</h3>
			<ul>
				{#each p.did[lang] as item (item)}<li>{item}</li>{/each}
			</ul>
			{#if p.url}
				<a class="key" href={p.url} target="_blank" rel="noopener">{p.cta?.[lang] ?? t.visit}</a>
			{/if}
		</div>
	</div>

	<div class="stage" data-station={p.layout} data-tone={p.color}>
		<Devices project={p} {lang} variant={p.layout} {at} {phoneAt} jacks />
		{#if thumbs + p.phones.length > 2}
			<div class="thumbs" role="group" aria-label="{t.screens} {p.name}">
				{#if !trio}
					{#each p.desktops as shot, i (shot.src)}
						<button
							type="button"
							aria-pressed={at === i}
							aria-label="{t.shotOf} {p.name} {i + 1}"
							onclick={() => (at = i)}
						>
							<picture>
								<source type="image/avif" srcset={avif(shot.src, 'desktop')} sizes="118px" />
								<img src={shot.src} alt="" width="160" height="100" loading="lazy" />
							</picture>
						</button>
					{/each}
				{/if}
				{#each p.phones as shot, i (shot.src)}
					<button
						type="button"
						class="tall"
						aria-pressed={phoneAt === i}
						aria-label="{t.phoneOf} {p.name} {i + 1}"
						onclick={() => (phoneAt = i)}
					>
						<picture>
							<source type="image/avif" srcset={avif(shot.src, 'phone')} sizes="46px" />
							<img src={shot.src} alt="" width="46" height="100" loading="lazy" />
						</picture>
					</button>
				{/each}
			</div>
		{/if}
	</div>
</article>

<style>
	.module {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 4.2fr) minmax(0, 7.8fr);
		column-gap: clamp(32px, 4vw, 70px);
		padding-top: 24px;
		margin-bottom: clamp(110px, 12vw, 180px);
		scroll-margin-top: 60px;
	}

	/* El cable pasa por detrás de estos conectores */
	.run {
		grid-column: 1 / -1;
		display: flex;
		gap: clamp(20px, 3vw, 46px);
		margin: 0 0 76px;
		padding: 0 0 0 26px;
		list-style: none;
	}
	.run li {
		position: relative;
		display: flex;
		align-items: center;
		gap: 9px;
		padding: 7px 16px 7px 12px;
		border-radius: 8px;
		background: linear-gradient(var(--hi), var(--plastic));
		box-shadow: var(--moulded-sm);
		font-size: 0.98rem;
		font-weight: 600;
		white-space: nowrap;
	}
	.tech {
		display: inline-flex;
		align-items: center;
		gap: inherit;
	}
	.run img {
		width: 20px;
		height: 20px;
		object-fit: contain;
	}
	/* El logo de Go es una palabra ancha */
	.run .go {
		width: 34px;
	}
	/* Su verde es casi blanco: sobre el plástico claro se oscurece */
	:global(:root:not([data-lights='off'])) .run .drizzle {
		filter: brightness(0.62);
	}
	:global([data-lights='off']) .run .websocket {
		filter: invert(1);
	}
	.run li::before,
	.run li::after {
		content: '';
		position: absolute;
		top: 50%;
		width: 7px;
		height: 18px;
		margin-top: -9px;
		background: var(--recess);
	}
	.run li::before {
		left: -6px;
		border-radius: 3px 0 0 3px;
	}
	.run li::after {
		right: -6px;
		border-radius: 0 3px 3px 0;
	}

	.text {
		align-self: center;
	}
	/* Etiqueta pegada al equipo, con bloques que se acomodan al conectarse */
	.scratch {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		margin: 0 0 18px;
		padding: 7px 14px 7px 10px;
		border-radius: 7px;
		background: var(--c);
		color: #14100a;
		font-weight: 700;
		line-height: 1.2;
		box-shadow:
			inset 0 1px 0 #ffffff80,
			0 5px 9px -5px var(--cast);
	}
	.module:nth-child(2) .scratch,
	.module:nth-child(4) .scratch,
	.module:nth-child(5) .scratch,
	.module:nth-child(6) .scratch {
		color: #fff;
	}
	.module:nth-child(4) .scratch,
	.module:nth-child(5) .scratch,
	.module:nth-child(6) .scratch {
		background: color-mix(in oklab, var(--c), #000 14%);
	}
	.scratch svg {
		width: 24px;
		fill: currentColor;
		overflow: visible;
	}
	:global([data-live]) .scratch rect {
		animation: stack 0.5s 0.15s cubic-bezier(0.2, 0.8, 0.3, 1.3) backwards;
	}
	:global([data-live]) .scratch .top {
		animation-delay: 0.45s;
	}
	@keyframes stack {
		from {
			transform: translateY(-16px);
			opacity: 0;
		}
	}
	h2 {
		margin: 0;
		font-size: clamp(2.5rem, 4vw, 4.2rem);
		line-height: 1;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.kind {
		margin: 12px 0 0;
		color: var(--soft);
	}
	.line {
		margin: 18px 0 0;
		font-size: 1.3rem;
		line-height: 1.38;
		max-width: 36ch;
	}
	.role h3 {
		margin: 26px 0 0;
		font-size: 1.45rem;
		line-height: 1.2;
	}
	.role ul {
		margin: 10px 0 0;
		padding: 0;
		list-style: none;
		max-width: 50ch;
	}
	.role li {
		position: relative;
		padding: 5px 0 5px 24px;
		line-height: 1.4;
	}
	.role li::before {
		content: '';
		position: absolute;
		left: 2px;
		top: 13px;
		width: 10px;
		height: 10px;
		border-radius: 3px;
		background: var(--c);
	}
	.role .key {
		margin-top: 22px;
	}

	.stage {
		align-self: center;
		min-width: 0;
	}
	.thumbs {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin-top: 44px;
		padding-left: 6%;
	}
	.trio .thumbs {
		justify-content: center;
		padding: 0;
	}
	.thumbs button {
		padding: 4px;
		border: 0;
		border-radius: 8px;
		background: var(--plastic);
		box-shadow: var(--moulded-sm);
		cursor: pointer;
		transition: transform 0.15s;
	}
	.thumbs button:hover {
		transform: translateY(-3px);
	}
	.thumbs [aria-pressed='true'] {
		box-shadow: 0 0 0 3px var(--c);
	}
	.thumbs img {
		display: block;
		width: 118px;
		height: 74px;
		border-radius: 5px;
		object-fit: cover;
		object-position: top;
	}
	.thumbs .tall img {
		width: 46px;
	}

	/* Pedinche: su identidad ocupa todo el ancho */
	.flank {
		grid-template-columns: minmax(0, 1fr);
	}
	.flank .stage {
		order: 2;
		width: 100%;
	}
	.flank .thumbs {
		justify-content: center;
		padding: 0;
	}
	.flank .text {
		order: 3;
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		column-gap: clamp(32px, 5vw, 90px);
		padding-top: 54px;
	}
	.flank .role h3 {
		margin-top: 6px;
	}

	@media (max-width: 1239px) {
		.module {
			grid-template-columns: minmax(0, 1fr);
			padding-top: 10px;
			margin-bottom: 96px;
		}
		.run {
			gap: 12px;
			margin-bottom: 44px;
			padding-left: 14px;
		}
		.run li {
			gap: 5px;
			padding: 4px 7px 4px 6px;
			border-radius: 6px;
			font-size: 0.8rem;
		}
		.run img {
			width: 14px;
			height: 14px;
		}
		.extra {
			display: none;
		}
		.run .go {
			width: 24px;
		}
		.run li::before,
		.run li::after {
			width: 4px;
			height: 12px;
			margin-top: -6px;
		}
		.run li::before {
			left: -4px;
		}
		.run li::after {
			right: -4px;
		}
		.run li:nth-child(n + 4) {
			display: none;
		}
		.stage {
			order: 2;
			width: 100%;
			max-width: 760px;
			justify-self: center;
		}
		.text,
		.flank .text {
			order: 3;
			display: block;
			padding: 34px 0 0;
		}
		.flank .role h3 {
			margin-top: 26px;
		}
		.thumbs,
		.trio .thumbs,
		.flank .thumbs {
			gap: 8px;
			margin-top: 28px;
			padding: 0;
			justify-content: flex-start;
		}
		.thumbs img {
			width: 74px;
			height: 48px;
		}
		.thumbs .tall img {
			width: 36px;
		}
		.line {
			font-size: 1.2rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		:global([data-live]) .scratch rect {
			animation: none;
		}
	}
</style>
