// Layout raíz (Server Component): cabecera, pie y el <main> que comparten todas las páginas.
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Micelio · ¿Salen setas este finde?", template: "%s · Micelio" },
  description: "Guía de setas de la península y un índice setero calculado con la lluvia real de los últimos 14 días.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <header className="border-b border-tierra/10 bg-papel/90 backdrop-blur sticky top-0 z-20">
          <nav className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3">
            <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold text-bosque">
              <span aria-hidden className="text-2xl">🍄</span> Micelio
            </Link>
            <ul className="flex gap-5 text-sm font-medium">
              <li><Link href="/#zonas" className="hover:text-sombrero">Zonas</Link></li>
              <li><Link href="/setas" className="hover:text-sombrero">Guía de setas</Link></li>
            </ul>
          </nav>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10">{children}</main>

        <footer className="border-t border-tierra/10 bg-papel-2">
          <div className="mx-auto max-w-5xl px-5 py-6 text-sm text-tierra-suave">
            <p>
              <strong className="text-mortal">Ante la duda, no la cojas.</strong> Micelio es una práctica de clase: ninguna
              web sustituye a una sociedad micológica. Lleva tus setas a que las vea un experto.
            </p>
            <p className="mt-2">Datos del tiempo: Open-Meteo · M6 Boss Final · Programación Web I · U-tad 2026-27</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
