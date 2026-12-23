/** Anchos que genera `scripts/imagenes.py` para cada tipo de imagen de `static/shots`. */
const widths = {
	desktop: [240, 480, 720, 1080, 1600],
	phone: [120, 260, 520],
	photo: [480, 800, 1122]
};

/** `/shots/lmo.webp` → las versiones AVIF para `srcset`. El .webp queda como respaldo. */
export const avif = (src: string, kind: keyof typeof widths) =>
	widths[kind].map((w) => `${src.replace('.webp', '')}-${w}w.avif ${w}w`).join(', ');

type Place = 'hero' | 'pair' | 'flank' | 'trio';

/** Ancho en pantalla de cada equipo: primero con diseño angosto, luego con el ancho. */
export const laptopSizes: Record<Place, string> = {
	hero: '(max-width: 1239px) min(61vw, 416px), 36vw',
	pair: '(max-width: 1239px) min(67vw, 565px), 42vw',
	flank: '(max-width: 1239px) min(58vw, 484px), 57vw',
	trio: '1px'
};
export const phoneSizes: Record<Place, string> = {
	hero: '(max-width: 1239px) min(14vw, 94px), 8vw',
	pair: '(max-width: 1239px) min(15vw, 127px), 10vw',
	flank: '(max-width: 1239px) min(12vw, 102px), 12vw',
	trio: '(max-width: 1239px) min(26vw, 219px), 17vw'
};
export const photoSizes = '(max-width: 1239px) calc(100vw - 96px), 35vw';
