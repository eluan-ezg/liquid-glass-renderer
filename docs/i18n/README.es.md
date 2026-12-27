# liquid-glass-renderer

[English](../../README.md) · **Español** · [日本語](../../README.ja.md)

**Liquid glass para la web en un solo archivo sin dependencias.** Inspirado en Liquid Glass de Apple y hecho con WebGL2, ofrece refracción, dispersión y reflexión de Fresnel reales, con `backdrop-filter` de CSS como alternativa. MIT.

![Liquid glass renderizado en WebGL2: una píldora que refracta las luces del techo, dos gotas que se funden sobre un atardecer, franjas de color, gotas de lluvia sobre el cristal](../hero.gif)

- **Visuales reales:** refracción de Snell en ambas superficies, reflexión de Fresnel en los bordes y franjas de color a partir del número de Abbe.
- **Formas que se unen:** rectángulo, píldora, círculo y squircle, hasta cuatro a la vez, unidas sin costura.
- **Efectos de superficie:** gotas de lluvia, cristal acanalado, azulejos, arañazos, vaho y escarcha.
- **Pequeño:** unos 23 kB, cero dependencias, módulo ES, CommonJS o un `<script>` simple, con tipos incluidos.
- **29 presets** en `presets/presets.json`, los mismos que usa el [playground](https://eluan-ezg.github.io/liquid-glass-playground/).

**[Demo en vivo](https://eluan-ezg.github.io/liquid-glass-renderer/)** · **[Playground: ajusta y exporta un estilo](https://eluan-ezg.github.io/liquid-glass-playground/)** · [npm](../../packages/liquid-glass/) · [Good first issues](https://github.com/eluan-ezg/liquid-glass-renderer/labels/good%20first%20issue)

## Inicio rápido

```html
<canvas id="glass" style="position:fixed;inset:0;width:100%;height:100%"></canvas>
<script src="https://cdn.jsdelivr.net/gh/eluan-ezg/liquid-glass-renderer@v0.1.0/src/liquid-glass.js"></script>
<script>const img = new Image(); img.onload = () => LiquidGlass.mount(glass, { background: img, shapes: (w, h) => [{ x: w / 2, y: h / 2, w: 320, h: 96, shape: 'pill' }] }); img.src = 'your-photo.jpg';</script>
```

| | |
|---|---|
| ![Refracción real](../tiles/refraction.jpg) | ![Dispersión](../tiles/dispersion.jpg) |
| ![Formas que se funden](../tiles/merge.jpg) | ![Gotas de lluvia](../tiles/drops.jpg) |

<details>
<summary><b>API</b></summary>

- `LiquidGlass.mount(canvas, { background, shapes, params })` se encarga del tamaño, la densidad de píxeles del dispositivo y el redimensionado. Devuelve `{ update, redraw, refreshBackground, drawNow, destroy }`, o `null` sin WebGL2.
- `LiquidGlass.create(canvas)` es el renderizador de bajo nivel: `setBackground(source)`, `render(shapes, params, dpr)` y `destroy()`.
- `LiquidGlass.cssFallback(params, shape)` devuelve declaraciones CSS (`backdrop-filter`, borde y sombra) para navegadores sin WebGL2.
- `LiquidGlass.DEFAULTS` contiene cada parámetro y su valor por defecto. Todas las claves y rangos: [docs/parameters.md](../parameters.md).
- Una forma es `{ x, y, w, h, shape, radius, rotation }` en píxeles CSS, con `x, y` como centro.
- El fondo es una imagen que le pasas: un canvas, una imagen o un fotograma de vídeo. Los navegadores no dejan que una página lea su propio DOM en vivo.
- El cristal solo pinta. Los botones y textos reales siguen en el DOM por encima del canvas, así que el foco, los enlaces y los lectores de pantalla siguen funcionando.

</details>

<details>
<summary><b>Cómo funciona la luz</b></summary>

- La forma es un campo de distancia con signo. Varias formas se unen mediante un mínimo suave, y la normal es la pendiente del campo de alturas.
- La ley de Snell se aplica en la parte superior curva y en la base plana, con una capa de aire. El centro queda plano, así que el texto bajo cristal transparente sigue nítido.
- La dispersión sigue la fórmula de Cauchy ajustada a `n_d` y al número de Abbe, muestreada a lo largo del espectro.
- La reflexión usa el término de Fresnel de Schlick: un destello en el borde iluminado y un reflejo suave en el lado opuesto.
- Cada gota es una pequeña lente esférica.

</details>

<details>
<summary><b>Qué hay en este repositorio</b></summary>

| Ruta | Qué |
|---|---|
| `src/liquid-glass.js` | El renderizado |
| `src/scenes.js` | Fondos dibujados con código y contenido sobre el cristal |
| `src/roles.js` | Runtime de exportación por roles: un estilo por cada rol de la interfaz, con una prueba de exactitud |
| `presets/presets.json` | Presets. `src/presets.js` se genera a partir de él con `node tools/build-presets.mjs` |
| `packages/liquid-glass/` | El paquete npm `liquid-glass-renderer` |
| `examples/` | Botón, tarjeta y píldoras fundidas |
| `tests/reference.html` | Prueba de referencia por píxeles: el título debe empezar por PASS |

</details>

## Licencia

| Qué | Licencia |
|---|---|
| Todo en este repositorio | [MIT](../../LICENSE), Copyright (c) 2026 CleverEAde Tangarife Zäch |
| Fotos en `docs/` | CC0, del [conjunto de fotos del playground](https://github.com/eluan-ezg/liquid-glass-playground/blob/main/assets/backgrounds/CREDITS.md) |

El [playground](https://github.com/eluan-ezg/liquid-glass-playground) que usa este renderizador tiene su propia licencia: PolyForm Noncommercial. Todo lo que exportes desde ella es MIT.

**Hecho por** CleverEAde Tangarife Zäch, creador de [Go and Grow](https://goandgrow.app). "Liquid glass" se refiere a un estilo visual; este proyecto no está afiliado a Apple.
