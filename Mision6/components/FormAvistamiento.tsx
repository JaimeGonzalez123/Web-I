"use client";
// Cliente porque tiene estado (enviando, errores) y responde a un evento (submit).
// Envía a POST /api/avistamientos y, si sale bien, router.refresh() vuelve a pedir
// al servidor la página de la seta: la lista (Server Component) aparece actualizada
// sin recargar y sin duplicar los datos en el cliente.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { hoyEnMadrid } from "@/lib/logica";

type Errores = Partial<Record<"zona" | "fecha" | "cantidad" | "nota" | "cuerpo", string>>;

export default function FormAvistamiento({ seta, zonas }: { seta: string; zonas: { slug: string; nombre: string }[] }) {
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);
  const [errores, setErrores] = useState<Errores>({});
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  async function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = evento.currentTarget;
    const datos = Object.fromEntries(new FormData(form));

    setEnviando(true);
    setMensaje(null);
    try {
      const res = await fetch("/api/avistamientos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...datos, seta }),
      });
      const json = await res.json();

      if (res.status === 201) {
        setErrores({});
        form.reset();
        setMensaje({ tipo: "ok", texto: "¡Apuntado! Gracias por avisar." });
        router.refresh();
      } else if (res.status === 422) {
        setErrores(json.errores ?? {});
        setMensaje({ tipo: "error", texto: "Revisa los campos marcados." });
      } else {
        setMensaje({ tipo: "error", texto: json.error ?? "No se ha podido guardar." });
      }
    } catch {
      setMensaje({ tipo: "error", texto: "Sin conexión con el servidor. Inténtalo de nuevo." });
    } finally {
      setEnviando(false);
    }
  }

  const campo = "rounded-lg border border-tierra/20 bg-papel px-3 py-2 font-normal aria-invalid:border-mortal";
  // El error va FUERA del <label>: si estuviera dentro, pasaría a formar parte del nombre
  // del campo («Zona Elige una zona…») en vez de su descripción. Lo cazó el test de RTL.
  const accesible = (nombre: keyof Errores) => ({
    "aria-invalid": !!errores[nombre],
    "aria-describedby": errores[nombre] ? `error-${nombre}` : undefined,
  });
  const error = (nombre: keyof Errores) =>
    errores[nombre] && <span id={`error-${nombre}`} className="text-xs font-normal text-mortal">{errores[nombre]}</span>;

  return (
    <form onSubmit={enviar} noValidate className="mt-6 grid gap-4 rounded-ficha bg-papel-2 p-5 sm:grid-cols-2" aria-labelledby="titulo-form">
      <h3 id="titulo-form" className="font-display text-xl font-bold text-bosque sm:col-span-2">¿La has visto? Apúntala</h3>

      <div className="flex flex-col gap-1 text-sm font-medium">
        <label htmlFor="campo-zona">Zona</label>
        <select id="campo-zona" name="zona" defaultValue="" className={campo} {...accesible("zona")}>
          <option value="" disabled>Elige una zona</option>
          {zonas.map((z) => <option key={z.slug} value={z.slug}>{z.nombre}</option>)}
        </select>
        {error("zona")}
      </div>

      <div className="flex flex-col gap-1 text-sm font-medium">
        <label htmlFor="campo-fecha">Fecha</label>
        <input type="date" id="campo-fecha" name="fecha" defaultValue={hoyEnMadrid()} max={hoyEnMadrid()} className={campo} {...accesible("fecha")} />
        {error("fecha")}
      </div>

      <div className="flex flex-col gap-1 text-sm font-medium">
        <label htmlFor="campo-cantidad">Cuántas</label>
        <input type="number" id="campo-cantidad" name="cantidad" min={1} max={99} defaultValue={1} className={campo} {...accesible("cantidad")} />
        {error("cantidad")}
      </div>

      <div className="flex flex-col gap-1 text-sm font-medium">
        <label htmlFor="campo-nota">Nota (opcional)</label>
        <input type="text" id="campo-nota" name="nota" maxLength={200} placeholder="Bajo los pinos, junto al arroyo…" className={campo} {...accesible("nota")} />
        {error("nota")}
      </div>

      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" disabled={enviando} className="rounded-full bg-bosque px-6 py-2 font-medium text-papel hover:bg-bosque/90 disabled:opacity-60">
          {enviando ? "Enviando…" : "Apuntar avistamiento"}
        </button>
        {mensaje && (
          <p role={mensaje.tipo === "error" ? "alert" : "status"} className={mensaje.tipo === "ok" ? "text-comestible" : "text-mortal"}>
            {mensaje.texto}
          </p>
        )}
      </div>
    </form>
  );
}
