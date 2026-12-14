// Layout anidado de /zonas/:slug. Comprueba que la zona existe ANTES del límite de
// Suspense que crea loading.tsx: si notFound() se llamara dentro de page.tsx, Next ya
// habría empezado a enviar el esqueleto con un 200 y la página «no encontrada» saldría
// con código 200 en vez de 404. Además, la cabecera de la zona se ve al instante
// mientras page.tsx espera al servicio del tiempo.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getZona } from "@/lib/datos";

export async function generateMetadata({ params }: LayoutProps<"/zonas/[slug]">): Promise<Metadata> {
  const zona = await getZona((await params).slug);
  return { title: zona ? `Setas en ${zona.nombre}` : "Zona no encontrada" };
}

export default async function LayoutZona({ params, children }: LayoutProps<"/zonas/[slug]">) {
  const zona = await getZona((await params).slug);
  if (!zona) notFound();

  return (
    <article>
      <Link href="/#zonas" className="text-sm font-medium text-sombrero hover:underline">← Todas las zonas</Link>
      <h1 className="mt-3 font-display text-4xl font-bold text-bosque">{zona.nombre}</h1>
      <p className="text-tierra-suave">{zona.provincia} · {zona.descripcion}</p>
      <div className="mt-8">{children}</div>
    </article>
  );
}
