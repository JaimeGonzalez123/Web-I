// Server Component (sin 'use client'): solo pinta, no tiene estado ni eventos.
// Aun así se puede usar dentro de un componente cliente, porque no importa nada del servidor.
import type { Tipo } from "@/lib/datos";

const ESTILOS: Record<Tipo, { clase: string; texto: string; icono: string }> = {
  comestible: { clase: "bg-comestible/15 text-comestible", texto: "Comestible", icono: "✓" },
  toxica: { clase: "bg-toxica/20 text-tierra", texto: "Tóxica", icono: "!" },
  mortal: { clase: "bg-mortal text-papel", texto: "Mortal", icono: "☠" },
};

export default function EtiquetaTipo({ tipo }: { tipo: Tipo }) {
  const e = ESTILOS[tipo];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${e.clase}`}>
      <span aria-hidden>{e.icono}</span> {e.texto}
    </span>
  );
}
