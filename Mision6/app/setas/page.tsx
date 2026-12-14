// /setas — el servidor pinta la lista completa (llega ya en el HTML, funciona sin JS)
// y <BuscadorSetas>, el único trozo interactivo, la filtra luego pidiendo /api/setas.
import type { Metadata } from "next";
import { getSetas } from "@/lib/datos";
import BuscadorSetas from "@/components/BuscadorSetas";

export const metadata: Metadata = { title: "Guía de setas" };

export default async function PaginaSetas() {
  const setas = await getSetas();
  return (
    <>
      <h1 className="font-display text-4xl font-bold text-bosque">Guía de setas</h1>
      <p className="mt-2 max-w-xl text-tierra-suave">
        {setas.length} especies: las que se buscan y las que hay que saber reconocer para no meterlas en la cesta.
      </p>
      <BuscadorSetas inicial={setas} />
    </>
  );
}
