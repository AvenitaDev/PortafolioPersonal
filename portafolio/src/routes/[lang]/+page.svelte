<script lang="ts">
	import { onMount } from 'svelte';
	import { contact, projects, ui, type Lang } from '$lib/content';
	import { avif, photoSizes } from '$lib/images';
	import PatchBay from '$lib/components/PatchBay.svelte';
	import SystemField from '$lib/components/SystemField.svelte';
	import Loom from '$lib/components/Loom.svelte';
	import ProjectModule from '$lib/components/ProjectModule.svelte';

	let { data } = $props();
	const lang = $derived(data.lang as Lang);
	const other = $derived<Lang>(lang === 'es' ? 'en' : 'es');
	const t = $derived(ui[lang]);

	const site = 'https://avenita.dev';
	let lights = $state(true);
	let copyState = $state<'idle' | 'copied' | 'failed'>('idle');

	onMount(() => {
		lights = document.documentElement.dataset.lights !== 'off';
	});
	$effect(() => {
		document.documentElement.lang = lang;
	});

	function toggleLights() {
		lights = !lights;
		if (lights) delete document.documentElement.dataset.lights;
		else document.documentElement.dataset.lights = 'off';
		try {
			localStorage.setItem('lights', lights ? 'on' : 'off');
		} catch {
			// Sin almacenamiento, la luz vuelve a encenderse en la próxima visita.
		}
	}

	async function copyEmail() {
		try {
			await navigator.clipboard.writeText(contact.email);
			copyState = 'copied';
		} catch {
			copyState = 'failed';
		}
		setTimeout(() => (copyState = 'idle'), 2500);
	}
</script>

<svelte:head>
	<title>{t.title}</title>
	<meta name="description" content={t.description} />
	<link rel="canonical" href="{site}/{lang}" />
	<link rel="alternate" hreflang="es" href="{site}/es" />
	<link rel="alternate" hreflang="en" href="{site}/en" />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={t.title} />
	<meta property="og:description" content={t.description} />
	<meta property="og:url" content="{site}/{lang}" />
	<meta property="og:image" content="{site}/og-{lang}.png" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<a class="skip" href="#proyectos">{t.skip}</a>

<SystemField />

<header>
	<a class="mark" data-quiet href="/{lang}">Adrián Vázquez</a>
	<nav data-quiet>
		<a class="wide-only" href="#proyectos">{t.nav.work}</a>
		<a class="wide-only" href="#sobre-mi">{t.nav.about}</a>
		<a class="wide-only" href="#contacto">{t.nav.contact}</a>
		<a href="/{other}" hreflang={other} lang={other}>{other === 'en' ? 'English' : 'Español'}</a>
		<button
			class="switch"
			type="button"
			aria-label={lights ? t.lightsOff : t.lightsOn}
			title={lights ? t.lightsOff : t.lightsOn}
			class:down={!lights}
			onclick={toggleLights}><i></i></button
		>
	</nav>
</header>

<main>
	<PatchBay {lang} />

	<div class="house">
		<Loom />

		<section id="proyectos" class="work">
			{#each projects as project, index (project.id)}
				<ProjectModule {project} {index} {lang} />
			{/each}
		</section>

		<section class="also">
			<h2 data-quiet>{t.alsoTitle}</h2>
			<ul data-quiet>
				{#each t.also as item (item.name)}
					<li>
						<h3>
							{#if item.url}<a href={item.url} target="_blank" rel="noopener">{item.name}</a>
							{:else}{item.name}{/if}
						</h3>
						<p>{item.text}</p>
					</li>
				{/each}
			</ul>
		</section>

		<section id="sobre-mi" class="about">
			<div class="photo" data-station="card">
				<picture>
					<source
						type="image/avif"
						srcset={avif('/shots/adrian.webp', 'photo')}
						sizes={photoSizes}
					/>
					<img
						src="/shots/adrian.webp"
						alt={t.photoAlt}
						width="1122"
						height="1402"
						loading="lazy"
					/>
				</picture>
				<!-- Los cables pasan entre el fondo de la foto y el recorte de Adrián -->
				<svg viewBox="0 0 1122 1402" aria-hidden="true">
					{#each projects as p, i (p.id)}
						<path
							style:--c={p.color}
							d="M-20 {300 + i * 36}H850q{200 - i * 34} 0 {200 - i * 34} {200 - i * 34}V1420"
						/>
					{/each}
				</svg>
				<picture>
					<source
						type="image/avif"
						srcset={avif('/shots/adrian-recorte.webp', 'photo')}
						sizes={photoSizes}
					/>
					<img src="/shots/adrian-recorte.webp" alt="" width="1122" height="1402" loading="lazy" />
				</picture>
			</div>
			<div data-quiet>
				<h2>{t.aboutTitle}</h2>
				{#each t.about as text (text)}<p>{text}</p>{/each}
			</div>
		</section>

		<section id="contacto" class="contact" data-station="card" data-final-panel>
			<div>
				<h2>{t.contactTitle}</h2>
				<p>{t.contactText}</p>
				<a class="key big" href="mailto:{contact.email}">{t.contactButton}</a>
				<p class="mail">
					<span>{contact.email}</span>
					<button class="plain" type="button" onclick={copyEmail}>
						<span aria-live="polite"
							>{copyState === 'copied'
								? t.copied
								: copyState === 'failed'
									? t.copyFail
									: t.copy}</span
						>
					</button>
				</p>
				<p class="links">
					<a href={contact.github} target="_blank" rel="noopener">GitHub</a>
					<a href={contact.linkedin} target="_blank" rel="noopener">LinkedIn</a>
				</p>
			</div>
			<div class="lamps" aria-hidden="true">
				{#each projects as p, i (p.id)}<i style:--on="var(--lit-{i}, var(--recess))"></i>{/each}
			</div>
			<i class="final" data-final></i>
		</section>
	</div>
</main>

<style>
	.skip {
		position: absolute;
		left: -999px;
		z-index: 10;
	}
	.skip:focus {
		left: 16px;
		top: 16px;
		padding: 10px 16px;
		background: var(--plastic);
	}
	header {
		position: relative;
		z-index: 3;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 20px var(--gutter-r) 0 var(--gutter-l);
	}
	.mark {
		font: 700 1.3rem/1 var(--display);
		letter-spacing: -0.01em;
		text-decoration: none;
		white-space: nowrap;
	}
	nav {
		display: flex;
		align-items: center;
		gap: 28px;
	}
	nav a {
		padding-block: 10px;
		text-decoration: none;
	}
	nav a:hover {
		text-decoration: underline;
	}

	/* Apagador de pared */
	.switch {
		width: 38px;
		height: 54px;
		padding: 7px 9px;
		border: 0;
		border-radius: 8px;
		background: var(--plastic);
		box-shadow: var(--moulded-sm);
		cursor: pointer;
	}
	.switch i {
		display: block;
		height: 100%;
		border-radius: 4px;
		background: linear-gradient(var(--hi) 46%, var(--recess) 50%, var(--plastic) 56%);
		box-shadow:
			0 0 0 1px var(--recess),
			0 5px 5px -2px var(--cast);
	}
	.switch.down i {
		transform: scaleY(-1);
	}

	.house {
		position: relative;
		padding: 70px var(--gutter-r) 60px var(--gutter-l);
	}
	section {
		position: relative;
		scroll-margin-top: 40px;
	}
	.also {
		display: grid;
		grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
		column-gap: clamp(32px, 4.5vw, 80px);
		margin-bottom: clamp(110px, 13vw, 190px);
	}
	.also h2 {
		margin: 0;
		font-size: clamp(1.7rem, 2.6vw, 2.7rem);
		letter-spacing: -0.01em;
		line-height: 1;
	}
	.also ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.also li {
		display: grid;
		grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		gap: 6px 24px;
		padding: 20px 0;
		border-top: 1px solid var(--recess);
	}
	.also h3 {
		margin: 0;
		font-size: 1.35rem;
		letter-spacing: -0.02em;
		line-height: 1.2;
	}
	.also p {
		margin: 0;
		color: var(--soft);
	}

	.about {
		display: grid;
		grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		column-gap: clamp(32px, 6vw, 110px);
		align-items: center;
		margin-bottom: clamp(110px, 13vw, 190px);
	}
	.photo {
		display: grid;
		padding: 14px;
		border-radius: 20px;
		background: var(--plastic);
		box-shadow: var(--moulded);
	}
	.photo picture {
		display: contents;
	}
	.photo img,
	.photo svg {
		grid-area: 1 / 1;
		display: block;
		width: 100%;
		height: auto;
		border-radius: 8px;
	}
	.photo path {
		fill: none;
		stroke: var(--c);
		stroke-width: 17;
	}
	.about h2,
	.contact h2 {
		margin: 0;
		font-size: clamp(2.5rem, 5.2vw, 5.4rem);
		line-height: 0.95;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.about p {
		max-width: 56ch;
		margin: 24px 0 0;
		font-size: 1.2rem;
	}
	.about p + p {
		margin-top: 14px;
	}

	.contact {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 32px;
		padding: clamp(32px, 5vw, 76px);
		border-radius: 26px;
		background: var(--plastic);
		box-shadow: var(--moulded);
	}
	.contact p {
		margin: 20px 0 0;
		font-size: 1.15rem;
		color: var(--soft);
	}
	.big {
		margin-top: 30px;
		padding: 18px 32px;
		font-size: 1.2rem;
	}
	.contact .mail {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 18px;
		margin-top: 34px;
		color: var(--ink);
	}
	.contact .links {
		display: flex;
		gap: 22px;
		margin-top: 8px;
	}
	.final {
		position: absolute;
		right: -20px;
		top: 50%;
		width: 34px;
		height: 104px;
		margin-top: -52px;
		border: 7px solid var(--plastic);
		border-radius: 4px 11px 11px 4px;
		background: var(--deep);
		box-shadow:
			0 0 0 1px var(--recess),
			0 8px 14px -6px var(--cast);
	}
	.lamps {
		display: flex;
		flex-direction: column-reverse;
		gap: 16px;
		margin-right: 12px;
	}
	.lamps i {
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: var(--on);
		box-shadow:
			0 0 0 4px var(--wall),
			0 0 18px var(--on);
		transition:
			background 0.3s,
			box-shadow 0.3s;
	}

	@media (max-width: 1239px) {
		header {
			padding: 14px 20px 0 var(--gutter-l);
		}
		nav {
			gap: 18px;
		}
		.wide-only {
			display: none;
		}
		.switch {
			width: 44px;
			height: 48px;
			padding: 7px 12px;
		}
		.house {
			padding-top: 20px;
			padding-bottom: 32px;
		}
		.also,
		.about {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 28px;
			margin-bottom: 100px;
		}
		.also li {
			grid-template-columns: minmax(0, 1fr);
		}
		.photo {
			padding: 8px;
			border-radius: 13px;
		}
		.contact {
			padding: 34px 22px 40px;
			border-radius: 16px;
		}
		.lamps {
			position: absolute;
			top: 18px;
			right: 18px;
			flex-direction: row;
			gap: 9px;
			margin: 0;
		}
		.lamps i {
			width: 9px;
			height: 9px;
			box-shadow: 0 0 8px var(--on);
		}
		.contact h2 {
			margin-top: 14px;
		}
		.big {
			padding: 16px 20px;
			font-size: 1.05rem;
		}
		.final {
			right: -8px;
			width: 14px;
			height: 42px;
			margin-top: -21px;
			border-width: 3px;
		}
	}
</style>
