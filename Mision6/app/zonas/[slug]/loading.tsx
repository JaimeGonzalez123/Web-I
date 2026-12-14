// Se muestra al instante mientras page.tsx espera la respuesta de Open-Meteo (Suspense automático).
export default function Cargando() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-live="polite">
      <p className="sr-only">Mirando el cielo de las últimas dos semanas…</p>
      <div className="h-4 w-28 rounded bg-papel-2" />
      <div className="mt-4 h-10 w-72 rounded bg-papel-2" />
      <div className="mt-8 h-64 rounded-ficha bg-papel-2" />
    </div>
  );
}
