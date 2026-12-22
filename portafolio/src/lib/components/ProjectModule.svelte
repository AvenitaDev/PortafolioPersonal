<script lang="ts">
	import { ui, type Lang, type Project } from '$lib/content';

	let { project: p, index, lang }: { project: Project; index: number; lang: Lang } = $props();
	const t = $derived(ui[lang]);
	let dialog = $state<HTMLDialogElement>();
	let open = $state(false);
</script>

<article class="module {p.layout}" id={p.id} data-cable={index} style:--c={p.color}>
	<ul class="run" data-run>
		{#each p.chain as part (part)}
			<li>{part}</li>
		{/each}
	</ul>

	<div class="text">
		<h2>{p.name}</h2>
		<p class="kind">{p.kind[lang]}<br />{p.period[lang]}</p>
		<p class="line">{p.line[lang]}</p>
		{#if p.detail[lang]}<p class="detail">{p.detail[lang]}</p>{/if}
		{#if p.url || p.gallery.length}
			<div class="actions">
				{#if p.url}
					<a class="key" href={p.url} target="_blank" rel="noopener">{p.cta?.[lang] ?? t.visit}</a>
				{/if}
				{#if p.gallery.length}
					<button
						class="plain"
						type="button"
						onclick={() => {
							open = true;
							dialog?.showModal();
						}}>{t.gallery}</button
					>
				{/if}
			</div>
		{/if}
	</div>

	<div class="stage">
		<div class="frame">
			<i class="jack in" data-in></i>
			<i class="jack out" data-out></i>
			<img
				src={p.shot}
				alt="{t.shotOf} {p.name}"
				width="1600"
				height="1000"
				loading="lazy"
				decoding="async"
			/>
		</div>
		{#each p.phones as phone (phone)}
			<img
				class="phone"
				src={phone}
				alt="{t.phoneOf} {p.name}"
				width="520"
				height="1125"
				loading="lazy"
				decoding="async"
			/>
		{/each}
	</div>

	{#if p.gallery.length}
		<dialog
			bind:this={dialog}
			aria-label={p.name}
			onclose={() => (open = false)}
			onclick={(e) => e.target === dialog && dialog?.close()}
		>
			<button class="key" type="button" onclick={() => dialog?.close()}>{t.close}</button>
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div class="strip" tabindex="0" role="region" aria-label={p.name}>
				{#if open}
					{#each p.gallery as src, k (src)}
						<img {src} alt="{t.shotOf} {p.name}, {k + 1}" />
					{/each}
				{/if}
			</div>
		</dialog>
	{/if}
</article>

<style>
	.module {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
		column-gap: clamp(32px, 4.5vw, 80px);
		padding-top: 24px;
		margin-bottom: clamp(110px, 13vw, 200px);
		scroll-margin-top: 80px;
	}
	.compact {
		grid-template-columns: minmax(0, 6fr) minmax(0, 6fr);
		margin-bottom: clamp(90px, 9vw, 140px);
	}

	/* El cable pasa por detrás de estos conectores */
	.run {
		grid-column: 1 / -1;
		display: flex;
		gap: clamp(20px, 3vw, 46px);
		margin: 0 0 70px;
		padding: 0 0 0 26px;
		list-style: none;
	}
	.run li {
		position: relative;
		padding: 7px 16px;
		border-radius: 8px;
		background: linear-gradient(var(--hi), var(--plastic));
		box-shadow: var(--moulded-sm);
		font-size: 0.92rem;
		font-weight: 600;
		white-space: nowrap;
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
	h2 {
		margin: 0;
		font-size: clamp(2.3rem, 4.1vw, 4.4rem);
		line-height: 0.94;
		letter-spacing: -0.04em;
		font-stretch: 86%;
		text-wrap: balance;
	}
	.kind {
		margin: 16px 0 0;
		color: var(--soft);
	}
	.line {
		margin: 22px 0 0;
		font-size: 1.25rem;
		line-height: 1.42;
		max-width: 34ch;
	}
	.detail {
		margin: 14px 0 0;
		color: var(--soft);
		max-width: 46ch;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 14px 22px;
		margin-top: 28px;
	}

	.stage {
		position: relative;
	}
	.frame {
		position: relative;
		padding: 14px;
		border-radius: 20px;
		background: var(--plastic);
		box-shadow: var(--moulded);
	}
	.frame img {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 8px;
		box-shadow: 0 0 0 2px var(--recess);
	}
	.jack {
		position: absolute;
		background: var(--deep);
		border: 5px solid var(--plastic);
		box-shadow:
			0 0 0 1px var(--recess),
			0 4px 8px -2px var(--cast);
		transition: border-color 0.35s;
	}
	.jack.in {
		top: -14px;
		right: 90px;
		width: 40px;
		height: 24px;
		border-radius: 8px 8px 3px 3px;
	}
	.jack.out {
		right: -14px;
		bottom: 64px;
		width: 24px;
		height: 40px;
		border-radius: 3px 8px 8px 3px;
	}
	:global([data-live]) .jack {
		border-color: var(--c);
	}
	:global([data-live]) .frame {
		animation: seat 0.45s cubic-bezier(0.2, 0.8, 0.3, 1.2);
	}
	@keyframes seat {
		0% {
			transform: none;
		}
		30% {
			transform: translateY(6px);
		}
		100% {
			transform: none;
		}
	}
	.phone {
		position: absolute;
		left: calc(clamp(32px, 4.5vw, 80px) * -0.82);
		bottom: -72px;
		width: 19%;
		height: auto;
		max-height: 88%;
		object-fit: cover;
		object-position: top;
		border-radius: 24px;
		border: 7px solid var(--plastic);
		box-shadow:
			0 0 0 1px var(--recess),
			0 26px 40px -14px var(--cast);
	}

	/* Pedinche: su identidad ocupa todo el ancho */
	.wide {
		grid-template-columns: minmax(0, 1fr);
	}
	.wide .stage {
		order: 2;
	}
	.wide .text {
		order: 3;
		display: grid;
		grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		column-gap: clamp(32px, 4.5vw, 80px);
		padding: 44px 0 0 min(27%, 320px);
		width: 100%;
	}
	.wide .text h2 {
		font-size: clamp(2.6rem, 5vw, 5.4rem);
	}
	.wide .line {
		grid-column: 2;
		grid-row: 1;
		align-self: end;
		margin: 0;
	}
	.wide .detail {
		grid-column: 2;
		margin: 12px 0 0;
	}
	.wide .actions {
		grid-column: 2;
	}
	.wide .frame img {
		aspect-ratio: 16 / 7.6;
		object-fit: cover;
		object-position: top;
	}
	.wide .phone {
		left: 34px;
		bottom: -130px;
		width: 19%;
	}

	dialog {
		width: 100vw;
		max-width: none;
		height: 100dvh;
		max-height: none;
		padding: 20px 0;
		border: 0;
		background: transparent;
	}
	dialog[open] {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr);
		gap: 18px;
	}
	dialog::backdrop {
		background: color-mix(in srgb, var(--wall) 94%, transparent);
	}
	dialog .key {
		justify-self: end;
		margin-right: 20px;
	}
	.strip {
		display: flex;
		align-items: center;
		gap: 24px;
		padding: 4px 6vw 24px;
		overflow-x: auto;
		scroll-snap-type: x proximity;
		overscroll-behavior: contain;
	}
	.strip img {
		flex: none;
		max-width: 86vw;
		max-height: 100%;
		border-radius: 14px;
		box-shadow: 0 0 0 1px var(--recess);
		scroll-snap-align: center;
	}

	@media (max-width: 1239px) {
		.module,
		.compact {
			grid-template-columns: minmax(0, 1fr);
			padding-top: 10px;
			margin-bottom: 100px;
		}
		.run {
			gap: 12px;
			margin-bottom: 40px;
			padding-left: 14px;
		}
		.run li {
			padding: 4px 7px;
			border-radius: 6px;
			font-size: 0.75rem;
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
		}
		.text,
		.wide .text {
			order: 3;
			display: block;
			padding: 30px 0 0;
		}
		.line,
		.wide .line {
			margin-top: 18px;
			font-size: 1.13rem;
		}
		.frame {
			padding: 8px;
			border-radius: 13px;
		}
		.jack.in {
			top: -9px;
			right: 18px;
			width: 24px;
			height: 16px;
			border-width: 3px;
		}
		.jack.out {
			right: -8px;
			bottom: 30px;
			width: 14px;
			height: 24px;
			border-width: 3px;
		}
		.phone,
		.wide .phone {
			left: 10px;
			bottom: -34px;
			width: 25%;
			border-width: 4px;
			border-radius: 13px;
		}
		.module:has(.phone) .text {
			padding-top: 58px;
		}
		.wide .frame img {
			aspect-ratio: 16 / 10;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		:global([data-live]) .frame {
			animation: none;
		}
	}
</style>
