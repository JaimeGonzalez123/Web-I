// Layout anidado de /setas y /setas/:slug. Se queda montado al pasar del catálogo a una
// ficha: solo cambia {children}. La leyenda lateral se calcula una vez en el servidor.
import { getSetas, TIPOS, type Tipo } from "@/lib/datos";
import EtiquetaTipo from "@/components/EtiquetaTipo";

export default async function LayoutSetas({ children }: { children: React.ReactNode }) {
  const setas = await getSetas();
  const cuenta = (tipo: Tipo) => setas.filter((s) => s.tipo === tipo).length;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_15rem]">
      <div className="min-w-0">{children}</div>
      <aside className="h-fit rounded-ficha bg-papel-2 p-5 text-sm lg:sticky lg:top-20" aria-label="Leyenda">
        <h2 className="font-display text-lg font-bold text-bosque">Cómo leer la guía</h2>
        <ul className="mt-3 space-y-3">
          {(Object.keys(TIPOS) as Tipo[]).map((tipo) => (
            <li key={tipo}>
              <span className="flex items-center justify-between">
                <EtiquetaTipo tipo={tipo} />
                <span className="text-tierra-suave tabular-nums">{cuenta(tipo)}</span>
              </span>
              <p className="mt-1 text-tierra-suave">{TIPOS[tipo].aviso}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 border-t border-tierra/10 pt-3 font-medium">
          Regla de oro: saca la seta entera, con la base. Muchas mortales solo se distinguen por la volva.
        </p>
      </aside>
    </div>
  );
}
