// GET /api/setas?q=texto&tipo=comestible|toxica|mortal&mes=1..12
// Lo consume <BuscadorSetas> (cliente) para filtrar el catálogo sin recargar la página.
import { NextResponse, type NextRequest } from "next/server";
import { getSetas, TIPOS, type Tipo } from "@/lib/datos";
import { filtrarSetas } from "@/lib/logica";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const q = params.get("q")?.slice(0, 50) || undefined;
  const tipo = params.get("tipo") || undefined;
  const mesTexto = params.get("mes");

  if (tipo && !(tipo in TIPOS)) {
    return NextResponse.json(
      { error: `Tipo desconocido: «${tipo}». Usa comestible, toxica o mortal.` },
      { status: 400 },
    );
  }

  let mes: number | undefined;
  if (mesTexto) {
    mes = Number(mesTexto);
    if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
      return NextResponse.json({ error: "El mes debe ser un número entre 1 y 12." }, { status: 400 });
    }
  }

  const setas = filtrarSetas(await getSetas(), { q, tipo: tipo as Tipo | undefined, mes });
  return NextResponse.json({ total: setas.length, setas });
}
