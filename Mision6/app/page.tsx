// Portada (Server Component). Pide el tiempo de las cuatro zonas EN PARALELO y en el servidor.
// Con Promise.allSettled, si Open-Meteo falla para una zona, las demás se siguen mostrando.
import Link from "next/link";
import { getSetas, getZonas } from "@/lib/datos";
import { getClima } from "@/lib/clima";
import { calcularIndice, enTemporada, hoyEnMadrid } from "@/lib/logica";
import EtiquetaTipo from "@/components/EtiquetaTipo";

const NOMBRES_MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

export default async function Inicio() {
  const [zonas, setas] = await Promise.all([getZonas(), getSetas()]);
  const climas = await Promise.allSettled(zonas.map((z) => getClima(z.lat, z.lon)));
  const mes = Number(hoyEnMadrid().slice(5, 7));
  const deTemporada = setas.filter((s) => enTemporada(s.temporada, mes));

  return (
    <>
      <section className="motion-safe:animate-brotar">
        <p className="text-sm font-semibold tracking-widest text-sombrero uppercase">Índice setero · lluvia real de 14 días</p>
        <h1 className="mt-2 max-w-2xl font-display text-4xl leading-tight font-bold text-bosque sm:text-5xl">
          ¿Salen setas <em className="text-sombrero">este finde?</em>
        </h1>
        <p className="mt-4 max-w-xl text-lg text-tierra-suave">
          Las setas salen cuando ha llovido y no hace ni frío ni calor. Micelio mira el tiempo de las últimas dos semanas
          en cada zona y te dice si merece la pena coger la cesta.
        </p>
      </section>

      <section id="zonas" className="mt-12 scroll-mt-20" aria-labelledby="titulo-zonas">
        <h2 id="titulo-zonas" className="font-display text-2xl font-bold text-bosque">Zonas</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {zonas.map((zona, i) => {
            const clima = climas[i];
            const indice = clima.status === "fulfilled" ? calcularIndice(clima.value) : null;
            return (
              <li key={zona.slug}>
                <Link
                  href={`/zonas/${zona.slug}`}
                  className="group flex h-full flex-col rounded-ficha bg-white p-5 shadow-ficha transition hover:-translate-y-0.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-bold text-bosque group-hover:text-sombrero">{zona.nombre}</h3>
                      <p className="text-sm text-tierra-suave">{zona.provincia}</p>
                    </div>
                    <span className="font-display text-3xl font-bold text-bosque tabular-nums">
                      {indice ? indice.puntos : "–"}
                    </span>
                  </div>
                  <p className="mt-3 text-sm">{zona.descripcion}</p>
                  <p className="mt-auto pt-3 text-sm font-semibold text-sombrero">
                    {indice ? indice.veredicto : "Sin datos del tiempo ahora mismo"} →
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-12" aria-labelledby="titulo-temporada">
        <h2 id="titulo-temporada" className="font-display text-2xl font-bold text-bosque">
          De temporada en {NOMBRES_MES[mes - 1]}
        </h2>
        {deTemporada.length === 0 ? (
          <p className="mt-3 text-tierra-suave">Este mes el monte descansa. Vuelve en primavera.</p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-2">
            {deTemporada.map((s) => (
              <li key={s.slug}>
                <Link href={`/setas/${s.slug}`} className="flex items-center gap-2 rounded-full bg-papel-2 px-4 py-2 text-sm hover:bg-musgo/20">
                  {s.nombre} <EtiquetaTipo tipo={s.tipo} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
