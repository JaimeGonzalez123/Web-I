// Tests de comportamiento del formulario: qué ve y qué consigue el usuario,
// no cómo está hecho por dentro. El servidor se sustituye por un fetch simulado.
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import FormAvistamiento from "@/components/FormAvistamiento";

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
