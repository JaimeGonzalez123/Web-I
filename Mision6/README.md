# M6 · Boss Final — Micelio, ¿salen setas este finde?

> «Servidor y cliente, unidos por fin.» Misión 6 de Programación Web I (U-tad, 2026-27).

**Micelio** es una guía de setas de la península con un **índice setero**: para cada zona (Guadarrama, Pinares de Soria, Montes de Toledo, Baztán) pide en el servidor la **lluvia y la temperatura reales de los últimos 14 días** a Open-Meteo y calcula, de 0 a 100, si merece la pena coger la cesta. Con el **simulador «¿y si…?»** puedes mover la lluvia y la temperatura y ver cómo cambia el índice, y en la portada hay un juego, **«¿A la cesta o no?»**, para distinguir setas que se confunden en el monte. Cada seta tiene su ficha (cómo reconocerla, con qué se confunde, si es comestible, tóxica o mortal) y un formulario para **apuntar avistamientos** que guarda un API propio.

Hecho con **Next.js 16** (App Router, Turbopack), **React 19**, **TypeScript**, **Tailwind CSS v4** (lo de la M5, con `@theme`) y **Vitest + React Testing Library**.

**Producción (bonus):** https://web-i-psi.vercel.app/ (Vercel, Root Directory `Mision6`)

## Cómo arrancarlo

Requisitos: Node.js 20.9 o superior.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 39 tests con Vitest
npm run build && npm start   # versión de producción
```

Rutas para probar: `/`, `/setas`, `/setas/niscalo`, `/setas/cicuta-verde`, `/zonas/pinares-de-soria`. Y las de error: `/setas/trufa` y `/zonas/marte` (404), o cualquier zona sin conexión a internet (sale `error.tsx` con «Reintentar»).

## Estructura

```
app/
├── layout.tsx                 Layout raíz: cabecera, <main> y pie (aviso «ante la duda, no la cojas»)
├── page.tsx                   Portada: héroe animado, índice de las 4 zonas (fetch en paralelo), juego y setas de temporada
├── not-found.tsx              404 de toda la app
├── globals.css                Tailwind v4 + tokens en @theme
├── setas/
│   ├── layout.tsx             Layout anidado: leyenda lateral que se queda montada entre catálogo y ficha
│   ├── page.tsx               Catálogo (lista servida desde el servidor + buscador cliente)
│   └── [slug]/page.tsx        Ficha de una seta + avistamientos + formulario    → notFound()
├── zonas/[slug]/
│   ├── layout.tsx             Layout anidado: comprueba la zona (notFound) y pinta su cabecera
│   ├── page.tsx               Índice setero: fetch a Open-Meteo en el servidor + gráfica de lluvia
│   ├── loading.tsx            Esqueleto mientras llega el tiempo (streaming)
│   └── error.tsx              'use client' · si Open-Meteo falla, mensaje + reset()
└── api/
    ├── setas/route.ts         GET  ?q=&tipo=&mes=     200 | 400
    ├── setas/[slug]/route.ts  GET                     200 | 404
    └── avistamientos/route.ts GET ?seta=  ·  POST     200 | 201 | 400 | 404 | 415 | 422 (y 405 automático)
components/
├── BuscadorSetas.tsx          'use client' · filtra pidiendo GET /api/setas
├── FormAvistamiento.tsx       'use client' · POST /api/avistamientos + router.refresh()
├── SimuladorIndice.tsx        'use client' · deslizadores «¿y si…?» sobre el índice real
├── JuegoCesta.tsx             'use client' · juego «¿A la cesta o no?»
└── EtiquetaTipo.tsx           Server Component reutilizable (comestible / tóxica / mortal)
lib/
├── datos.ts                   12 setas y 4 zonas + funciones async getSeta(), getZona()…
├── logica.ts                  Lógica pura: temporada, filtro, índice setero, simulación, validación
├── clima.ts                   fetch a Open-Meteo con revalidate de 1 h
└── avistamientos.ts           «Base de datos» en memoria
tests/                         logica.test.ts · api.test.ts · componentes.test.tsx
```

33 archivos sin `node_modules` (la entrega admite menos de 34): por eso no hay `next.config` (no hace falta), ni ESLint, ni archivo de *setup* de Vitest (los *matchers* de jest-dom se importan en el propio test), y los tests de los cuatro componentes cliente van en un solo archivo. `next dev` genera un `AGENTS.md`; está en el `.gitignore` para no pasar del límite.

## Decisiones

### Rutas y layouts

- **Dos rutas dinámicas**: `/setas/[slug]` y `/zonas/[slug]`. En Next 16 `params` es una **promesa** (`await params`), y los tipos `PageProps<"/setas/[slug]">`, `LayoutProps` y `RouteContext` los genera Next a partir de las carpetas.
- **Tres niveles de layout**: el raíz, `setas/layout.tsx` (la leyenda lateral no se vuelve a renderizar al pasar del catálogo a una ficha) y `zonas/[slug]/layout.tsx` (ver «404 de verdad» más abajo).
- `generateMetadata` en las rutas dinámicas: el `<title>` es el nombre de la seta o de la zona.

### Frontera servidor / cliente

Todo es **Server Component** salvo cinco archivos, y cada uno tiene un motivo:

| Archivo | Por qué `'use client'` |
|---|---|
| `BuscadorSetas.tsx` | Estado (`useState`) que cambia con cada tecla y un efecto que llama al API. |
| `FormAvistamiento.tsx` | Estado de envío y errores, evento `submit` y `useRouter().refresh()`. |
| `SimuladorIndice.tsx` | Estado de los dos deslizadores y el contador animado con `requestAnimationFrame`. |
| `JuegoCesta.tsx` | Estado del juego (ronda, respuesta, aciertos) y clics. |
| `zonas/[slug]/error.tsx` | Next lo exige: es un *Error Boundary* de React y recibe `reset()`. |

Lo que se queda en el servidor y por qué:
- **Los datos** (`lib/datos.ts`) y **el fetch del tiempo** (`lib/clima.ts`): ningún componente cliente los importa, así que no viajan al navegador. La ficha solo pasa al formulario lo que necesita: el `slug` de la seta y `{ slug, nombre }` de cada zona, no el objeto entero.
- **La lista del catálogo** se pinta en el servidor y llega en el HTML (funciona sin JavaScript y se ve al instante); el buscador cliente solo la sustituye cuando hay filtros.
- **La lista de avistamientos** es del servidor. Tras un POST correcto, `router.refresh()` vuelve a pedir el árbol de Server Components y la lista aparece actualizada sin recargar ni tener una segunda copia de los datos en el cliente.
- **El simulador recibe solo tres arrays** (`lluvia`, `tmax`, `tmin`), no la respuesta entera de Open-Meteo. Su primer render se hace en el servidor con los deslizadores a 0, así que el índice real llega en el HTML. Y usa la **misma** función pura `calcularIndice()` que el servidor: la lógica no está duplicada.
- **El juego recibe solo los campos que enseña** (`Pick<Seta, …>`). Las siete rondas las elige la portada (servidor) en un orden fijo, por parejas que se confunden. Un orden aleatorio daría un HTML distinto en servidor y cliente (error de hidratación).
- **Las animaciones no necesitan JavaScript** y por eso no convierten nada en cliente: las esporas del héroe, las entradas escalonadas, las barras de lluvia y los títulos que aparecen al hacer scroll son CSS puro dentro de Server Components.
- `EtiquetaTipo` no tiene `'use client'`, pero se puede usar dentro de `BuscadorSetas`: un componente sin estado ni APIs de servidor funciona en los dos lados.

### Route Handlers (el mini-API)

- `GET /api/setas` valida los parámetros: un `tipo` inventado o `mes=13` devuelven **400** con el motivo, en vez de una lista vacía que parecería «no hay resultados».
- `POST /api/avistamientos` distingue cuatro respuestas: **415** si no llega como JSON, **400** si el JSON está roto, **422** con el error de cada campo si no valida (seta y zona existentes, fecha real y no futura, cantidad entera de 1 a 99, nota de 200 caracteres como máximo) y **201** con el avistamiento creado. Un `PUT` o `DELETE` lo responde Next con **405** sin escribir nada.
- La validación es una función pura (`validarAvistamiento`) que recibe «hoy» como parámetro, para poder probarla sin depender del día. «Hoy» es la fecha **de Madrid**: Vercel funciona en UTC y entre las 00:00 y la 01:00 rechazaría los avistamientos de ese día.
- Lo consumen los componentes cliente: el buscador (GET) y el formulario (POST).

### Data fetching y errores

- `lib/clima.ts` hace el `fetch` a Open-Meteo **en el servidor** con `next: { revalidate: 3600 }`: el tiempo de los últimos días no cambia cada segundo, así que se cachea una hora. Si la respuesta no es `ok`, **lanza un error** que recoge `error.tsx`.
- La **portada** pide las cuatro zonas **en paralelo** con `Promise.allSettled`: si falla una, esa tarjeta pone «Sin datos» y las demás se siguen viendo (allí no tendría sentido mandar al usuario a una página de error).
- `loading.tsx` muestra un esqueleto bajo la cabecera de la zona mientras llega la respuesta.
- **Un 404 de verdad**: con `loading.tsx`, Next empieza a enviar la página con un **200** antes de que `page.tsx` llegue a llamar a `notFound()`. Se veía el «no encontrado», pero con código 200 (lo comprobé con `curl -w '%{http_code}'`). La comprobación de la zona está en `zonas/[slug]/layout.tsx`, que queda **fuera** del Suspense de `loading.tsx`, y así `/zonas/marte` sí devuelve 404.
- La ficha de seta usa `await connection()`: los avistamientos cambian, así que se renderiza en cada petición y no se congela en el build.

### Tipografía y animaciones

- **Tipografía**: **Bricolage Grotesque** (titulares: grotesca con carácter y eje óptico, que ajusta el trazo según el tamaño) y **Figtree** (texto: redonda y muy legible). Las sirvo con `@fontsource-variable`, que las empaqueta con la app, en vez de `next/font/google`, que descarga de Google al hacer el build: así el build no depende de tener conexión con Google.
- **Animaciones** registradas en `@theme` (como en la M5), con una curva propia con rebote (`--ease-muelle`):

| Animación | Dónde |
|---|---|
| `animate-espora` | 14 esporas suben y se desvanecen en el héroe, cada una con su retardo y su deriva |
| `animate-brotar` | Entrada del héroe escalonada (`retardo-100`, `-200`, `-300`), tarjetas del catálogo al filtrar, cambio de veredicto y de seta en el juego |
| `animate-crecer` / `crecer-x` | Barras de lluvia de abajo arriba, una detrás de otra; barra del índice en las tarjetas de zona |
| `animate-acierto` / `animate-fallo` | En el juego, la respuesta correcta «late» y la elegida mal se sacude |
| `animate-balanceo` | La seta del logo se balancea al pasar el ratón |
| `revelar` | Títulos y tarjetas aparecen al entrar en pantalla con `animation-timeline: view()`, sin JavaScript |

Además: el número del índice **cuenta** hasta su nuevo valor, la seta del simulador **crece** con el índice, la barra cambia de ancho y color con transición, las tarjetas se levantan al pasar el ratón y los enlaces del menú se subrayan de izquierda a derecha. Todo respeta `prefers-reduced-motion`.

- Los retardos de las listas van en `style={{ animationDelay }}` y no en clases `retardo-${i * 40}`: Tailwind busca las clases leyendo el código y no ve las que se montan con `${}`, así que no las generaría.

### Índice setero (`calcularIndice`)

Lluvia de 14 días: 0 puntos por debajo de 10 mm y 50 desde 40 mm · lluvia de los últimos 5 días: +20 si pasa de 5 mm · temperatura media de 7 días: 30 puntos entre 10 y 18 °C, bajando hasta 0 en 4 y en 24 °C · cada helada: −10. Se limita a 0–100. Los `null` que a veces manda Open-Meteo se ignoran y, si no queda ningún dato, devuelve `null` («sin datos») en vez de un 0, que significaría «no salgas».

### Tests (U7)

39 tests en 3 archivos. Elegí los casos por el bug que cazarían:

- **`logica.test.ts`**: temporadas que **cruzan el año** (la trompeta va de octubre a enero: con un simple `inicio <= mes <= fin`, diciembre quedaría fuera); los bordes de los meses; búsqueda sin tildes; el índice con lluvia cero, con heladas, con `null` y lluvia negativa, sin datos y en la **frontera exacta de 70 puntos**; `simularClima` (no modifica el clima original, suma la lluvia aunque el último día venga `null`, no resta lluvia con valores negativos); la validación con el 31 de febrero, una fecha de mañana, cantidades 0, 1, 99, 100, 2,5 y `""`, y cuerpos que no son objetos.
- **`api.test.ts`**: llama a los Route Handlers con `Request` reales y comprueba los códigos (200, 201, 400, 404, 415, 422), que tras un 422 **no se guarda nada**, que tras un 201 el avistamiento sale en el GET y la fecha de Madrid a las 00:30 (con el reloj simulado).
- **`componentes.test.tsx`** (RTL + user-event). En el **simulador**: sin tocar nada se ve el índice real; con +40 mm el medidor pasa de 30 a 100 y avisa de que es una simulación; «Volver al tiempo real» lo deshace; y sin datos no se inventa un índice. En el **juego**: una partida con un acierto y un fallo (corrige, bloquea los botones para no responder dos veces, da «1 de 2» y «Otra ronda» pone el marcador a 0). En el **formulario**: lo que hace el usuario y lo que ve. Qué se envía, que un 201 refresca la lista y vacía el formulario, que un 422 marca cada campo (`aria-invalid` y descripción accesible) y **no** refresca, el aviso sin conexión y que el botón se desactiva para que un doble clic no duplique el avistamiento.

Para comprobar que las aserciones comprueban de verdad, rompí a propósito tres cosas y miré que fallaran los tests: la vuelta de año de `enTemporada` (fallan 3), el `disabled` del botón (falla 1) y la fecha de Madrid cambiada por UTC (falla 1).

## Uso de IA

- **Modo**: con un agente de código, **Claude Code** (modelo Claude Opus 5.5). El agente escribió el código, los tests y este README; mi trabajo fue darle las instrucciones, revisar lo que hacía y comprobarlo.
- **Instrucciones que le di** (prompts reales):
  1. El enunciado de la M6 copiado entero, con la rúbrica, y al final: «menos de 34 archivos porque sino da error en la entrega». Por eso el agente fue contando archivos y quitó lo que no era necesario (`next.config`, ESLint, *setup* de Vitest).
  2. Después de verla funcionando: «hazlo mas interactivo, con mejroes animaciones y otra tipografia». De ahí salen el simulador, el juego, las animaciones y la tipografía nueva. Le pedí que siguiera por debajo de 34 archivos, que justificara cada `'use client'` nuevo y que los tests siguieran pasando.
  3. Las normas de las misiones anteriores: entregar en `Web-I/Mision6` con commits por pasos, que el README tenga «Uso de IA» y «Autopsia», y **no usar AforoYa** como tema porque es el proyecto común de grupo. El tema (setas + tiempo real) lo propuso el agente.
- **Dónde se equivocó el agente y cómo se detectó**:
  1. **404 que era un 200.** La primera versión llamaba a `notFound()` dentro de `zonas/[slug]/page.tsx`. En el navegador se veía bien el «Aquí no ha salido nada», pero al comprobar los códigos con `curl`, `/zonas/marte` devolvía **200**. Causa: `loading.tsx` hace que la respuesta empiece a enviarse (con 200) antes de llegar a `notFound()`; lo dice la documentación de Next en «Status codes». Arreglo: la comprobación pasó al layout de la zona. Lo verifiqué deshaciéndolo: con la comprobación en la página vuelve a salir 200.
  2. **Probaba un servidor viejo.** Mientras investigaba el fallo anterior, el agente reiniciaba el servidor con `pkill -f "next start"`, pero el proceso se llama `next-server` y no moría. Hizo varias pruebas seguidas contra el **build antiguo** y sacó conclusiones falsas («el problema no es `loading.tsx`»). Se descubrió por un `EADDRINUSE` en el log al arrancar. Lección para la defensa: antes de fiarte de una prueba, comprueba que estás probando el código que crees.
  3. **Errores dentro del `<label>`.** En el formulario, el mensaje de error estaba dentro de la etiqueta, así que el lector de pantalla leía el campo como «Zona Elige una zona de la lista». Lo cazó el test de RTL, que busca el campo por su etiqueta (`getByLabelText("Zona")`) y no lo encontraba. Arreglo: etiqueta con `htmlFor` y el error fuera, enlazado con `aria-describedby`.
  4. **El mismo error de etiquetas, otra vez.** En el simulador puso el `<output>` (el «+40 mm») dentro del `<label>`. Un `<label>` sin `for` etiqueta a su **primer** elemento etiquetable, y `<output>` lo es, así que el deslizador se quedaba **sin nombre** para un lector de pantalla. Lo cazó otra vez un test: `getByRole("slider", { name: /Lluvia/ })` no encontraba nada. Arreglo: `htmlFor` e `id`.
  5. **Clases que Tailwind no ve.** Para escalonar las animaciones escribió clases como `retardo-${i * 40}`. Tailwind no genera clases que se montan en tiempo de ejecución, así que en el navegador no habría habido retardo. Lo detectó al repasar el código antes del build y lo cambió por `style={{ animationDelay }}`.
  6. Un comentario de un test tenía mal una cuenta (decía media de 12,2 °C y era 11,6). El test pasaba igual; lo vi al repasar los números a mano.
- **Cómo verifiqué lo generado**: `npm run build` sin errores de TypeScript; los 32 tests; `curl` con todos los códigos de estado de páginas y API; y Playwright en 1280 y 375 px: buscar «amanita» y filtrar mortales, enviar el formulario vacío (sale el error de zona), enviarlo bien (aparece en la lista sin recargar) y la zona con el tiempo caído (sale `error.tsx`). Desde el entorno del agente no había acceso a `api.open-meteo.com`, así que el caso con datos lo probó con un servidor falso local que imitaba la respuesta de Open-Meteo. Con los datos reales lo probamos después en mi ordenador: Pinares de Soria daba índice **0** («Mejor otro finde», 0 mm en 14 días y 6 heladas), y lo comparamos con la respuesta de Open-Meteo en bruto para ver que no era un fallo: no había llovido nada desde el 30 de noviembre. De ahí viene la idea del simulador. En la versión interactiva, Playwright comprobó además que mover el deslizador de lluvia en Toledo sube el índice de 21 a 91, que el juego corrige la respuesta, que el filtro «Mortales» deja la cicuta y el cortinario, que la fuente cargada es Bricolage Grotesque y que no hay errores en la consola.
- **Qué revisé o escribí yo**: Revisión de código y corrección de codigo.

## Autopsia

### 1. Los Server Components leen `lib/` directamente en vez de hacer fetch a mi propio API

**Elegí** que las páginas llamen a `getSeta()` o `listarAvistamientos()` directamente, y que el API (`/api/...`) lo usen solo los componentes cliente.
**Descarté** que las páginas hicieran `fetch("http://.../api/setas")` a su propio Route Handler.
**Por qué es discutible**: el enunciado pide un API «consumido desde la propia app» y podría parecer que lo aprovecho menos. Pero hacer fetch al propio servidor desde el servidor es una petición HTTP de más, necesita una URL absoluta (que cambia entre local y Vercel) y en el build no hay servidor al que llamar. Es lo que recomienda la documentación de Next. El API existe para lo que solo puede hacer el navegador: buscar mientras escribes y enviar un avistamiento.

### 2. Avistamientos en memoria (`globalThis`) en vez de una base de datos

**Elegí** guardar los avistamientos en un array colgado de `globalThis`, con cuatro de ejemplo.
**Descarté** una base de datos real (SQLite, Vercel KV…) y también una variable normal del módulo.
**Por qué es discutible**: al reiniciar el servidor se pierden, y en Vercel cada función tiene su propia memoria, así que un avistamiento puede no verse en otra petición. A cambio no hay credenciales ni servicios externos y el proyecto cabe en el límite de archivos. Lo de `globalThis` y no una variable normal es porque Next puede cargar el código de los Route Handlers y el de las páginas por separado: con una variable de módulo, lo que guarda el POST podría no verlo la página. Como todo el acceso pasa por `lib/avistamientos.ts`, cambiar a una base de datos solo tocaría ese archivo.

## Despliegue en Vercel (bonus)

1. En vercel.com → *Add New Project* → importar el repositorio `Web-I`.
2. **Root Directory**: `Mision6`. Framework: Next.js (lo detecta solo). Sin variables de entorno.
3. *Deploy*. Está desplegado en https://web-i-psi.vercel.app/ (con datos reales de Open-Meteo, la portada daba el 14-dic Guadarrama 0, Soria 0, Toledo 23 y Baztán 58).
4. Ojo: en Vercel los avistamientos nuevos viven en la memoria de cada función serverless, así que pueden desaparecer o no verse en todas las peticiones (ver Autopsia 2).
