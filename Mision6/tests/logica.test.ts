// @vitest-environment node
import { describe, expect, it } from "vitest";
import { SETAS } from "@/lib/datos";
import { calcularIndice, enTemporada, filtrarSetas, simularClima, validarAvistamiento } from "@/lib/logica";

describe("enTemporada", () => {
  it("incluye los meses de inicio y fin (los bordes cuentan)", () => {
    expect(enTemporada([8, 11], 8)).toBe(true);
    expect(enTemporada([8, 11], 11)).toBe(true);
    expect(enTemporada([8, 11], 7)).toBe(false);
    expect(enTemporada([8, 11], 12)).toBe(false);
  });

  it("entiende temporadas que cruzan el año (oct → ene)", () => {
    // Bug que caza: con un simple inicio <= mes <= fin, diciembre quedaría fuera.
    expect(enTemporada([10, 1], 12)).toBe(true);
    expect(enTemporada([10, 1], 1)).toBe(true);
    expect(enTemporada([10, 1], 2)).toBe(false);
    expect(enTemporada([10, 1], 9)).toBe(false);
  });
});

describe("filtrarSetas", () => {
  it("busca sin importar tildes ni mayúsculas", () => {
    const res = filtrarSetas(SETAS, { q: "NISCALO" });
    expect(res.map((s) => s.slug)).toEqual(["niscalo"]);
  });

  it("también busca por nombre científico", () => {
    expect(filtrarSetas(SETAS, { q: "phalloides" }).map((s) => s.slug)).toEqual(["cicuta-verde"]);
  });

  it("combina tipo y mes: mortales en enero no hay ninguna", () => {
    expect(filtrarSetas(SETAS, { tipo: "mortal", mes: 1 })).toEqual([]);
  });

  it("en diciembre aparece la trompeta (temporada que cruza el año)", () => {
    const slugs = filtrarSetas(SETAS, { mes: 12 }).map((s) => s.slug);
    expect(slugs).toContain("trompeta-de-los-muertos");
    expect(slugs).toContain("niscalo");
    expect(slugs).not.toContain("boletus-edulis");
  });
});

describe("calcularIndice", () => {
  const sinLluvia = Array(14).fill(0);
  const templado = { tmax: Array(7).fill(18), tmin: Array(7).fill(8) }; // media 13 °C

  it("otoño ideal: mucha lluvia, reciente y templado → 100 y «A por la cesta»", () => {
    const lluvia = [...Array(9).fill(0), 10, 10, 10, 10, 10]; // 50 mm, todos en los últimos 5 días
    const r = calcularIndice({ lluvia, ...templado });
    expect(r).toMatchObject({ puntos: 100, veredicto: "A por la cesta", lluvia14: 50, tMedia: 13, heladas: 0 });
  });

  it("sin una gota de lluvia, aunque la temperatura sea perfecta, no pasa de 30", () => {
    const r = calcularIndice({ lluvia: sinLluvia, ...templado });
    expect(r?.puntos).toBe(30);
    expect(r?.veredicto).toBe("Mejor otro finde");
  });

  it("las heladas restan 10 puntos cada una y el índice nunca baja de 0", () => {
    const lluvia = [...Array(13).fill(0), 40];
    const conHelada = calcularIndice({ lluvia, tmax: Array(7).fill(18), tmin: [8, 8, 8, 8, 8, -1, -2] });
    expect(conHelada?.heladas).toBe(2);
    // 50 (lluvia) + 20 (reciente) + temperatura (media 11,6 °C → 30) - 20 (heladas)
    expect(conHelada?.puntos).toBe(80);

    const invierno = calcularIndice({ lluvia: sinLluvia, tmax: Array(7).fill(2), tmin: Array(7).fill(-5) });
    expect(invierno?.puntos).toBe(0);
  });

  it("los null de la API se ignoran y la lluvia negativa (dato erróneo) cuenta como 0", () => {
    const lluvia = [null, -30, ...Array(7).fill(0), 10, 10, null, 10, 10];
    const r = calcularIndice({ lluvia, tmax: [null, 18, 18, 18, 18, 18, 18], tmin: [8, 8, 8, 8, 8, 8, null] });
    expect(r?.lluvia14).toBe(40);
    expect(r?.tMedia).toBe(13); // solo cuenta los días con máxima y mínima
  });

  it("sin datos válidos devuelve null en vez de inventarse un 0", () => {
    expect(calcularIndice({ lluvia: [], ...templado })).toBeNull();
    expect(calcularIndice({ lluvia: [null, null], ...templado })).toBeNull();
    expect(calcularIndice({ lluvia: sinLluvia, tmax: [null], tmin: [null] })).toBeNull();
  });

  it("frontera exacta del veredicto: 70 puntos ya es «A por la cesta»", () => {
    // 34 mm hace 13 días → (34-10)/30*50 = 40 pts; + 0 reciente (lluvia vieja) + 30 temperatura = 70
    const lluvia = [34, ...Array(13).fill(0)];
    expect(calcularIndice({ lluvia, ...templado })).toMatchObject({ puntos: 70, veredicto: "A por la cesta" });
  });
});

describe("validarAvistamiento", () => {
  const ctx = { setas: ["niscalo"], zonas: ["pinares-de-soria"], hoy: "2026-12-14" };
  const valido = { seta: "niscalo", zona: "pinares-de-soria", fecha: "2026-12-14", cantidad: 3 };

  it("acepta un avistamiento de hoy y recorta la nota", () => {
    expect(validarAvistamiento({ ...valido, nota: "  bajo un pino  " }, ctx)).toEqual({
      ok: true,
      datos: { ...valido, nota: "bajo un pino" },
    });
  });

  it("acepta la cantidad como texto numérico (lo que manda un <input>)", () => {
    const r = validarAvistamiento({ ...valido, cantidad: "12" }, ctx);
    expect(r.ok && r.datos.cantidad).toBe(12);
  });

  it("rechaza fechas futuras, aunque sea mañana", () => {
    const r = validarAvistamiento({ ...valido, fecha: "2026-12-15" }, ctx);
    expect(r).toEqual({ ok: false, errores: { fecha: "No puedes haber visto setas en el futuro." } });
  });

  it("rechaza fechas que no existen como el 31 de febrero", () => {
    const r = validarAvistamiento({ ...valido, fecha: "2026-02-31" }, ctx);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.errores.fecha).toMatch(/no válida/);
  });

  it("cantidad: 0, 100, decimales y texto vacío no valen; 1 y 99 sí", () => {
    for (const cantidad of [0, 100, 2.5, "", "abc", null]) {
      expect(validarAvistamiento({ ...valido, cantidad }, ctx).ok).toBe(false);
    }
    for (const cantidad of [1, 99]) {
      expect(validarAvistamiento({ ...valido, cantidad }, ctx).ok).toBe(true);
    }
  });

  it("devuelve todos los errores a la vez, no solo el primero", () => {
    const r = validarAvistamiento({ seta: "champiñon", zona: "", fecha: "ayer", cantidad: -1, nota: "x".repeat(201) }, ctx);
    expect(!r.ok && Object.keys(r.errores).sort()).toEqual(["cantidad", "fecha", "nota", "seta", "zona"]);
  });

  it("un cuerpo que no es un objeto (array, null, texto) se rechaza sin romper", () => {
    for (const cuerpo of [null, [], "hola", 42]) {
      expect(validarAvistamiento(cuerpo, ctx)).toEqual({ ok: false, errores: { cuerpo: "El cuerpo debe ser un objeto JSON." } });
    }
  });
});

describe("simularClima", () => {
  const real = { lluvia: [1, null, 2], tmax: [10, null], tmin: [-1, 3] };

  it("suma la lluvia al último día aunque fuera null, y mueve las temperaturas sin tocar los null", () => {
    expect(simularClima({ ...real, lluvia: [1, 2, null] }, { lluviaExtra: 10, deltaTemp: 2 })).toEqual({
      lluvia: [1, 2, 10],
      tmax: [12, null],
      tmin: [1, 5],
    });
  });

  it("no modifica el clima original (el componente lo reutiliza en cada render)", () => {
    const copia = structuredClone(real);
    simularClima(real, { lluviaExtra: 30, deltaTemp: -5 });
    expect(real).toEqual(copia);
  });

  it("una lluvia extra negativa no resta lluvia real", () => {
    expect(simularClima(real, { lluviaExtra: -50 }).lluvia).toEqual([1, null, 2]);
  });
});
