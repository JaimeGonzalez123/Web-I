// /zonas/:slug — Server Component asíncrono.
//  1. Que la zona exista ya lo ha comprobado ./layout.tsx (notFound → 404).
//  2. Fetch del tiempo EN EL SERVIDOR (lib/clima.ts). Si falla, el error sube a ./error.tsx.
//  3. Mientras llega la respuesta, Next muestra ./loading.tsx (streaming).
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSetas, getZona } from "@/lib/datos";
import { getClima } from "@/lib/clima";
import { calcularIndice, enTemporada, hoyEnMadrid } from "@/lib/logica";
import EtiquetaTipo from "@/components/EtiquetaTipo";

const COLOR_VEREDICTO = {
  "A por la cesta": "bg-comestible",
  "Puede haber suerte": "bg-toxica",
  "Mejor otro finde": "bg-tierra-suave",
} as const;

export default async function PaginaZona({ params }: PageProps<"/zonas/[slug]">) {
  const { slug } = await params;
  const zona = await getZona(slug);
  if (!zona) notFound(); // no debería pasar (lo filtra el layout), pero así TypeScript sabe que existe

  const [clima, setas] = await Promise.all([getClima(zona.lat, zona.lon), getSetas()]);
  const indice = calcularIndice(clima);
  const mes = Number(hoyEnMadrid().slice(5, 7));
  const setasZona = setas.filter((s) => zona.setas.includes(s.slug));
  const maxLluvia = Math.max(10, ...clima.lluvia.map((mm) => mm ?? 0));

  return (
    <div className="motion-safe:animate-brotar">
      <section className="rounded-ficha bg-white p-6 shadow-ficha" aria-labelledby="titulo-indice">
        <h2 id="titulo-indice" className="text-sm font-semibold tracking-widest text-tierra-suave uppercase">Índice setero</h2>
        {indice ? (
          <>
            <p className="mt-2 flex items-baseline gap-3">
              <span className="font-display text-6xl font-bold text-bosque tabular-nums">{indice.puntos}</span>
              <span className="text-xl font-semibold">{indice.veredicto}</span>
            </p>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-papel-2" role="meter" aria-valuenow={indice.puntos} aria-valuemin={0} aria-valuemax={100} aria-label="Índice setero">
              <div className={`medidor h-full rounded-full ${COLOR_VEREDICTO[indice.veredicto]}`} style={{ width: `${indice.puntos}%` }} />
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-4 text-center">
              <div><dt className="text-xs text-tierra-suave">Lluvia 14 días</dt><dd className="text-lg font-semibold">{indice.lluvia14} mm</dd></div>
              <div><dt className="text-xs text-tierra-suave">Temp. media 7 días</dt><dd className="text-lg font-semibold">{indice.tMedia} °C</dd></div>
              <div><dt className="text-xs text-tierra-suave">Noches de helada</dt><dd className="text-lg font-semibold">{indice.heladas}</dd></div>
            </dl>
          </>
        ) : (
          <p className="mt-2">Open-Meteo no tiene datos suficientes para esta zona ahora mismo.</p>
        )}

        <h3 className="mt-6 text-sm font-semibold text-tierra-suave">Lluvia diaria (mm)</h3>
        <ol className="mt-2 flex h-28 items-end gap-1" aria-label="Lluvia de los últimos 14 días">
          {clima.dias.map((dia, i) => {
            const mm = clima.lluvia[i] ?? 0;
            return (
              <li key={dia} className="flex flex-1 flex-col items-center gap-1" title={`${dia}: ${mm} mm`}>
                <span className="w-full rounded-t bg-musgo/70" style={{ height: `${(mm / maxLluvia) * 88}px` }} />
                <span className="text-[10px] text-tierra-suave tabular-nums">{dia.slice(8)}</span>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="mt-10" aria-labelledby="titulo-setas">
        <h2 id="titulo-setas" className="font-display text-2xl font-bold text-bosque">Qué puedes encontrar (y qué no tocar)</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {setasZona.map((s) => (
            <li key={s.slug}>
              <Link href={`/setas/${s.slug}`} className="flex items-center justify-between gap-3 rounded-ficha bg-white p-4 shadow-ficha hover:-translate-y-0.5 transition">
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
