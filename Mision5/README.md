# M5 · Pixel Perfect — Landing de Fermento

> «Utility-first o nada.» Misión 5 de Programación Web I (U-tad, 2026-27).

Landing page de **Fermento**, una app inventada para **cuidar la masa madre**: avisa de cuándo refrescarla según la temperatura de la cocina, mide con una foto cuánto ha subido y planifica el horneado hacia atrás desde la hora en que quieres el pan. Está maquetada solo con **Tailwind CSS v4** (configuración CSS-first, sin `tailwind.config.js`), es mobile-first, tiene modo oscuro con botón y animaciones de entrada registradas en `@theme`.

## Cómo arrancarlo

Requisitos: Node.js 20 o superior.

```bash
npm install
npm run dev       # http://localhost:5173
```

Otros scripts: `npm run build` (genera `dist/`) y `npm run preview` (sirve el build).

Para revisarla como la corrige la rúbrica: DevTools → modo dispositivo → anchos **360**, **768** y **1280 px**, y el botón de luna/sol de la cabecera para cambiar de tema.

## Dirección visual

La idea es un **obrador de barrio**, no una app de tecnología: titulares en serif editorial (Fraunces) con la segunda mitad en cursiva y color («Tu masa madre, *en su punto.*»), colores sacados del pan (harina, miga, corteza, centeno, trigo y horno), una etiqueta de ticket con borde discontinuo y la protagonista, **Rigoberta**, una masa madre de centeno de 147 días que vive en un tarro dibujado solo con utilidades. El modo oscuro no es «invertir colores»: es el centeno, un marrón casi negro, con el trigo como acento.

## Secciones de la página

| Sección | Qué enseña | Maquetación |
|---|---|---|
| Cabecera | Logo (un tarro), navegación, tema y «Descargar» | `flex`; menú desplegable por debajo de `lg` |
| Héroe | Titular + tarro de Rigoberta con su ficha (×2,1, en su punto) | `grid` de 12 columnas en `lg` (7 + 5); tarro y ficha en `flex` que pasa de columna a fila en `sm` |
| Cómo funciona | Tres pasos | `grid` de 1 → 3 columnas |
| Planificador | Cuenta atrás de viernes 22:00 a sábado 12:15 | `grid`: en móvil cada paso es `grid-cols-[5.5rem_1fr]` (hora · paso); en `lg`, 7 columnas en horizontal |
| La app | Refrescos según temperatura, avisos, calculadora, diario, modo vacaciones | Rejilla *bento*: 1 → 6 → 12 columnas con `col-span` y `row-span` |
| Precios | Plan Miga (gratis) y Corteza | `grid` de 2 columnas desde `md`; listas en `flex` |
| Preguntas | Acordeón con `<details>` (sin JavaScript) | `flex`; el «+» gira con `group-open:` |
| Llamada final y pie | «El sábado, pan.» | `flex` que pasa de columna a fila |

## Estructura

```
├── index.html          Toda la maqueta (solo clases de utilidad de Tailwind)
├── src/
│   ├── style.css       @import "tailwindcss" + @custom-variant dark + @theme (tokens y animaciones) + utilidad retardo-*
│   ├── main.js         Punto de entrada: arranca el tema y el menú
│   ├── tema.js         Botón de modo oscuro (clase .dark en <html> + localStorage)
│   └── menu.js         Menú móvil (aria-expanded, cierre con Escape y al elegir enlace)
├── vite.config.js      Plugin @tailwindcss/vite (no hay tailwind.config.js ni postcss.config.js)
├── package.json
└── .gitignore          node_modules/, dist/, build/, .env…
```

## Decisiones

### Sistema de diseño en `@theme`

Todos los valores de la página salen de los tokens de `src/style.css`. Cada variable crea sus utilidades:

- **Color**: superficies `harina` (claro) y `centeno` (oscuro), cada una con variantes `-2` y `-3`; texto `corteza` y `corteza-suave` sobre harina y `avena` sobre centeno (todos con contraste AA); acentos `trigo` (siempre con texto corteza encima), `horno` y `horno-oscuro` (este para texto sobre harina). Y los **estados de la masa madre**: `dormida`, `despierta`, `punto` y `pasada`, que se repiten en la leyenda, la ficha, los avisos y la tabla de temperaturas. Todo en `oklch`, así las luminosidades se comparan bien entre colores.
- **Tipografía**: `font-display` (Fraunces) para titulares y cifras, y `font-sans` (DM Sans) para el texto. Dos tamaños propios con `clamp()`: `text-titular` y `text-cifra`.
- **Espaciado**: `py-seccion` (5 rem) y `lg:py-seccion-lg` (8 rem) separan todas las secciones igual; `max-w-pagina` (74 rem) es el ancho de todo el contenido.
- **Forma**: `rounded-tarjeta`, `rounded-tarro`, `shadow-horno` (sombra cálida y difusa) y `shadow-sello` (sombra plana, como un sello).

### Responsive mobile-first

Las clases sin prefijo son las de móvil; los prefijos solo **añaden** cambios hacia arriba. Uso los breakpoints de Tailwind, que encajan con los anchos de la rúbrica:

- **base (360 px)**: todo en una columna, botones a ancho completo, el planificador como lista «hora · paso».
- **`sm` (640)**: botones del héroe en fila; tarro y ficha uno al lado del otro; aparece «Descargar».
- **`md` (768)**: pasos en 3 columnas, bento de 6, precios a 2.
- **`lg` (1024)**: héroe a dos columnas, navegación completa, planificador horizontal de 7 columnas y bento de 12. La navegación espera a `lg` porque en 768 px los enlaces no caben con los botones.

Comprobado con Playwright en 360, 768 y 1280 px, en claro y en oscuro: `scrollWidth` igual al ancho de la ventana (sin scroll horizontal).

### Flexbox o Grid

- **Grid** cuando hay que alinear en **dos dimensiones** o repartir columnas: héroe, pasos, planificador, bento, precios, la tabla de temperaturas (`grid-cols-[3.5rem_1fr_3rem]`: temperatura · barra · horas, para que todas las barras empiecen y acaben en el mismo sitio) y la calculadora (`dl` con `grid-cols-2`).
- **Flex** para filas o columnas de **una dimensión**: cabecera, botones, listas, leyenda de estados, pie.
- **Sin posicionamiento absoluto**: el tarro es un grid de **una sola celda** donde la masa y la marca del refresco se apilan con `col-start-1 row-start-1` y se apoyan abajo con `self-end`. El sello usa el mismo truco: el texto que gira y la espiga quieta comparten celda. Lo único «posicionado» es la cabecera `sticky` y el enlace «Saltar al contenido», que solo aparece con el foco del teclado.

### Modo oscuro

`dark:` por defecto sigue a `prefers-color-scheme`. Lo redefino con `@custom-variant dark (&:where(.dark, .dark *))` para que dependa de la clase `.dark` en `<html>`:

1. Un script pequeño en el `<head>` pone la clase **antes de pintar** (lo guardado en `localStorage` o, si no hay nada, el tema del sistema), para que no haya parpadeo.
2. `tema.js` cambia la clase con el botón, lo guarda y actualiza el `aria-label`.

El fondo y el color de texto de cada tema van en un `div` que envuelve toda la página, no solo en `<body>`: al ver la página incrustada en otra (la vista previa), los estilos de esa página pisaban los de `body` y en oscuro el texto salía negro sobre fondo oscuro.

Criterio de contraste: el texto sobre `trigo` es siempre `corteza`, en los dos temas. Los acentos de texto cambian de tema (`text-horno-oscuro dark:text-trigo`) porque el terracota oscuro no se lee sobre el centeno. La sombra de sello de la ficha se quita en oscuro (`dark:shadow-none`): una sombra corteza sobre un fondo casi negro no se ve y solo ensucia el borde.

### Animaciones (bonus)

En `@theme` registro nueve animaciones con sus `@keyframes` dentro del propio `@theme`; cada `--animate-*` crea su utilidad (`animate-entrada`, `animate-levar`…):

| Utilidad | Dónde | Qué hace |
|---|---|---|
| `animate-entrada` | Texto del héroe | Sube 1,5 rem y aparece, escalonado con `retardo-*` |
| `animate-trazar` | Subrayado de «en su punto.» | Dibuja el trazo SVG: `pathLength="1"` + `stroke-dasharray="1"` y se anima `stroke-dashoffset` de 1 a 0 |
| `animate-levar` | Masa del tarro | Crece desde la mitad (`scaleY` con `origin-bottom`), como si levara |
| `animate-burbuja` | Burbujas de la masa | Suben y se desvanecen en bucle, cada una con su retardo |
| `animate-girar` | Sello «Sin prisas» | Gira sin parar; la espiga del centro está en la misma celda del grid y no gira |
| `animate-flotar` | Etiquetas 23 °C y 6 h | Suben y bajan, desfasadas |
| `animate-deslizar` | Cinta de panes | Bucle infinito: la lista va duplicada y se mueve `-50%` |
| `animate-llenar` | Barras de temperatura y línea del planificador | Crecen desde la izquierda (`scaleX` con `origin-left`) |
| `animate-vapor` | Vapor de la hogaza | Tres volutas que suben y se desvanecen, desfasadas |

Además, tres utilidades propias con `@utility`:

```css
/* retardo-200 → animation-delay: 200ms */
@utility retardo-* {
  animation-delay: calc(--value(integer) * 1ms);
}

/* Se anima mientras entra en pantalla, sin JavaScript */
@utility revelar {
  animation: var(--animate-entrada);
  animation-timeline: view();
  animation-range: entry 0% cover 30%;
}
```

- `revelar` y `revelar-llenar` reutilizan los `@keyframes` de `@theme`, pero ligados al **scroll** (`animation-timeline: view()`): títulos, tarjetas y barras aparecen al entrar en pantalla. Van en `@utility` y no como `animate-entrada` + otra clase porque el atajo `animation` reinicia `animation-timeline`, y dentro de una sola regla el orden está garantizado. En navegadores sin soporte (Firefox), `animation-timeline` se ignora y la animación se reproduce una vez al cargar, así que el contenido nunca se queda oculto.
- `grano`: la textura de puntos del fondo, con `radial-gradient` sobre el token de color y `@variant dark` dentro de la utilidad para el tema oscuro.
- Al pasar el ratón: las tarjetas se levantan (`hover:-translate-y-1`), las flechas de los botones se mueven (`group-hover:`) y la ficha del tarro se inclina.

Todas las animaciones van con `motion-safe:`, así que si el sistema pide reducir movimiento no se anima nada (comprobado con `reducedMotion: 'reduce'`: `animation-name: none` y todo visible). `entrada` y `levar` usan `both` para que el elemento esté en su estado inicial durante el retardo y no «salte».

## Uso de IA

- **Herramienta**: Claude (Claude Code), como en la M3 y la M4.
- **Qué hizo la IA**: propuso el producto y la dirección visual, escribió el `@theme`, la maqueta de `index.html`, los tres ficheros de JavaScript y este README, y revisó la página con capturas en 360, 768 y 1280 px en los dos temas.
- **Prompts reales relevantes**:
  1. El enunciado de la M5 copiado tal cual («Maqueta una landing page real (de un producto inventado o de tu proyecto) con Tailwind CSS v4: responsive de móvil a escritorio, modo oscuro y un sistema de diseño coherente con @theme…» con la rúbrica).
  2. «no lo hagas de aforo ya que es un proyecto comun con otros alumnos y no puede ser igual, haz uno nuevo».
  3. «quiero que la mejores graficamente mucho mas y que tenga animaciones y demas» → sello giratorio, etiquetas flotantes, subrayado dibujado, cinta de panes, hogaza con vapor y animaciones al hacer scroll. La primera versión era la landing de AforoYa, nuestro proyecto de grupo de Proyectos III; la cambié por un producto inventado para que no coincidiera con la de mis compañeros. Por eso los primeros commits son de AforoYa.
- **Cómo lo verifiqué**:
  - `npm run build` sin errores y revisión del CSS generado: están los `@keyframes` y las clases `retardo-*`, `revelar` y `grano`.
  - Scroll con Playwright: la tarjeta de precios tiene opacidad 0 antes de llegar y 1 al entrar en pantalla.
  - Capturas con Playwright en 360, 768 y 1280 px, en claro y oscuro, sin scroll horizontal. Las capturas destaparon un fallo: la marca del refresco quedaba **debajo** de la masa, porque un elemento con `transform` (la animación `levar`) se pinta en una capa superior. Se arregló con `z-10`, que funciona en los hijos de un grid sin necesidad de `position`.
  - Pruebas de comportamiento: el botón de tema pone `.dark` y guarda `oscuro`; el menú móvil se abre; con movimiento reducido no hay animaciones.
- **Qué revisé o escribí yo**:Revise el funcionamieneto de la pagina al completo y que fuese coherente, al igual que correccion de fallos menores y detalles visuales.

## Autopsia

### 1. Modo oscuro por clase (`@custom-variant`) en vez del `dark:` por defecto

**Elegí** redefinir la variante para que dependa de `.dark` y añadir un botón con `localStorage`.
**Descarté** dejar `dark:` con su comportamiento por defecto (`prefers-color-scheme`), que no necesita ni una línea de JavaScript.
**Por qué es discutible**: añade un script en el `<head>` (necesario para evitar el parpadeo) y un módulo más. A cambio, se puede revisar el modo oscuro sin cambiar el tema del sistema operativo y el usuario elige; si nunca elige, se sigue respetando el tema del sistema.

### 2. El tarro y las tarjetas de la app hechos con utilidades en vez de imágenes

**Elegí** construir el tarro, la ficha de Rigoberta, la tabla de temperaturas y la calculadora con `div`, `grid` y medidas arbitrarias (`h-[82%]`, `w-[58%]`).
**Descarté** usar una ilustración o capturas de la app en PNG/SVG.
**Por qué es discutible**: el HTML es más largo y los valores (alturas, anchos de barra) están escritos a mano, cuando en una app real vendrían de datos. A cambio, todo cambia de tema solo con `dark:`, se adapta al ancho, se puede animar con las mismas utilidades (la masa leva) y el tarro lleva un `aria-label` que explica lo que se ve.

## Autor

Jaime González ([@JaimeGonzalez123](https://github.com/JaimeGonzalez123))
