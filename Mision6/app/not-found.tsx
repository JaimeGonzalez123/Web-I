// 404 global: la muestran notFound() de cualquier página y las URL que no existen.
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="text-6xl" aria-hidden>🧺</p>
      <h1 className="mt-4 font-display text-3xl font-bold text-bosque">Aquí no ha salido nada</h1>
      <p className="mt-3 text-tierra-suave">
        Esta página no existe, o la seta o la zona que buscas no está en Micelio. Como en el monte: a veces se vuelve
        con la cesta vacía.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="rounded-full bg-bosque px-5 py-2 font-medium text-papel hover:bg-bosque/90">Ver zonas</Link>
        <Link href="/setas" className="rounded-full border border-bosque px-5 py-2 font-medium text-bosque hover:bg-bosque/5">
          Guía de setas
        </Link>
      </div>
    </div>
  );
}
