// Fetch en el servidor a Open-Meteo (API pública, sin clave).
// Solo lo importan Server Components: la petición nunca sale del navegador del usuario.
import type { Clima } from "./logica";

type RespuestaOpenMeteo = {
  daily?: {
    time: string[];
    precipitation_sum: (number | null)[];
    temperature_2m_max: (number | null)[];
    temperature_2m_min: (number | null)[];
  };
};

export type ClimaZona = Clima & { dias: string[] };

export async function getClima(lat: number, lon: number): Promise<ClimaZona> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.search = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    daily: "precipitation_sum,temperature_2m_max,temperature_2m_min",
    past_days: "13",
    forecast_days: "1",
    timezone: "Europe/Madrid",
  }).toString();

  // El tiempo de los últimos días no cambia cada segundo: se cachea una hora (ISR del fetch).
  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) {
    // Se lanza para que lo recoja app/zonas/[slug]/error.tsx.
    throw new Error(`Open-Meteo respondió ${res.status}`);
  }
  const json = (await res.json()) as RespuestaOpenMeteo;
  if (!json.daily) throw new Error("Open-Meteo no devolvió datos diarios");

  const d = json.daily;
  return {
    dias: d.time,
    lluvia: d.precipitation_sum,
    tmax: d.temperature_2m_max.slice(-7),
    tmin: d.temperature_2m_min.slice(-7),
  };
}
