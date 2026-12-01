# M5 · Pixel Perfect — Landing de AforoYa

> «Utility-first o nada.» Misión 5 de Programación Web I (U-tad, 2026-27).

Landing page de **AforoYa**, la app de nuestro proyecto de Proyectos III que enseña **cuánta gente hay en tu gimnasio en tiempo real** y a qué hora estará más tranquilo. Está maquetada solo con **Tailwind CSS v4** (configuración CSS-first, sin `tailwind.config.js`), es mobile-first, tiene modo oscuro con botón y animaciones de entrada registradas en `@theme`.

Demo real de la app (MVP): https://rafaeljaenhernandez-dev.github.io/PROYECTOS3/mvp/

## Cómo arrancarlo

Requisitos: Node.js 20 o superior.

```bash
npm install
npm run dev       # http://localhost:5173
```

Otros scripts: `npm run build` (genera `dist/`) y `npm run preview` (sirve el build).

Para revisarla como la corrige la rúbrica: DevTools → modo dispositivo → anchos **360**, **768** y **1280 px**, y el botón de luna/sol de la cabecera para cambiar de tema.

## Secciones de la página

| Sección | Qué enseña | Maquetación |
|---|---|---|
| Cabecera | Logo (un semáforo), navegación, tema y «Descargar» | `flex`; menú desplegable por debajo de `lg` |
| Héroe | «Entrena sin esperas» + móvil de muestra de la app | `grid` de 12 columnas en `lg` (7 + 5); una columna en móvil |
| Cinta en directo | Aforo de varios gimnasios desfilando | `flex` + `w-max` + animación `cinta` |
| Cómo funciona | Tres pasos | `grid` de 1 → 3 columnas |
| Previsión de hoy | Gráfica de barras por horas (7 a 22 h) | `grid-cols-16`: una columna por hora, barras con `items-end` |
| La app | Aforo por zonas, Avísame, Modo entreno, Resumen, Cerca de ti | Rejilla *bento*: 1 → 6 → 12 columnas con `col-span` y `row-span` |
| Para gimnasios | Ventajas + panel del dueño | `grid` de 2 columnas en `lg`; datos en un `dl` con `grid-cols-2` |
| Preguntas | Acordeón con `<details>` (sin JavaScript) | `flex`; el «+» gira con `group-open:` |
| Llamada final y pie | «Tu gimnasio, en verde» | `flex` que pasa de columna a fila |

## Estructura

```
├── index.html          Toda la maqueta (solo clases de utilidad de Tailwind)
├── src/
│   ├── style.css       @import "tailwindcss" + @theme (tokens y animaciones) + variante dark + utilidad retardo-*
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

- **Color**: dos superficies (`papel` para el claro, `tinta` para el oscuro, cada una con variantes `-2` y `-3`), dos grises de texto secundario (`gris` sobre papel y `niebla` sobre tinta, ambos con contraste AA), el acento de marca `volt` (con `volt-oscuro` para texto sobre papel) y el **semáforo** del producto: `libre`, `medio` y `lleno`. Todo en `oklch`, así las luminosidades son comparables entre colores.
- **Tipografía**: `font-display` (Big Shoulders Display, condensada, de marcador deportivo) para titulares y números, y `font-sans` (Archivo) para el texto. Dos tamaños propios con `clamp()`: `text-gigante` y `text-marcador`.
- **Espaciado**: `py-seccion` (5 rem) y `lg:py-seccion-lg` (8 rem) separan todas las secciones igual; `max-w-pagina` (76 rem) es el ancho de todo el contenido.
- **Forma**: `rounded-tarjeta`, `rounded-movil`, `shadow-duro` (sombra plana desplazada) y `shadow-duro-volt` para el tema oscuro.

### Responsive mobile-first

Las clases sin prefijo son las de móvil; los prefijos solo **añaden** cambios hacia arriba. Uso los breakpoints de Tailwind que encajan con los anchos de la rúbrica:

- **base (360 px)**: todo en una columna, botones a ancho completo, eje de la gráfica con una etiqueta cada 3 horas.
- **`sm` (640)**: los botones del héroe se ponen en fila y aparece «Descargar».
- **`md` (768)**: bento de 6 columnas, pasos en 3 columnas, eje con todas las horas.
- **`lg` (1024)**: héroe a dos columnas, navegación completa en la cabecera y bento de 12 columnas. La navegación espera a `lg` porque en 768 px los cuatro enlaces partían línea.

Comprobado con Playwright en 360, 768 y 1280 px, en claro y en oscuro: `scrollWidth` igual al ancho de la ventana (sin scroll horizontal).

### Flexbox o Grid

- **Grid** cuando hay que alinear en **dos dimensiones** o repartir columnas: héroe, pasos, gráfica (barras y eje usan el mismo `grid-cols-16`, así cada hora queda debajo de su barra), bento y panel de datos.
- **Flex** para filas o columnas de **una dimensión**: cabecera, botones, chips, filas «nombre — porcentaje» con `justify-between`, pie.
- **Sin posicionamiento absoluto**: el punto que late del distintivo «En directo» son dos `span` en la misma celda de un grid (`col-start-1 row-start-1`). Lo único «posicionado» es la cabecera `sticky` y el enlace «Saltar al contenido», que solo aparece con el foco del teclado.

### Modo oscuro

`dark:` por defecto sigue a `prefers-color-scheme`. Lo redefino con `@custom-variant dark (&:where(.dark, .dark *))` para que dependa de la clase `.dark` en `<html>`:

1. Un script pequeño en el `<head>` pone la clase **antes de pintar** (lo guardado en `localStorage` o, si no hay nada, el tema del sistema), para que no haya parpadeo.
2. `tema.js` cambia la clase con el botón, lo guarda y actualiza el `aria-label`.

Criterio de contraste: el texto sobre `volt` y sobre los colores del semáforo es siempre `tinta` (en los dos temas); los colores del semáforo no se usan como color de texto sobre papel porque no llegan a 4,5:1. En oscuro las sombras pasan a `shadow-duro-volt` o desaparecen, porque una sombra negra sobre fondo negro no se ve.

### Animaciones (bonus)

En `@theme` registro `--animate-entrada`, `--animate-crecer` y `--animate-cinta` con sus `@keyframes` dentro del propio `@theme`; Tailwind crea `animate-entrada`, `animate-crecer` y `animate-cinta`. Para escalonar las entradas del héroe creé una utilidad funcional:

```css
@utility retardo-* {
  animation-delay: calc(--value(integer) * 1ms);
}
```

Todas van con `motion-safe:`, así que si el sistema pide reducir movimiento no se anima nada (comprobado: `animation-name: none` con `reducedMotion: 'reduce'`). `entrada` usa `both` para que el elemento esté invisible durante el retardo y no «salte».

## Uso de IA

- **Herramienta**: Claude (Claude Code), como en la M3 y la M4.
- **Qué hizo la IA**: propuso la dirección visual (semáforo de aforo + verde volt + tipografía de marcador), escribió el `@theme`, la maqueta de `index.html`, los tres ficheros de JavaScript y este README, y revisó la página con capturas en 360, 768 y 1280 px en los dos temas.
- **Prompts reales relevantes**:
  1. El enunciado de la M5 copiado tal cual («Maqueta una landing page real (de un producto inventado o de tu proyecto) con Tailwind CSS v4: responsive de móvil a escritorio, modo oscuro y un sistema de diseño coherente con @theme…» con la rúbrica), indicando que el producto fuera AforoYa.
  2. «¿Subo la M5 a tu repo Web-I como en la M4?» → «Sí, a Web-I/Mision5».
- **Cómo lo verifiqué**:
  - `npm run build` sin errores y revisión del CSS generado: existen `@keyframes entrada`, `crecer` y `cinta`, y las clases `retardo-100…400`.
  - Capturas con Playwright en 360, 768 y 1280 px, en claro y oscuro, comprobando que no hay scroll horizontal. Esas capturas destaparon tres fallos que se corrigieron en su propio commit: la navegación partía línea en 768 px, el resaltado de «esperas» tapaba la línea de arriba y las etiquetas 19 y 20 del eje se montaban en móvil.
  - Pruebas de comportamiento: el botón de tema pone `.dark` y guarda `oscuro`; el menú móvil se abre; con movimiento reducido no hay animaciones.
- **Qué revisé o escribí yo**: [Completar: qué partes has leído línea a línea, qué cambiaste a mano y qué has probado tú en el navegador]

## Autopsia

### 1. Modo oscuro por clase (`@custom-variant`) en vez del `dark:` por defecto

**Elegí** redefinir la variante para que dependa de `.dark` y añadir un botón con `localStorage`.
**Descarté** dejar `dark:` con su comportamiento por defecto (`prefers-color-scheme`), que no necesita ni una línea de JavaScript.
**Por qué es discutible**: añade un script en el `<head>` (necesario para evitar el parpadeo) y un módulo más. A cambio, se puede revisar el modo oscuro sin cambiar el tema del sistema operativo y el usuario elige; si nunca elige, se sigue respetando el tema del sistema.

### 2. Gráfica y móvil de muestra hechos con utilidades en vez de imágenes

**Elegí** construir el móvil del héroe, la gráfica de previsión y el panel del gimnasio con `div`, `grid` y alturas arbitrarias (`h-[92%]`).
**Descarté** usar capturas de la app (PNG) o una librería de gráficas.
**Por qué es discutible**: el HTML es más largo y las alturas de las barras son valores fijos escritos a mano (`h-[30%]`, `h-[46%]`…), que en una app real vendrían de datos. A cambio, todo se adapta al tema oscuro y al ancho de pantalla, se lee con lector de pantalla (cada barra lleva su texto `sr-only`) y demuestra Grid de verdad: barras y eje comparten el mismo `grid-cols-16`.

## Autor

Jaime González ([@JaimeGonzalez123](https://github.com/JaimeGonzalez123))
