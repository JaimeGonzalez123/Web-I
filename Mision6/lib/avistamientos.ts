// «Base de datos» de avistamientos en memoria.
// Se guarda en globalThis porque Next empaqueta por separado los Route Handlers y las
// páginas: con una variable de módulo normal, el POST de la API y la página de la seta
// tendrían cada uno su propio array y lo que se envía no aparecería en la página.
// En Vercel cada función serverless tiene su memoria: los datos se pierden al reiniciarse.
import type { NuevoAvistamiento } from "./logica";

export type Avistamiento = NuevoAvistamiento & { id: number; creado: string };

const SEMILLA: Avistamiento[] = [
  { id: 1, seta: "boletus-edulis", zona: "pinares-de-soria", fecha: "2026-10-18", cantidad: 7, nota: "Bajo pino silvestre, al lado de los helechos.", creado: "2026-10-18T12:00:00Z" },
  { id: 2, seta: "niscalo", zona: "sierra-de-guadarrama", fecha: "2026-11-08", cantidad: 23, nota: "Pinar joven tras tres días de lluvia.", creado: "2026-11-08T12:00:00Z" },
  { id: 3, seta: "cicuta-verde", zona: "montes-de-toledo", fecha: "2026-11-02", cantidad: 2, nota: "Junto a una encina. Avisados los del grupo.", creado: "2026-11-02T12:00:00Z" },
  { id: 4, seta: "trompeta-de-los-muertos", zona: "valle-del-baztan", fecha: "2026-12-06", cantidad: 40, nota: "", creado: "2026-12-06T12:00:00Z" },
];

const almacen = globalThis as typeof globalThis & { __avistamientos?: Avistamiento[] };

function lista(): Avistamiento[] {
  almacen.__avistamientos ??= SEMILLA.map((a) => ({ ...a }));
  return almacen.__avistamientos;
}

/** Más recientes primero. Si se pasa una seta, solo los suyos. */
export function listarAvistamientos(seta?: string): Avistamiento[] {
  return lista()
    .filter((a) => !seta || a.seta === seta)
    .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);
}

export function crearAvistamiento(datos: NuevoAvistamiento): Avistamiento {
  const todos = lista();
  const nuevo: Avistamiento = {
    ...datos,
    id: Math.max(0, ...todos.map((a) => a.id)) + 1,
    creado: new Date().toISOString(),
  };
  todos.push(nuevo);
  return nuevo;
}

/** Solo para los tests: vuelve a la semilla. */
export function reiniciarAvistamientos(): void {
  almacen.__avistamientos = undefined;
}
