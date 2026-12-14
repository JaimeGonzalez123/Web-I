// Tests de comportamiento de los componentes cliente: qué ve y qué consigue el usuario,
// no cómo están hechos por dentro. El servidor se sustituye por un fetch simulado.
import "@testing-library/jest-dom/vitest";
// fireEvent para los deslizadores: user-event no sabe arrastrar un <input type="range">.
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import FormAvistamiento from "@/components/FormAvistamiento";
import SimuladorIndice from "@/components/SimuladorIndice";
import JuegoCesta, { type SetaJuego } from "@/components/JuegoCesta";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

const zonas = [
  { slug: "pinares-de-soria", nombre: "Pinares de Soria" },
  { slug: "montes-de-toledo", nombre: "Montes de Toledo" },
];

function responder(status: number, cuerpo: unknown) {
  const fetchFalso = vi.fn().mockResolvedValue(new Response(JSON.stringify(cuerpo), { status }));
  vi.stubGlobal("fetch", fetchFalso);
  return fetchFalso;
}

beforeEach(() => refresh.mockClear());
afterEach(() => vi.unstubAllGlobals());

describe("<FormAvistamiento>", () => {
  it("envía la seta de la página junto a lo que escribe el usuario y, si se crea, refresca la lista", async () => {
    const fetchFalso = responder(201, { id: 9 });
    const usuario = userEvent.setup();
    render(<FormAvistamiento seta="niscalo" zonas={zonas} />);

    await usuario.selectOptions(screen.getByLabelText("Zona"), "Pinares de Soria");
    await usuario.clear(screen.getByLabelText("Cuántas"));
    await usuario.type(screen.getByLabelText("Cuántas"), "12");
    await usuario.type(screen.getByLabelText("Nota (opcional)"), "Junto al arroyo");
    await usuario.click(screen.getByRole("button", { name: "Apuntar avistamiento" }));

    expect(await screen.findByRole("status")).toHaveTextContent("¡Apuntado!");
    expect(refresh).toHaveBeenCalledTimes(1);

    const [url, opciones] = fetchFalso.mock.calls[0];
    expect(url).toBe("/api/avistamientos");
    expect(opciones.method).toBe("POST");
    expect(JSON.parse(opciones.body)).toMatchObject({ seta: "niscalo", zona: "pinares-de-soria", cantidad: "12", nota: "Junto al arroyo" });

    // El formulario se vacía para apuntar otro.
    expect(screen.getByLabelText("Nota (opcional)")).toHaveValue("");
  });

  it("con un 422 enseña el error junto a cada campo, lo marca como inválido y NO refresca", async () => {
    responder(422, { error: "Hay campos que revisar.", errores: { zona: "Elige una zona de la lista.", cantidad: "Cantidad entera entre 1 y 99." } });
    const usuario = userEvent.setup();
    render(<FormAvistamiento seta="niscalo" zonas={zonas} />);

    await usuario.click(screen.getByRole("button", { name: "Apuntar avistamiento" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Revisa los campos marcados.");
    expect(screen.getByLabelText("Zona")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Zona")).toHaveAccessibleDescription("Elige una zona de la lista.");
    expect(screen.getByLabelText("Cuántas")).toHaveAccessibleDescription("Cantidad entera entre 1 y 99.");
    expect(screen.getByLabelText("Fecha")).toHaveAttribute("aria-invalid", "false");
    expect(refresh).not.toHaveBeenCalled();
  });

  it("si el servidor no responde, avisa y vuelve a dejar pulsar el botón", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    const usuario = userEvent.setup();
    render(<FormAvistamiento seta="niscalo" zonas={zonas} />);

    await usuario.click(screen.getByRole("button", { name: "Apuntar avistamiento" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Sin conexión");
    expect(screen.getByRole("button", { name: "Apuntar avistamiento" })).toBeEnabled();
  });

  it("mientras envía, el botón se desactiva para no duplicar el avistamiento con un doble clic", async () => {
    let terminar!: (r: Response) => void;
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>((r) => (terminar = r))));
    const usuario = userEvent.setup();
    render(<FormAvistamiento seta="niscalo" zonas={zonas} />);

    await usuario.click(screen.getByRole("button", { name: "Apuntar avistamiento" }));
    expect(screen.getByRole("button", { name: "Enviando…" })).toBeDisabled();
    await usuario.click(screen.getByRole("button", { name: "Enviando…" }));
    expect(fetch).toHaveBeenCalledTimes(1);

    terminar(new Response(JSON.stringify({ id: 1 }), { status: 201 }));
    expect(await screen.findByRole("status")).toBeInTheDocument();
  });
});

describe("<SimuladorIndice>", () => {
  // Dos semanas secas y templadas: el índice real es 30 («Mejor otro finde»).
  const seco = { lluvia: Array(14).fill(0), tmax: Array(7).fill(18), tmin: Array(7).fill(8) };

  it("sin tocar nada enseña el índice real, y al simular lluvia cambia el veredicto y lo avisa", async () => {
    render(<SimuladorIndice clima={seco} />);
    expect(screen.getByRole("meter", { name: "Índice setero" })).toHaveAttribute("aria-valuenow", "30");
    expect(screen.getByText("Ahora mismo ves el índice real.")).toBeInTheDocument();

    // +40 mm hoy: 50 (acumulado) + 20 (reciente) + 30 (temperatura) = 100
    fireEvent.change(screen.getByRole("slider", { name: /Lluvia extra hoy/ }), { target: { value: "40" } });

    expect(screen.getByRole("meter", { name: "Índice setero" })).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByText("A por la cesta")).toBeInTheDocument();
    expect(screen.getByText("Simulación: no es el tiempo real.")).toBeInTheDocument();
  });

  it("«Volver al tiempo real» deshace la simulación", async () => {
    const usuario = userEvent.setup();
    render(<SimuladorIndice clima={seco} />);
    fireEvent.change(screen.getByRole("slider", { name: /Temperatura/ }), { target: { value: "-8" } });
    expect(screen.getByRole("meter", { name: "Índice setero" })).not.toHaveAttribute("aria-valuenow", "30");

    await usuario.click(screen.getByRole("button", { name: "Volver al tiempo real" }));
    expect(screen.getByRole("meter", { name: "Índice setero" })).toHaveAttribute("aria-valuenow", "30");
    expect(screen.queryByRole("button", { name: "Volver al tiempo real" })).not.toBeInTheDocument();
  });

  it("sin datos válidos no se inventa un índice", () => {
    render(<SimuladorIndice clima={{ lluvia: [null, null], tmax: [], tmin: [] }} />);
    expect(screen.queryByRole("meter")).not.toBeInTheDocument();
    expect(screen.getByText(/no tiene datos suficientes/)).toBeInTheDocument();
  });
});

describe("<JuegoCesta>", () => {
  const rondas: SetaJuego[] = [
    { slug: "oronja", nombre: "Oronja", cientifico: "Amanita caesarea", tipo: "comestible", claves: ["Naranja"] },
    { slug: "cicuta-verde", nombre: "Cicuta verde", cientifico: "Amanita phalloides", tipo: "mortal", claves: ["Verde"], confusion: "Rúsulas verdes" },
  ];

  it("un acierto y un fallo: corrige cada respuesta, no deja cambiarla y al final da 1 de 2", async () => {
    const usuario = userEvent.setup();
    render(<JuegoCesta setas={rondas} />);

    await usuario.click(screen.getByRole("button", { name: /A la cesta/ }));
    expect(screen.getByRole("status")).toHaveTextContent("¡Bien visto!");
    // Ya respondida: los botones se bloquean y no se puede sumar otro acierto.
    expect(screen.getByRole("button", { name: /Mortal/ })).toBeDisabled();
    expect(screen.getByText("1 acierto")).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(screen.getByRole("heading", { name: "Cicuta verde" })).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: /A la cesta/ }));
    expect(screen.getByRole("status")).toHaveTextContent("¡Cuidado!");
    expect(screen.getByRole("status")).toHaveTextContent("Rúsulas verdes");

    await usuario.click(screen.getByRole("button", { name: "Ver resultado" }));
    expect(screen.getByText("1 de 2")).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Otra ronda" }));
    expect(screen.getByRole("heading", { name: "Oronja" })).toBeInTheDocument();
    expect(screen.getByText("0 aciertos")).toBeInTheDocument();
  });
});
