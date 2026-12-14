// /zonas/:slug — Server Component asíncrono.
//  1. Que la zona exista ya lo ha comprobado ./layout.tsx (notFound → 404).
//  2. Fetch del tiempo EN EL SERVIDOR (lib/clima.ts). Si falla, el error sube a ./error.tsx.
//  3. Mientras llega la respuesta, Next muestra ./loading.tsx (streaming).
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSetas, getZona } from "@/lib/datos";
import { getClima } from "@/lib/clima";
import { enTemporada, hoyEnMadrid } from "@/lib/logica";
import EtiquetaTipo from "@/components/EtiquetaTipo";
import SimuladorIndice from "@/components/SimuladorIndice";

export default async function PaginaZona({ params }: PageProps<"/zonas/[slug]">) {
  const { slug } = await params;
  const zona = await getZona(slug);
  if (!zona) notFound(); // no debería pasar (lo filtra el layout), pero así TypeScript sabe que existe

  const [clima, setas] = await Promise.all([getClima(zona.lat, zona.lon), getSetas()]);
  const mes = Number(hoyEnMadrid().slice(5, 7));
  const setasZona = setas.filter((s) => zona.setas.includes(s.slug));
  const maxLluvia = Math.max(10, ...clima.lluvia.map((mm) => mm ?? 0));

  return (
    <div className="motion-safe:animate-brotar">
      <section className="rounded-ficha bg-white p-6 shadow-ficha" aria-labelledby="titulo-indice">
        <h2 id="titulo-indice" className="text-sm font-semibold tracking-widest text-tierra-suave uppercase">Índice setero</h2>
        {/* Único trozo interactivo de la página: recibe solo los tres arrays que necesita. */}
        <SimuladorIndice clima={{ lluvia: clima.lluvia, tmax: clima.tmax, tmin: clima.tmin }} />

        <h3 className="mt-6 text-sm font-semibold text-tierra-suave">Lluvia diaria (mm)</h3>
        <ol className="mt-2 flex h-28 items-end gap-1" aria-label="Lluvia de los últimos 14 días">
          {clima.dias.map((dia, i) => {
            const mm = clima.lluvia[i] ?? 0;
            return (
              <li key={dia} className="flex flex-1 flex-col items-center gap-1" title={`${dia}: ${mm} mm`}>
                <span
                  className="w-full origin-bottom rounded-t bg-musgo/70 transition-colors hover:bg-bosque motion-safe:animate-crecer"
                  // Retardo con style y no con una clase: Tailwind no ve clases montadas con ${}.
                  style={{ height: `${Math.max(2, (mm / maxLluvia) * 88)}px`, animationDelay: `${i * 40}ms` }}
                />
                <span className="text-[10px] text-tierra-suave tabular-nums">{dia.slice(8)}</span>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="mt-10" aria-labelledby="titulo-setas">
        <h2 id="titulo-setas" className="revelar font-display text-2xl font-bold text-bosque">Qué puedes encontrar (y qué no tocar)</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {setasZona.map((s, i) => (
            <li key={s.slug} className="motion-safe:animate-brotar" style={{ animationDelay: `${200 + i * 80}ms` }}>
              <Link href={`/setas/${s.slug}`} className="flex items-center justify-between gap-3 rounded-ficha bg-white p-4 shadow-ficha transition duration-300 ease-[var(--ease-muelle)] hover:-translate-y-1 hover:shadow-ficha-alta">
                <span>
                  <span className="block font-semibold">{s.nombre}</span>
                  <span className="text-sm text-tierra-suave italic">{s.cientifico}</span>
                </span>
                <span className="flex flex-col items-end gap-1">
                  <EtiquetaTipo tipo={s.tipo} />
                  {enTemporada(s.temporada, mes) && <span className="text-xs font-medium text-comestible">En temporada</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
