import type { Handle } from '@sveltejs/kit';

/** Escribe el idioma de la ruta en <html lang> al prerenderizar. */
export const handle: Handle = ({ event, resolve }) =>
	resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', event.params.lang ?? 'es'),
		// Las tres letras que se ven al abrir se piden junto con la página.
		preload: ({ type, path }) =>
			type === 'js' || (type === 'font' && /-latin-(400|700|wght)-normal.*woff2$/.test(path))
	});
