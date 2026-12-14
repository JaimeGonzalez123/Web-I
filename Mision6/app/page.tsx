// Portada (Server Component). Pide el tiempo de las cuatro zonas EN PARALELO y en el servidor.
// Con Promise.allSettled, si Open-Meteo falla para una zona, las demás se siguen mostrando.
import Link from "next/link";
import { getSetas, getZonas } from "@/lib/datos";
import { getClima } from "@/lib/clima";
import { calcularIndice, enTemporada, hoyEnMadrid } from "@/lib/logica";
import EtiquetaTipo from "@/components/EtiquetaTipo";
import JuegoCesta, { type SetaJuego } from "@/components/JuegoCesta";

// Orden pensado a propósito: parejas que se confunden en el monte, una detrás de otra.
const RONDAS = ["oronja", "matamoscas", "niscalo", "cicuta-verde", "boletus-edulis", "boleto-de-satanas", "cortinario-de-montana"];

// Esporas del héroe: posición, retardo y deriva fijos (si fueran aleatorios, el HTML
// del servidor y el del cliente no coincidirían).
const ESPORAS = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  delay: `${(i * 0.7) % 9}s`,
  deriva: `${((i % 5) - 2) * 1.5}rem`,
  size: 5 + (i % 4) * 3,
}));

const NOMBRES_MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

export default async function Inicio() {
  const [zonas, setas] = await Promise.all([getZonas(), getSetas()]);
  const climas = await Promise.allSettled(zonas.map((z) => getClima(z.lat, z.lon)));
  const mes = Number(hoyEnMadrid().slice(5, 7));
  const deTemporada = setas.filter((s) => enTemporada(s.temporada, mes));
  const rondas: SetaJuego[] = RONDAS.map((slug) => setas.find((s) => s.slug === slug)!).map(
    ({ slug, nombre, cientifico, tipo, claves, confusion }) => ({ slug, nombre, cientifico, tipo, claves, confusion }),
  );

  return (
    <>
      <section className="relative isolate -mx-5 overflow-hidden rounded-b-[2.5rem] px-5 pt-6 pb-14">
        {/* Esporas: decoración pura en CSS, sin JavaScript */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-72">
          {ESPORAS.map((e, i) => (
            <span
              key={i}
              className="absolute bottom-0 rounded-full bg-sombrero/70 opacity-0 motion-safe:animate-espora"
              style={{ left: e.left, width: e.size, height: e.size, animationDelay: e.delay, ["--deriva" as string]: e.deriva }}
            />
          ))}
        </div>
        <p className="text-sm font-semibold tracking-widest text-sombrero uppercase motion-safe:animate-brotar">Índice setero · lluvia real de 14 días</p>
        <h1 className="mt-2 max-w-3xl font-display text-5xl leading-[0.95] font-extrabold text-bosque motion-safe:animate-brotar retardo-100 sm:text-7xl">
          ¿Salen setas <span className="text-sombrero">este finde?</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-tierra-suave motion-safe:animate-brotar retardo-200">
          Las setas salen cuando ha llovido y no hace ni frío ni calor. Micelio mira el tiempo de las últimas dos semanas
          en cada zona y te dice si merece la pena coger la cesta.
        </p>
        <div className="mt-7 flex flex-wrap gap-3 motion-safe:animate-brotar retardo-300">
          <a href="#zonas" className="rounded-full bg-bosque px-6 py-3 font-semibold text-papel transition hover:-translate-y-0.5 hover:shadow-ficha-alta active:scale-95">Ver las zonas</a>
          <a href="#juego" className="rounded-full border-2 border-bosque px-6 py-3 font-semibold text-bosque transition hover:-translate-y-0.5 hover:bg-bosque hover:text-papel active:scale-95">¿Sabrías distinguirlas? 🍄</a>
        </div>
      </section>

      <section id="zonas" className="mt-12 scroll-mt-20" aria-labelledby="titulo-zonas">
        <h2 id="titulo-zonas" className="revelar font-display text-2xl font-bold text-bosque">Zonas</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {zonas.map((zona, i) => {
            const clima = climas[i];
            const indice = clima.status === "fulfilled" ? calcularIndice(clima.value) : null;
            return (
              <li key={zona.slug} className="revelar">
                <Link
                  href={`/zonas/${zona.slug}`}
                  className="group flex h-full flex-col rounded-ficha bg-white p-5 shadow-ficha transition duration-300 ease-[var(--ease-muelle)] hover:-translate-y-1 hover:-rotate-[0.5deg] hover:shadow-ficha-alta"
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
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-papel-2" aria-hidden>
                    <div className="h-full origin-left rounded-full bg-musgo motion-safe:animate-crecer-x" style={{ width: `${indice?.puntos ?? 0}%` }} />
                  </div>
                  <p className="mt-auto pt-3 text-sm font-semibold text-sombrero">
                    {indice ? indice.veredicto : "Sin datos del tiempo ahora mismo"}{" "}
                    <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="juego" className="mt-14 scroll-mt-20" aria-labelledby="titulo-juego">
        <h2 id="titulo-juego" className="revelar font-display text-2xl font-bold text-bosque">¿A la cesta o no?</h2>
        <p className="mt-1 max-w-xl text-tierra-suave">
          Siete setas, por parejas que se confunden en el monte. Lee las claves y decide qué harías con cada una.
        </p>
        <div className="mt-4 max-w-2xl">
          <JuegoCesta setas={rondas} />
        </div>
      </section>

      <section className="mt-14" aria-labelledby="titulo-temporada">
        <h2 id="titulo-temporada" className="revelar font-display text-2xl font-bold text-bosque">
          De temporada en {NOMBRES_MES[mes - 1]}
        </h2>
        {deTemporada.length === 0 ? (
          <p className="mt-3 text-tierra-suave">Este mes el monte descansa. Vuelve en primavera.</p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-2">
            {deTemporada.map((s) => (
              <li key={s.slug}>
                <Link href={`/setas/${s.slug}`} className="flex items-center gap-2 rounded-full bg-papel-2 px-4 py-2 text-sm transition hover:-translate-y-0.5 hover:bg-musgo/20">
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
