# avenita.dev

Portafolio de Adrián Vázquez Nieto. Un equipo blanco con seis cables de colores: cada cable es un proyecto y se conecta solo a la pantalla del inicio, uno tras otro. De fondo, equipos isométricos de línea fina se transforman al bajar por la página.

SvelteKit 5, TypeScript y CSS propio. Todo se prerenderiza con `adapter-static` y se sirve con nginx (`Dockerfile`).

```bash
bun install
bun run dev
bun run check && bun run lint
bun run build
```

## Dónde cambiar cosas

- **Textos, proyectos, colores de cable y contacto:** `src/lib/content.ts`, en español e inglés. El orden de `projects` define el orden de la página y de los cables.
- **Capturas:** `static/shots/`. Escritorio 1600 × 1000, celular 520 × 1125. Si la captura de celular viene de la web, `bar` pinta la barra de estado del color que le toque.
- **Logos del stack:** `static/stack/`, de los paquetes `logos` y `simple-icons` de Iconify. Se asignan por nombre en `ProjectModule.svelte`.
- **Colores y materiales:** variables en `src/app.css`, con su versión de luz apagada.
- **Laptop y celular:** `Devices.svelte`, dibujados con CSS.
- **Fondo:** `SystemField.svelte` acomoda los dibujos alrededor de cada `data-station`, con el color de `data-tone`, y los desvanece junto a `data-quiet`. Las figuras están en `src/lib/iso.ts`.
- **Física de los cables:** `src/lib/rope.ts`. El panel del inicio está en `PatchBay.svelte`.
- **Cables que bajan por la página:** `Loom.svelte`. Mide la posición de cada `ProjectModule`, así que se acomoda solo si cambia el contenido.
- **Capturas nuevas:** guarda el `.webp` en `static/shots/` y corre `python3 scripts/imagenes.py` (Pillow 11.3+) para generar las versiones AVIF por tamaño. Si reemplazas una, usa otro nombre: el navegador las guarda un mes.
- **Imagen para compartir:** `static/og-es.png` y `static/og-en.png` son capturas del inicio.

El panel está hecho para seis proyectos con cable. Los demás van en la lista `also`.
