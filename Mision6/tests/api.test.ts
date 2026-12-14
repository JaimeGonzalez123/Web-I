// @vitest-environment node
// Tests de los Route Handlers llamándolos como lo haría Next: con un Request real.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET as getSetas } from "@/app/api/setas/route";
import { GET as getSeta } from "@/app/api/setas/[slug]/route";
import { GET as getAvistamientos, POST } from "@/app/api/avistamientos/route";
import { reiniciarAvistamientos } from "@/lib/avistamientos";

const URL_BASE = "http://localhost:3000";

function post(cuerpo: string, contentType = "application/json") {
  return POST(new Request(`${URL_BASE}/api/avistamientos`, { method: "POST", headers: { "content-type": contentType }, body: cuerpo }));
}

const valido = { seta: "niscalo", zona: "sierra-de-guadarrama", fecha: "2026-12-01", cantidad: 5, nota: "Pinar" };

beforeEach(() => {
  reiniciarAvistamientos();
  vi.useRealTimers();
});

describe("GET /api/setas", () => {
  it("filtra por tipo y mes a la vez", async () => {
    const res = await getSetas(new NextRequest(`${URL_BASE}/api/setas?tipo=comestible&mes=12`));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.setas.map((s: { slug: string }) => s.slug)).toEqual(["niscalo", "trompeta-de-los-muertos"]);
    expect(json.total).toBe(2);
  });

  it("responde 400 a un tipo inventado o a un mes fuera de rango, en vez de devolver una lista vacía", async () => {
    expect((await getSetas(new NextRequest(`${URL_BASE}/api/setas?tipo=alucinogena`))).status).toBe(400);
    expect((await getSetas(new NextRequest(`${URL_BASE}/api/setas?mes=13`))).status).toBe(400);
    expect((await getSetas(new NextRequest(`${URL_BASE}/api/setas?mes=abril`))).status).toBe(400);
  });
});

describe("GET /api/setas/[slug]", () => {
  const ctx = (slug: string) => ({ params: Promise.resolve({ slug }) });

  it("200 con la ficha si existe y 404 si no", async () => {
    const ok = await getSeta(new Request(`${URL_BASE}/api/setas/oronja`), ctx("oronja"));
    expect(ok.status).toBe(200);
    expect((await ok.json()).cientifico).toBe("Amanita caesarea");

    const no = await getSeta(new Request(`${URL_BASE}/api/setas/trufa`), ctx("trufa"));
    expect(no.status).toBe(404);
  });
});

describe("POST /api/avistamientos", () => {
  it("crea el avistamiento (201) y después aparece en el GET de esa seta", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-14T10:00:00Z"), toFake: ["Date"] });
    const res = await post(JSON.stringify(valido));
    expect(res.status).toBe(201);
    const creado = await res.json();
    expect(creado).toMatchObject({ ...valido, id: 5 });

    const lista = await (await getAvistamientos(new NextRequest(`${URL_BASE}/api/avistamientos?seta=niscalo`))).json();
    expect(lista.avistamientos[0]).toMatchObject({ id: 5, nota: "Pinar" });
    expect(lista.avistamientos.every((a: { seta: string }) => a.seta === "niscalo")).toBe(true);
  });

  it("415 si no se envía como JSON", async () => {
    expect((await post("seta=niscalo", "application/x-www-form-urlencoded")).status).toBe(415);
  });

  it("400 si el JSON está mal formado", async () => {
    expect((await post("{ seta: niscalo")).status).toBe(400);
  });

  it("422 con el error de cada campo si no valida, y no guarda nada", async () => {
    const res = await post(JSON.stringify({ ...valido, cantidad: 0, zona: "marte" }));
    expect(res.status).toBe(422);
    const json = await res.json();
    expect(Object.keys(json.errores).sort()).toEqual(["cantidad", "zona"]);

    const lista = await (await getAvistamientos(new NextRequest(`${URL_BASE}/api/avistamientos`))).json();
    expect(lista.total).toBe(4); // solo la semilla
  });

  it("usa la fecha de Madrid: el 15 a las 00:30 en Madrid ya se puede registrar el 15 aunque en UTC sea 14", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-14T23:30:00Z"), toFake: ["Date"] });
    expect((await post(JSON.stringify({ ...valido, fecha: "2026-12-15" }))).status).toBe(201);
  });
});

describe("GET /api/avistamientos", () => {
  it("404 si se filtra por una seta que no existe", async () => {
    expect((await getAvistamientos(new NextRequest(`${URL_BASE}/api/avistamientos?seta=trufa`))).status).toBe(404);
  });
});
