# avenita.dev

Portafolio de Adrián Vázquez Nieto. Un equipo blanco con seis cables de colores: cada cable es un proyecto y se conecta a la pantalla del inicio.

SvelteKit 5, TypeScript y CSS propio. Todo se prerenderiza con `adapter-static` y se sirve con nginx (`Dockerfile`).

```bash
bun install
bun run dev
bun run check && bun run lint
bun run build
```

## Dónde cambiar cosas

- **Textos, proyectos, colores de cable y contacto:** `src/lib/content.ts`, en español e inglés. El orden de `projects` define el orden de la página y de los cables.
- **Capturas:** `static/shots/`. Escritorio 1600 × 1000, celular 520 × 1125.
- **Colores y materiales:** variables en `src/app.css`, con su versión de luz apagada.
- **Física de los cables:** `src/lib/rope.ts`. El panel del inicio está en `PatchBay.svelte`.
- **Cables que bajan por la página:** `Loom.svelte`. Mide la posición de cada `ProjectModule`, así que se acomoda solo si cambia el contenido.
- **Imagen para compartir:** `static/og-es.png` y `static/og-en.png` son capturas del inicio.

El panel está hecho para seis proyectos con cable. Los demás van en la lista `also`.
