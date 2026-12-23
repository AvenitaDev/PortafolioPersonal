<script lang="ts">
	import { ui, type Lang, type Project, type Shot } from '$lib/content';
	import { avif, laptopSizes, phoneSizes } from '$lib/images';

	/** Laptop y celular con pantallas reales. `at` y `phoneAt` eligen la pantalla visible. */
	let {
		project,
		lang,
		variant = 'pair',
		at = 0,
		phoneAt = 0,
		eager = false,
		jacks = false
	}: {
		project: Project;
		lang: Lang;
		variant?: Project['layout'];
		at?: number;
		phoneAt?: number;
		eager?: boolean;
		jacks?: boolean;
	} = $props();
	const t = $derived(ui[lang]);
	const loading = $derived(eager ? 'eager' : 'lazy');
	const phoneShot = (offset: number) =>
		project.phones[(phoneAt + offset) % project.phones.length] as Shot;
	const trio = $derived(variant === 'trio');
	/** Solo el inicio se carga de inmediato */
	const place = $derived(eager ? 'hero' : variant);
</script>

{#snippet phone(shot: Shot, slot: string, first: boolean, last: boolean)}
	<div class="phone {slot}">
		{#if jacks && first}<i class="jack in" data-in></i>{/if}
		{#if jacks && last}<i class="jack out" data-out></i>{/if}
		<i class="btn a"></i><i class="btn b"></i><i class="btn c"></i>
		<div class="glass">
			{#key shot.src}
				<div class="view" style:background={shot.bar}>
					{#if shot.bar}
						<div class="status" class:dark={shot.light} aria-hidden="true">
							<span>9:41</span><i class="island"></i>
							<svg viewBox="0 0 40 12"
								><path d="M1 9v2M5 7v4M9 4v7M13 1v10" /><rect
									x="20"
									y="1"
									width="16"
									height="10"
									rx="3"
								/><path d="M38.500 5v2M23 4v4M26 4v4M29 4v4M32 4v4" /></svg
							>
						</div>
					{/if}
					<picture>
						<source type="image/avif" srcset={avif(shot.src, 'phone')} sizes={phoneSizes[place]} />
						<img
							src={shot.src}
							alt="{t.phoneOf} {project.name}"
							width="520"
							height="1125"
							{loading}
							decoding="async"
						/>
					</picture>
				</div>
			{/key}
		</div>
	</div>
{/snippet}

<div class="devices {variant}">
	{#if trio}
		{@render phone(phoneShot(project.phones.length - 1), 'side left', false, false)}
		{@render phone(phoneShot(0), 'mid', true, false)}
		{@render phone(phoneShot(1), 'side right', false, true)}
	{:else}
		{#if variant === 'flank'}{@render phone(phoneShot(1), 'before', false, false)}{/if}
		<div class="laptop">
			{#if jacks}<i class="jack in" data-in></i>{/if}
			<div class="lid">
				<i class="camera"></i>
				<div class="glass">
					{#key project.desktops[at].src}
						<picture>
							<source
								type="image/avif"
								srcset={avif(project.desktops[at].src, 'desktop')}
								sizes={laptopSizes[place]}
							/>
							<img
								class="view"
								src={project.desktops[at].src}
								alt="{t.shotOf} {project.name}"
								width="1600"
								height="1000"
								{loading}
								fetchpriority={eager ? 'high' : undefined}
								decoding="async"
							/>
						</picture>
					{/key}
				</div>
			</div>
			<div class="deck"><i></i></div>
		</div>
		{@render phone(phoneShot(0), 'after', false, true)}
	{/if}
</div>

<style>
	.devices {
		container-type: inline-size;
		position: relative;
		width: 100%;
		display: flex;
		align-items: flex-end;
	}

	/* Laptop de aluminio vista de frente */
	.laptop {
		position: relative;
		width: 86%;
		margin-left: 2%;
		filter: drop-shadow(0 2.2cqw 2cqw var(--cast));
	}
	.lid {
		position: relative;
		margin-inline: 5.5%;
		padding: 2cqw 1.1cqw 1.5cqw;
		border-radius: 2cqw 2cqw 0 0;
		background: linear-gradient(#1b1e1e, #0b0d0d);
		box-shadow:
			0 0 0 0.24cqw #8f9694,
			0 0 0 0.42cqw #d5d9d7,
			inset 0 0 0 0.14cqw #000;
	}
	.camera {
		position: absolute;
		top: 0.8cqw;
		left: 50%;
		width: 0.65cqw;
		height: 0.65cqw;
		margin-left: -0.32cqw;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 35%, #46639a, #101624 60%);
		box-shadow: 0 0 0 0.14cqw #232727;
	}
	.glass {
		position: relative;
		overflow: hidden;
		background: #000;
	}
	.lid .glass {
		aspect-ratio: 16 / 10;
		border-radius: 0.5cqw;
	}
	.lid .glass::after,
	.phone .glass::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(112deg, #ffffff1f, #ffffff08 26%, #0000 26.5%);
		pointer-events: none;
	}
	picture {
		display: contents;
	}
	.lid img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.deck {
		position: relative;
		height: 2.5cqw;
		border-radius: 0.25cqw 0.25cqw 1.9cqw 1.9cqw / 0.25cqw 0.25cqw 1.7cqw 1.7cqw;
		background:
			linear-gradient(90deg, #7c8381 0, #0000 1.6%, #0000 98.4%, #7c8381 100%),
			linear-gradient(#f3f5f4, #cfd4d2 32%, #b3bab7 62%, #7f8784);
		box-shadow: inset 0 0.12cqw 0 #fff;
	}
	.deck i {
		position: absolute;
		left: 50%;
		top: 0;
		width: 15%;
		height: 0.95cqw;
		margin-left: -7.5%;
		border-radius: 0 0 1cqw 1cqw;
		background: linear-gradient(90deg, #8b9290, #bcc2c0 14% 86%, #8b9290);
		box-shadow: inset 0 0.2cqw 0.3cqw #0003;
	}

	/* Celular de titanio */
	.phone {
		--w: 18cqw;
		position: relative;
		flex: none;
		width: var(--w);
		padding: calc(var(--w) * 0.036);
		border-radius: calc(var(--w) * 0.175);
		background: #050606;
		box-shadow:
			0 0 0 calc(var(--w) * 0.012) #59605e,
			0 0 0 calc(var(--w) * 0.024) #c3c8c6,
			0 0 0 calc(var(--w) * 0.03) #777e7c,
			0 2.4cqw 3cqw -0.6cqw var(--cast);
	}
	.phone .glass {
		aspect-ratio: 390 / 844;
		border-radius: calc(var(--w) * 0.14);
	}
	.phone .view {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
	}
	.phone img {
		display: block;
		flex: 1;
		width: 100%;
		min-height: 0;
		object-fit: cover;
		object-position: top;
	}
	.status {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: calc(var(--w) * 0.13);
		padding: calc(var(--w) * 0.012) calc(var(--w) * 0.08) 0 calc(var(--w) * 0.1);
		color: #fff;
		font: 600 calc(var(--w) * 0.045) / 1 var(--body);
	}
	.status.dark {
		color: #161a19;
	}
	.status svg {
		width: calc(var(--w) * 0.15);
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
	}
	.island {
		position: absolute;
		left: 50%;
		top: 26%;
		width: 30%;
		height: 58%;
		margin-left: -15%;
		border-radius: 99px;
		background: #000;
	}
	.btn {
		position: absolute;
		width: calc(var(--w) * 0.014);
		background: #7e8583;
		border-radius: 2px;
	}
	.a {
		left: calc(var(--w) * -0.042);
		top: 20%;
		height: 6%;
	}
	.b {
		left: calc(var(--w) * -0.042);
		top: 29%;
		height: 10%;
	}
	.c {
		right: calc(var(--w) * -0.042);
		top: 27%;
		height: 13%;
	}

	.after {
		margin-left: -7%;
		margin-bottom: -1.6cqw;
	}

	/* Un celular a cada lado */
	.flank {
		justify-content: center;
	}
	.flank .laptop {
		width: 74%;
		margin: 0;
	}
	.flank .phone {
		--w: 14.5cqw;
		z-index: 1;
	}
	.flank .before {
		margin-right: -4%;
		margin-bottom: -1.2cqw;
	}
	.flank .after {
		margin-left: -4%;
		margin-bottom: -1.2cqw;
	}

	.trio {
		justify-content: center;
		align-items: center;
		gap: 4.5cqw;
	}
	.trio .phone {
		--w: 27cqw;
	}
	.trio .mid {
		--w: 31cqw;
	}

	/* La pantalla nueva entra barriendo, como señal que llega */
	.view {
		animation: arrive 0.55s cubic-bezier(0.2, 0.7, 0.2, 1);
	}
	@keyframes arrive {
		from {
			clip-path: inset(100% 0 0 0);
			filter: brightness(1.9) saturate(0.3);
		}
		to {
			clip-path: inset(0);
			filter: none;
		}
	}

	.jack {
		position: absolute;
		z-index: 2;
		background: var(--deep);
		border: 4px solid #aab1ae;
		transition: border-color 0.35s;
	}
	.jack.in {
		top: -15px;
		right: 24%;
		width: 38px;
		height: 20px;
		border-radius: 7px 7px 2px 2px;
	}
	.mid .jack.in {
		right: calc(50% - 19px);
		top: -20px;
	}
	.jack.out {
		right: -19px;
		bottom: 24%;
		width: 20px;
		height: 38px;
		border-radius: 2px 7px 7px 2px;
	}
	:global([data-live]) .jack {
		border-color: var(--c);
	}
	@media (max-width: 1239px) {
		.jack.in,
		.mid .jack.in {
			top: -9px;
			right: 20%;
			width: 22px;
			height: 12px;
			border-width: 3px;
		}
		.mid .jack.in {
			right: calc(50% - 11px);
		}
		.jack.out {
			right: -10px;
			width: 12px;
			height: 22px;
			border-width: 3px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.view {
			animation: none;
		}
	}
</style>
