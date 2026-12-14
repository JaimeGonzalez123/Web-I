"use client";
// error.tsx TIENE que ser un componente cliente: es un Error Boundary de React y
// recibe reset(), una función que vuelve a intentar renderizar el segmento.
// Recoge los errores de page.tsx de esta ruta, p. ej. si Open-Meteo no responde.
import Link from "next/link";
import { useEffect } from "react";

export default function ErrorZona({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="mx-auto max-w-md rounded-ficha bg-white p-8 text-center shadow-ficha">
      <p className="text-5xl" aria-hidden>⛈️</p>
      <h1 className="mt-3 font-display text-2xl font-bold text-bosque">No hemos podido mirar el cielo</h1>
      <p className="mt-2 text-tierra-suave">
        El servicio del tiempo no ha respondido. No es culpa tuya: prueba otra vez en un momento.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <button onClick={reset} className="rounded-full bg-bosque px-5 py-2 font-medium text-papel hover:bg-bosque/90">
          Reintentar
        </button>
        <Link href="/" className="rounded-full border border-bosque px-5 py-2 font-medium text-bosque">Volver</Link>
      </div>
    </div>
  );
}
