import type { Handle } from '@sveltejs/kit';

/** Escribe el idioma de la ruta en <html lang> al prerenderizar. */
export const handle: Handle = ({ event, resolve }) =>
	resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', event.params.lang ?? 'es')
	});
