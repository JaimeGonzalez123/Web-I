"use client";
// Cliente porque reacciona a lo que escribe el usuario (estado + efectos).
// Consume el Route Handler GET /api/setas: el filtrado lo hace el servidor.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Seta, Tipo } from "@/lib/datos";
import { textoTemporada } from "@/lib/logica";
import EtiquetaTipo from "./EtiquetaTipo";

const FILTROS: { valor: Tipo | ""; texto: string }[] = [
  { valor: "", texto: "Todas" },
  { valor: "comestible", texto: "Comestibles" },
  { valor: "toxica", texto: "Tóxicas" },
  { valor: "mortal", texto: "Mortales" },
];

export default function BuscadorSetas({ inicial }: { inicial: Seta[] }) {
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState<Tipo | "">("");
  const [soloTemporada, setSoloTemporada] = useState(false);
  const [setas, setSetas] = useState(inicial);
  const [estado, setEstado] = useState<"listo" | "cargando" | "error">("listo");
  const [version, setVersion] = useState(0); // sube con cada resultado nuevo: sirve de key para re-animar
  const montado = useRef(false);

  useEffect(() => {
    const sinFiltros = !q.trim() && !tipo && !soloTemporada;
    if (sinFiltros) {
      if (montado.current) setVersion((v) => v + 1); // al hidratar no: la lista ya está pintada
      montado.current = true;
      setSetas(inicial);
      setEstado("listo");
      return;
    }

    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (tipo) params.set("tipo", tipo);
    if (soloTemporada) params.set("mes", String(new Date().getMonth() + 1));

    // AbortController: si el usuario sigue escribiendo, se cancela la petición anterior
    // para que una respuesta lenta y vieja no pise a la nueva.
    montado.current = true;
    const control = new AbortController();
    const espera = setTimeout(async () => {
      setEstado("cargando");
      try {
        const res = await fetch(`/api/setas?${params}`, { signal: control.signal });
        if (!res.ok) throw new Error(String(res.status));
        const json: { setas: Seta[] } = await res.json();
        setSetas(json.setas);
        setEstado("listo");
        setVersion((v) => v + 1);
      } catch {
        if (!control.signal.aborted) setEstado("error");
      }
    }, 250); // pequeña espera (debounce): no lanzar una petición por cada tecla

    return () => {
      clearTimeout(espera);
      control.abort();
    };
  }, [q, tipo, soloTemporada, inicial]);

  return (
    <div className="mt-6">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="flex flex-wrap items-end gap-3 rounded-ficha bg-white p-4 shadow-ficha">
        <label className="flex min-w-48 flex-1 flex-col gap-1 text-sm font-medium">
          Buscar
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="níscalo, amanita…"
            className="rounded-lg border border-tierra/20 bg-papel px-3 py-2 font-normal"
          />
        </label>
        <div className="flex flex-col gap-1 text-sm font-medium">
          <span id="etiqueta-tipo">Tipo</span>
          <div role="group" aria-labelledby="etiqueta-tipo" className="flex flex-wrap gap-1.5">
            {FILTROS.map((f) => (
              <button
                key={f.valor}
                type="button"
                aria-pressed={tipo === f.valor}
                onClick={() => setTipo(f.valor)}
                className="rounded-full border border-tierra/20 px-3 py-2 font-medium transition duration-200 hover:border-bosque active:scale-95 aria-pressed:border-bosque aria-pressed:bg-bosque aria-pressed:text-papel"
              >
                {f.texto}
              </button>
            ))}
          </div>
        </div>
        <label className="flex items-center gap-2 py-2 text-sm font-medium">
          <input type="checkbox" checked={soloTemporada} onChange={(e) => setSoloTemporada(e.target.checked)} className="size-4 accent-bosque" />
          Solo de temporada
        </label>
      </form>

      <p className="mt-4 text-sm text-tierra-suave" aria-live="polite">
        {estado === "cargando" && "Buscando…"}
        {estado === "error" && <span className="text-mortal">No se ha podido buscar. Inténtalo de nuevo.</span>}
        {estado === "listo" && `${setas.length} ${setas.length === 1 ? "seta" : "setas"}`}
      </p>

      {estado !== "error" && setas.length === 0 ? (
        <p className="mt-6 text-center text-tierra-suave">Ninguna seta con esos filtros.</p>
      ) : (
        <ul className={`mt-3 grid gap-3 sm:grid-cols-2 ${estado === "cargando" ? "opacity-60" : ""}`}>
          {setas.map((s, i) => (
            // Con cada resultado nuevo cambia la key: las tarjetas se montan otra vez y entran escalonadas.
            <li key={`${s.slug}-${version}`} className="motion-safe:animate-brotar" style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}>
              <Link href={`/setas/${s.slug}`} className="group block h-full rounded-ficha bg-white p-4 shadow-ficha transition duration-300 ease-[var(--ease-muelle)] hover:-translate-y-1 hover:shadow-ficha-alta">
                <span className="flex items-start justify-between gap-2">
                  <span className="font-display text-lg font-bold text-bosque transition-colors group-hover:text-sombrero">{s.nombre}</span>
                  <EtiquetaTipo tipo={s.tipo} />
                </span>
                <span className="block text-sm text-tierra-suave italic">{s.cientifico}</span>
                <span className="mt-2 block text-xs text-tierra-suave">Temporada: {textoTemporada(s.temporada)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
