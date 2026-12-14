// Lógica pura, sin React ni Next: se puede probar con Vitest sin montar nada.
import type { Seta, Tipo } from "./datos";

/* ---------- Temporada ---------- */

/** ¿Está el mes (1-12) dentro de la temporada? La temporada puede cruzar el año: [10, 1] = oct → ene. */
export function enTemporada([inicio, fin]: [number, number], mes: number): boolean {
  if (inicio <= fin) return mes >= inicio && mes <= fin;
  return mes >= inicio || mes <= fin;
}

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export function textoTemporada([inicio, fin]: [number, number]): string {
  return `${MESES[inicio - 1]} – ${MESES[fin - 1]}`;
}

/* ---------- Filtro del catálogo (lo usa el Route Handler) ---------- */

export type Filtro = { q?: string; tipo?: Tipo; mes?: number };

/** Quita tildes y mayúsculas: «Níscalo» y «niscalo» deben encontrarse igual. */
export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

export function filtrarSetas(setas: Seta[], { q, tipo, mes }: Filtro): Seta[] {
  const busqueda = q ? normalizar(q) : "";
  return setas.filter(
    (s) =>
      (!busqueda || normalizar(`${s.nombre} ${s.cientifico}`).includes(busqueda)) &&
      (!tipo || s.tipo === tipo) &&
      (mes === undefined || enTemporada(s.temporada, mes)),
  );
}

/* ---------- Índice setero ---------- */

export type Clima = {
  /** Lluvia diaria en mm de los últimos 14 días (el último es hoy). Open-Meteo puede devolver null. */
  lluvia: (number | null)[];
  /** Temperaturas máximas y mínimas diarias de los últimos 7 días. */
  tmax: (number | null)[];
  tmin: (number | null)[];
};

export type Indice = {
  puntos: number;
  veredicto: "A por la cesta" | "Puede haber suerte" | "Mejor otro finde";
  lluvia14: number;
  tMedia: number;
  heladas: number;
};

const valido = (n: number | null): n is number => typeof n === "number" && Number.isFinite(n);

/**
 * Cuánto apetece salir a buscar setas (0-100) según el tiempo reciente:
 *  - Lluvia acumulada en 14 días: 0 pts por debajo de 10 mm, 50 pts desde 40 mm (lineal entre medias).
 *  - Lluvia reciente: 20 pts si en los últimos 5 días han caído al menos 5 mm.
 *  - Temperatura media de 7 días: 30 pts entre 10 y 18 °C, bajando a 0 en 4 y en 24 °C.
 *  - Cada noche de helada (mínima bajo 0 °C) resta 10 pts.
 * Devuelve null si no hay datos suficientes para opinar.
 */
export function calcularIndice({ lluvia, tmax, tmin }: Clima): Indice | null {
  const lluvias = lluvia.slice(-14).filter(valido).map((mm) => Math.max(0, mm));
  const medias = tmax
    .slice(-7)
    .map((max, i) => [max, tmin.slice(-7)[i] ?? null] as const)
    .filter(([max, min]) => valido(max) && valido(min))
    .map(([max, min]) => ((max as number) + (min as number)) / 2);

  if (lluvias.length === 0 || medias.length === 0) return null;

  const lluvia14 = lluvias.reduce((a, b) => a + b, 0);
  const reciente = lluvia.slice(-5).filter(valido).reduce((a, b) => a + Math.max(0, b), 0);
  const tMedia = medias.reduce((a, b) => a + b, 0) / medias.length;
  const heladas = tmin.slice(-7).filter((t) => valido(t) && t < 0).length;

  const ptsLluvia = Math.min(50, Math.max(0, ((lluvia14 - 10) / 30) * 50));
  const ptsReciente = reciente >= 5 ? 20 : 0;
  let ptsTemp = 0;
  if (tMedia >= 10 && tMedia <= 18) ptsTemp = 30;
  else if (tMedia > 4 && tMedia < 10) ptsTemp = ((tMedia - 4) / 6) * 30;
  else if (tMedia > 18 && tMedia < 24) ptsTemp = ((24 - tMedia) / 6) * 30;

  const puntos = Math.round(Math.min(100, Math.max(0, ptsLluvia + ptsReciente + ptsTemp - heladas * 10)));
  const veredicto = puntos >= 70 ? "A por la cesta" : puntos >= 40 ? "Puede haber suerte" : "Mejor otro finde";

  return { puntos, veredicto, lluvia14: Math.round(lluvia14 * 10) / 10, tMedia: Math.round(tMedia * 10) / 10, heladas };
}

/* ---------- Validación de avistamientos (la usa el POST del Route Handler) ---------- */

export type NuevoAvistamiento = { seta: string; zona: string; fecha: string; cantidad: number; nota: string };

export type Validacion =
  | { ok: true; datos: NuevoAvistamiento }
  | { ok: false; errores: Partial<Record<keyof NuevoAvistamiento | "cuerpo", string>> };

/**
 * Valida el cuerpo de un POST. `hoy` es "YYYY-MM-DD" y se pasa desde fuera para que
 * los tests no dependan del día en que se ejecutan.
 */
export function validarAvistamiento(
  cuerpo: unknown,
  { setas, zonas, hoy }: { setas: string[]; zonas: string[]; hoy: string },
): Validacion {
  if (typeof cuerpo !== "object" || cuerpo === null || Array.isArray(cuerpo)) {
    return { ok: false, errores: { cuerpo: "El cuerpo debe ser un objeto JSON." } };
  }
  const c = cuerpo as Record<string, unknown>;
  const errores: Extract<Validacion, { ok: false }>["errores"] = {};

  if (typeof c.seta !== "string" || !setas.includes(c.seta)) errores.seta = "Elige una seta del catálogo.";
  if (typeof c.zona !== "string" || !zonas.includes(c.zona)) errores.zona = "Elige una zona de la lista.";

  const fecha = typeof c.fecha === "string" ? c.fecha : "";
  const fechaReal = /^\d{4}-\d{2}-\d{2}$/.test(fecha) && new Date(`${fecha}T00:00:00Z`).toISOString().startsWith(fecha);
  if (!fechaReal) errores.fecha = "Fecha no válida (AAAA-MM-DD).";
  else if (fecha > hoy) errores.fecha = "No puedes haber visto setas en el futuro.";

  const cantidad = typeof c.cantidad === "string" && c.cantidad.trim() !== "" ? Number(c.cantidad) : c.cantidad;
  if (typeof cantidad !== "number" || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > 99) {
    errores.cantidad = "Cantidad entera entre 1 y 99.";
  }

  const nota = c.nota === undefined || c.nota === null ? "" : c.nota;
  if (typeof nota !== "string") errores.nota = "La nota debe ser texto.";
  else if (nota.trim().length > 200) errores.nota = "Máximo 200 caracteres.";

  if (Object.keys(errores).length > 0) return { ok: false, errores };
  return {
    ok: true,
    datos: { seta: c.seta as string, zona: c.zona as string, fecha, cantidad: cantidad as number, nota: (nota as string).trim() },
  };
}

/** Fecha "YYYY-MM-DD" en hora de Madrid (en Vercel el servidor va en UTC: a las 00:30 de aquí, allí aún es ayer). */
export function hoyEnMadrid(ahora: Date = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" }).format(ahora);
}

/* ---------- Simulador «¿y si…?» (lo usa <SimuladorIndice> en el cliente) ---------- */

/**
 * Devuelve un clima hipotético: suma `lluviaExtra` mm al último día (como si lloviera hoy)
 * y desplaza todas las temperaturas `deltaTemp` grados. No modifica el clima original.
 */
export function simularClima(clima: Clima, { lluviaExtra = 0, deltaTemp = 0 }: { lluviaExtra?: number; deltaTemp?: number }): Clima {
  const mover = (t: number | null) => (valido(t) ? t + deltaTemp : t);
  const lluvia = [...clima.lluvia];
  if (lluvia.length > 0) lluvia[lluvia.length - 1] = Math.max(0, lluvia.at(-1) ?? 0) + Math.max(0, lluviaExtra);
  return { lluvia, tmax: clima.tmax.map(mover), tmin: clima.tmin.map(mover) };
}
