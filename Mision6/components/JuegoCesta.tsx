"use client";
// Cliente porque es un juego: guarda en qué pregunta vas, qué has respondido y los aciertos,
// y reacciona a los clics. Las setas llegan por props desde la portada (Server Component),
// solo con los campos que hacen falta.
import Link from "next/link";
import { useState } from "react";
import type { Seta, Tipo } from "@/lib/datos";
import EtiquetaTipo from "./EtiquetaTipo";

export type SetaJuego = Pick<Seta, "slug" | "nombre" | "cientifico" | "tipo" | "claves" | "confusion">;

const OPCIONES: { tipo: Tipo; texto: string; icono: string }[] = [
  { tipo: "comestible", texto: "A la cesta", icono: "🧺" },
  { tipo: "toxica", texto: "Tóxica", icono: "🤢" },
  { tipo: "mortal", texto: "Mortal", icono: "☠️" },
];

/** Comentario final según los aciertos. */
export function comentarioFinal(aciertos: number, total: number): string {
  if (aciertos === total) return "Pleno. Aun así: enséñaselas a un experto.";
  if (aciertos >= total / 2) return "Bien, pero en el monte un solo fallo puede ser el último.";
  return "Mejor sal con alguien que sepa. Y repasa la guía.";
}

export default function JuegoCesta({ setas }: { setas: SetaJuego[] }) {
  const [ronda, setRonda] = useState(0);
  const [respuesta, setRespuesta] = useState<Tipo | null>(null);
  const [aciertos, setAciertos] = useState(0);

  const terminado = ronda >= setas.length;
  const seta = setas[ronda];
  const acertada = respuesta !== null && respuesta === seta?.tipo;

  function responder(tipo: Tipo) {
    if (respuesta) return; // una sola respuesta por seta
    setRespuesta(tipo);
    if (tipo === seta.tipo) setAciertos((a) => a + 1);
  }

  function siguiente() {
    setRespuesta(null);
    setRonda((r) => r + 1);
  }

  function reiniciar() {
    setRonda(0);
    setRespuesta(null);
    setAciertos(0);
  }

  if (terminado) {
    return (
      <div className="rounded-ficha bg-bosque p-8 text-center text-papel shadow-ficha motion-safe:animate-brotar">
        <p className="text-5xl" aria-hidden>{aciertos === setas.length ? "🏆" : "🍄"}</p>
        <p className="mt-3 font-display text-3xl font-extrabold">
          {aciertos} de {setas.length}
        </p>
        <p className="mt-2 text-papel/80">{comentarioFinal(aciertos, setas.length)}</p>
        <button onClick={reiniciar} className="mt-6 rounded-full bg-papel px-6 py-2 font-semibold text-bosque transition hover:scale-105 active:scale-95">
          Otra ronda
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-ficha bg-white p-6 shadow-ficha">
      <div className="flex items-center justify-between text-sm text-tierra-suave">
        <span>Seta {ronda + 1} de {setas.length}</span>
        <span className="font-semibold text-comestible tabular-nums">{aciertos} {aciertos === 1 ? "acierto" : "aciertos"}</span>
      </div>
      {/* Barra de progreso */}
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-papel-2">
        <div className="h-full rounded-full bg-musgo transition-[width] duration-500" style={{ width: `${((ronda + (respuesta ? 1 : 0)) / setas.length) * 100}%` }} />
      </div>

      {/* key: al cambiar de seta, React monta la tarjeta de nuevo y vuelve a animarse */}
      <div key={seta.slug} className="mt-5 motion-safe:animate-brotar">
        <h3 className="font-display text-2xl font-extrabold text-bosque">{seta.nombre}</h3>
        <p className="text-tierra-suave italic">{seta.cientifico}</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
          {seta.claves.map((c) => <li key={c}>{c}</li>)}
        </ul>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2" role="group" aria-label="¿Qué harías con ella?">
        {OPCIONES.map((o) => {
          const elegida = respuesta === o.tipo;
          const correcta = respuesta !== null && o.tipo === seta.tipo;
          return (
            <button
              key={o.tipo}
              onClick={() => responder(o.tipo)}
              disabled={respuesta !== null}
              aria-pressed={elegida}
              className={[
                "flex flex-col items-center gap-1 rounded-xl border-2 px-2 py-3 font-semibold transition duration-200",
                respuesta === null && "border-tierra/15 hover:-translate-y-0.5 hover:border-bosque active:scale-95",
                correcta && "border-comestible bg-comestible/10 motion-safe:animate-acierto",
                elegida && !correcta && "border-mortal bg-mortal/10 motion-safe:animate-fallo",
                respuesta !== null && !correcta && !elegida && "border-transparent opacity-40",
              ].filter(Boolean).join(" ")}
            >
              <span className="text-2xl" aria-hidden>{o.icono}</span>
              <span className="text-sm">{o.texto}</span>
            </button>
          );
        })}
      </div>

      {respuesta && (
        <div role="status" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-papel-2 p-4 motion-safe:animate-brotar">
          <p className="text-sm">
            <strong className={acertada ? "text-comestible" : "text-mortal"}>{acertada ? "¡Bien visto!" : "¡Cuidado!"}</strong>{" "}
            Es <EtiquetaTipo tipo={seta.tipo} />
            {seta.confusion && <span className="mt-1 block text-tierra-suave">Se confunde con: {seta.confusion}</span>}
            <Link href={`/setas/${seta.slug}`} className="mt-1 block font-medium text-sombrero hover:underline">Ver ficha →</Link>
          </p>
          <button onClick={siguiente} className="rounded-full bg-bosque px-5 py-2 font-medium text-papel transition hover:bg-bosque/90 active:scale-95">
            {ronda + 1 === setas.length ? "Ver resultado" : "Siguiente"}
          </button>
        </div>
      )}
    </div>
  );
}
