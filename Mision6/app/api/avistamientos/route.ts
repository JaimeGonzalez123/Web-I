// GET  /api/avistamientos?seta=slug → lista (200), filtrable por seta
// POST /api/avistamientos           → crea uno (201) | 415 si no es JSON | 400 si el JSON está roto | 422 si no valida
// Cualquier otro método (PUT, DELETE…) lo responde Next con 405 automáticamente.
import { NextResponse, type NextRequest } from "next/server";
import { SETAS, ZONAS } from "@/lib/datos";
import { crearAvistamiento, listarAvistamientos } from "@/lib/avistamientos";
import { hoyEnMadrid, validarAvistamiento } from "@/lib/logica";

export async function GET(request: NextRequest) {
  const seta = request.nextUrl.searchParams.get("seta") || undefined;
  if (seta && !SETAS.some((s) => s.slug === seta)) {
    return NextResponse.json({ error: `No hay ninguna seta «${seta}» en el catálogo.` }, { status: 404 });
  }
  const avistamientos = listarAvistamientos(seta);
  return NextResponse.json({ total: avistamientos.length, avistamientos });
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ error: "Envía el avistamiento como application/json." }, { status: 415 });
  }

  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo no es un JSON válido." }, { status: 400 });
  }

  const resultado = validarAvistamiento(cuerpo, {
    setas: SETAS.map((s) => s.slug),
    zonas: ZONAS.map((z) => z.slug),
    hoy: hoyEnMadrid(),
  });
  if (!resultado.ok) {
    return NextResponse.json({ error: "Hay campos que revisar.", errores: resultado.errores }, { status: 422 });
  }

  const nuevo = crearAvistamiento(resultado.datos);
  return NextResponse.json(nuevo, { status: 201 });
}
