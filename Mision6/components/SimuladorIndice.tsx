"use client";
// Cliente porque responde a los deslizadores (estado) y anima el número con requestAnimationFrame.
// El primer render ya se hace en el servidor con los datos reales: sin tocar nada, el índice
// es el de verdad. Usa la MISMA función pura calcularIndice() que el servidor.
import { useEffect, useRef, useState } from "react";
import { calcularIndice, simularClima, type Clima } from "@/lib/logica";

const COLOR = {
  "A por la cesta": "bg-comestible",
  "Puede haber suerte": "bg-toxica",
  "Mejor otro finde": "bg-tierra-suave",
} as const;

/** Cuenta desde el valor anterior hasta el nuevo en ~600 ms. */
function useContador(objetivo: number) {
  const [valor, setValor] = useState(objetivo);
  const desde = useRef(objetivo);
  useEffect(() => {
    const inicio = performance.now();
    const origen = desde.current;
    let frame = 0;
    const paso = (ahora: number) => {
      const t = Math.min(1, (ahora - inicio) / 600);
      const suave = 1 - (1 - t) ** 3;
      const actual = Math.round(origen + (objetivo - origen) * suave);
      setValor(actual);
      desde.current = actual;
      if (t < 1) frame = requestAnimationFrame(paso);
    };
    frame = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(frame);
  }, [objetivo]);
  return valor;
}

export default function SimuladorIndice({ clima }: { clima: Clima }) {
  const [lluviaExtra, setLluviaExtra] = useState(0);
  const [deltaTemp, setDeltaTemp] = useState(0);
  const tocado = lluviaExtra !== 0 || deltaTemp !== 0;

  const indice = calcularIndice(simularClima(clima, { lluviaExtra, deltaTemp }));
  const puntos = useContador(indice?.puntos ?? 0);

  if (!indice) return <p className="mt-2">Open-Meteo no tiene datos suficientes para esta zona ahora mismo.</p>;

  return (
    <div>
      <div className="mt-2 flex items-end justify-between gap-4">
        <p className="flex items-baseline gap-3">
          <span className="font-display text-7xl font-extrabold text-bosque tabular-nums" aria-hidden>{puntos}</span>
          <span key={indice.veredicto} className="text-xl font-semibold motion-safe:animate-brotar">{indice.veredicto}</span>
          <span className="sr-only" aria-live="polite">Índice {indice.puntos} de 100: {indice.veredicto}</span>
        </p>
        {/* La seta crece con el índice */}
        <svg viewBox="0 0 64 64" className="size-20 shrink-0 origin-bottom transition-transform duration-700 ease-[var(--ease-muelle)]" style={{ transform: `scale(${0.35 + (indice.puntos / 100) * 0.65})` }} aria-hidden>
          <path d="M26 34h12l2 24a3 3 0 0 1-3 3H27a3 3 0 0 1-3-3z" fill="oklch(0.93 0.025 80)" stroke="oklch(0.3 0.04 55)" strokeWidth="2" />
          <path d="M6 34C6 18 18 8 32 8s26 10 26 26z" fill="oklch(0.58 0.13 50)" stroke="oklch(0.3 0.04 55)" strokeWidth="2" />
          <circle cx="22" cy="22" r="3" fill="oklch(0.97 0.015 85)" />
          <circle cx="38" cy="17" r="2.5" fill="oklch(0.97 0.015 85)" />
          <circle cx="45" cy="27" r="2" fill="oklch(0.97 0.015 85)" />
        </svg>
      </div>

      <div className="mt-4 h-3 overflow-hidden rounded-full bg-papel-2" role="meter" aria-valuenow={indice.puntos} aria-valuemin={0} aria-valuemax={100} aria-label="Índice setero">
        <div className={`h-full rounded-full transition-[width,background-color] duration-700 ease-[var(--ease-muelle)] ${COLOR[indice.veredicto]}`} style={{ width: `${indice.puntos}%` }} />
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-4 text-center">
        <div><dt className="text-xs text-tierra-suave">Lluvia 14 días</dt><dd className="text-lg font-semibold tabular-nums">{indice.lluvia14} mm</dd></div>
        <div><dt className="text-xs text-tierra-suave">Temp. media 7 días</dt><dd className="text-lg font-semibold tabular-nums">{indice.tMedia} °C</dd></div>
        <div><dt className="text-xs text-tierra-suave">Noches de helada</dt><dd className="text-lg font-semibold tabular-nums">{indice.heladas}</dd></div>
      </dl>

      <fieldset className="mt-6 rounded-ficha border border-dashed border-tierra/25 p-4">
        <legend className="px-2 font-display font-bold text-bosque">¿Y si…? Juega con el tiempo</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {/* label con htmlFor y el <output> fuera de él: un <label> sin «for» etiqueta a su PRIMER
              elemento etiquetable, y <output> lo es; el deslizador se quedaba sin nombre. */}
          <div className="flex flex-col gap-1 text-sm font-medium">
            <span className="flex justify-between">
              <label htmlFor="sim-lluvia">Lluvia extra hoy</label>
              <output htmlFor="sim-lluvia" className="tabular-nums">+{lluviaExtra} mm</output>
            </span>
            <input id="sim-lluvia" type="range" min={0} max={60} step={5} value={lluviaExtra} onChange={(e) => setLluviaExtra(Number(e.target.value))} />
          </div>
          <div className="flex flex-col gap-1 text-sm font-medium">
            <span className="flex justify-between">
              <label htmlFor="sim-temp">Temperatura</label>
              <output htmlFor="sim-temp" className="tabular-nums">{deltaTemp > 0 ? "+" : ""}{deltaTemp} °C</output>
            </span>
            <input id="sim-temp" type="range" min={-8} max={8} step={1} value={deltaTemp} onChange={(e) => setDeltaTemp(Number(e.target.value))} />
          </div>
        </div>
        <p className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-tierra-suave">
          {tocado ? "Simulación: no es el tiempo real." : "Ahora mismo ves el índice real."}
          {tocado && (
            <button type="button" onClick={() => { setLluviaExtra(0); setDeltaTemp(0); }} className="rounded-full border border-bosque px-3 py-1 font-medium text-bosque hover:bg-bosque hover:text-papel transition-colors">
              Volver al tiempo real
            </button>
          )}
        </p>
      </fieldset>
    </div>
  );
}
