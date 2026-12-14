// /setas/:slug — ficha de una seta (Server Component) + formulario de avistamiento (cliente).
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getSeta, getZonas, TIPOS } from "@/lib/datos";
import { listarAvistamientos } from "@/lib/avistamientos";
import { textoTemporada } from "@/lib/logica";
import EtiquetaTipo from "@/components/EtiquetaTipo";
import FormAvistamiento from "@/components/FormAvistamiento";

export async function generateMetadata({ params }: PageProps<"/setas/[slug]">): Promise<Metadata> {
  const seta = await getSeta((await params).slug);
  return seta ? { title: seta.nombre, description: `${seta.cientifico}: ${seta.habitat}` } : { title: "Seta no encontrada" };
}

export default async function PaginaSeta({ params }: PageProps<"/setas/[slug]">) {
  await connection(); // los avistamientos cambian: esta página se renderiza en cada petición, no en el build
  const { slug } = await params;
  const seta = await getSeta(slug);
  if (!seta) notFound();

  const zonas = await getZonas();
  const nombreZona = new Map(zonas.map((z) => [z.slug, z.nombre]));
  const avistamientos = listarAvistamientos(seta.slug);
  const peligrosa = seta.tipo !== "comestible";

  return (
    <article className="motion-safe:animate-brotar">
      <Link href="/setas" className="text-sm font-medium text-sombrero hover:underline">← Toda la guía</Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-4xl font-bold text-bosque">{seta.nombre}</h1>
        <EtiquetaTipo tipo={seta.tipo} />
      </div>
      <p className="mt-1 text-lg text-tierra-suave italic">{seta.cientifico}</p>

      {peligrosa && (
        <p role="note" className={`mt-5 rounded-ficha p-4 font-medium ${seta.tipo === "mortal" ? "bg-mortal text-papel" : "bg-toxica/20"}`}>
          {TIPOS[seta.tipo].aviso}
        </p>
      )}

      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-ficha bg-white p-4 shadow-ficha">
          <dt className="text-xs font-semibold tracking-widest text-tierra-suave uppercase">Temporada</dt>
          <dd className="mt-1 text-lg font-semibold">{textoTemporada(seta.temporada)}</dd>
        </div>
        <div className="rounded-ficha bg-white p-4 shadow-ficha">
          <dt className="text-xs font-semibold tracking-widest text-tierra-suave uppercase">Dónde sale</dt>
          <dd className="mt-1">{seta.habitat}</dd>
        </div>
      </dl>

      <h2 className="mt-8 font-display text-2xl font-bold text-bosque">Cómo reconocerla</h2>
      <ul className="mt-3 list-disc space-y-1 pl-5">
        {seta.claves.map((c) => <li key={c}>{c}</li>)}
      </ul>
      {seta.confusion && (
        <p className="mt-4 border-l-4 border-sombrero pl-4"><strong>Se confunde con:</strong> {seta.confusion}</p>
      )}

      <section className="mt-10" aria-labelledby="titulo-avistamientos">
        <h2 id="titulo-avistamientos" className="font-display text-2xl font-bold text-bosque">
          Avistamientos <span className="text-tierra-suave tabular-nums">({avistamientos.length})</span>
        </h2>
        {avistamientos.length === 0 ? (
          <p className="mt-2 text-tierra-suave">Nadie la ha apuntado todavía. ¿La has visto tú?</p>
        ) : (
          <ul className="mt-3 divide-y divide-tierra/10 rounded-ficha bg-white shadow-ficha">
            {avistamientos.map((a) => (
              <li key={a.id} className="flex flex-wrap justify-between gap-2 p-4">
                <span>
                  <strong>{a.cantidad}</strong> en {nombreZona.get(a.zona) ?? a.zona}
                  {a.nota && <span className="block text-sm text-tierra-suave">{a.nota}</span>}
                </span>
                <time dateTime={a.fecha} className="text-sm text-tierra-suave tabular-nums">{a.fecha.split("-").reverse().join("/")}</time>
              </li>
            ))}
          </ul>
        )}
        {/* Solo pasamos al cliente lo que necesita (slug y nombres de zona), no todo el objeto zona. */}
        <FormAvistamiento seta={seta.slug} zonas={zonas.map((z) => ({ slug: z.slug, nombre: z.nombre }))} />
      </section>
    </article>
  );
}
