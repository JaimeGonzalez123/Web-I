// GET /api/setas/:slug → la ficha de una seta, o 404 si no existe.
import { NextResponse } from "next/server";
import { getSeta } from "@/lib/datos";

export async function GET(_request: Request, ctx: RouteContext<"/api/setas/[slug]">) {
  const { slug } = await ctx.params; // en Next 16 params es una promesa
  const seta = await getSeta(slug);
  if (!seta) {
    return NextResponse.json({ error: `No hay ninguna seta «${slug}» en el catálogo.` }, { status: 404 });
  }
  return NextResponse.json(seta);
}
