// Datos de la app. Viven en el servidor: ningún componente cliente importa este
// archivo, así que no viajan en el bundle del navegador salvo lo que pasemos por props.

export type Tipo = "comestible" | "toxica" | "mortal";

export type Seta = {
  slug: string;
  nombre: string;
  cientifico: string;
  tipo: Tipo;
  /** Meses de temporada [inicio, fin], de 1 a 12. Puede dar la vuelta al año: [10, 1]. */
  temporada: [number, number];
  habitat: string;
  claves: string[];
  confusion?: string;
};

export type Zona = {
  slug: string;
  nombre: string;
  provincia: string;
  lat: number;
  lon: number;
  descripcion: string;
  setas: string[];
};

export const TIPOS: Record<Tipo, { etiqueta: string; aviso: string }> = {
  comestible: { etiqueta: "Comestible", aviso: "Buen comestible si estás 100 % seguro de la identificación." },
  toxica: { etiqueta: "Tóxica", aviso: "Provoca intoxicaciones. No va al cesto." },
  mortal: { etiqueta: "Mortal", aviso: "Puede matar. Ni tocarla para «probar»." },
};

export const SETAS: Seta[] = [
  {
    slug: "boletus-edulis",
    nombre: "Boleto o calabaza",
    cientifico: "Boletus edulis",
    tipo: "comestible",
    temporada: [8, 11],
    habitat: "Pinares, robledales, hayedos y castañares, tras lluvias de final de verano.",
    claves: ["Sombrero marrón como un bollo", "Poros blancos que amarillean con la edad", "Pie panzudo con redecilla blanca"],
    confusion: "Tylopilus felleus: idéntico pero amarguísimo; sus poros se vuelven rosados.",
  },
  {
    slug: "niscalo",
    nombre: "Níscalo",
    cientifico: "Lactarius deliciosus",
    tipo: "comestible",
    temporada: [10, 12],
    habitat: "Pinares, sobre todo jóvenes, en otoño húmedo.",
    claves: ["Sombrero naranja con círculos concéntricos", "Látex naranja zanahoria al cortarlo", "Se mancha de verde al tocarlo"],
    confusion: "Lactarius torminosus: látex blanco y borde peludo. Tóxico.",
  },
  {
    slug: "rebozuelo",
    nombre: "Rebozuelo",
    cientifico: "Cantharellus cibarius",
    tipo: "comestible",
    temporada: [6, 11],
    habitat: "Hayedos, robledales y pinares con musgo.",
    claves: ["Amarillo yema de huevo", "Pliegues (no láminas) que bajan por el pie", "Huele a albaricoque"],
    confusion: "Hygrophoropsis aurantiaca (falso rebozuelo): láminas finas y naranja intenso.",
  },
  {
    slug: "parasol",
    nombre: "Parasol o galamperna",
    cientifico: "Macrolepiota procera",
    tipo: "comestible",
    temporada: [8, 11],
    habitat: "Prados y claros de bosque.",
    claves: ["Sombrero de hasta 30 cm con escamas", "Anillo doble que se desliza por el pie", "Pie atigrado"],
    confusion: "Lepiotas pequeñas (menos de 10 cm), algunas mortales. Nunca cojas parasoles pequeños.",
  },
  {
    slug: "trompeta-de-los-muertos",
    nombre: "Trompeta de los muertos",
    cientifico: "Craterellus cornucopioides",
    tipo: "comestible",
    temporada: [10, 1],
    habitat: "Hayedos y robledales, en grupos entre la hojarasca.",
    claves: ["Embudo negro grisáceo", "Sin láminas: por fuera es casi liso", "Carne fina y elástica"],
  },
  {
    slug: "perrechico",
    nombre: "Perrechico o seta de San Jorge",
    cientifico: "Calocybe gambosa",
    tipo: "comestible",
    temporada: [4, 6],
    habitat: "Prados y espinares, en corros, en primavera.",
    claves: ["Blanca crema y carnosa", "Láminas muy apretadas", "Huele a harina recién molida"],
    confusion: "Entoloma sinuatum: láminas que se vuelven rosadas. Tóxica.",
  },
  {
    slug: "colmenilla",
    nombre: "Colmenilla o morilla",
    cientifico: "Morchella esculenta",
    tipo: "comestible",
    temporada: [3, 5],
    habitat: "Riberas, choperas y zonas quemadas en primavera.",
    claves: ["Sombrero como un panal de alvéolos", "Hueca por dentro de arriba abajo", "Tóxica en crudo: siempre bien cocinada"],
    confusion: "Gyromitra esculenta: aspecto de cerebro y no está hueca. Mortal.",
  },
  {
    slug: "oronja",
    nombre: "Oronja o amanita de los césares",
    cientifico: "Amanita caesarea",
    tipo: "comestible",
    temporada: [7, 10],
    habitat: "Castañares, encinares y alcornocales cálidos.",
    claves: ["Sombrero naranja intenso sin verrugas", "Láminas y pie amarillos", "Sale de una volva blanca como un huevo"],
    confusion: "Amanita muscaria cuando ha perdido las verrugas por la lluvia: láminas blancas.",
  },
  {
    slug: "matamoscas",
    nombre: "Matamoscas",
    cientifico: "Amanita muscaria",
    tipo: "toxica",
    temporada: [8, 11],
    habitat: "Abedulares y pinares de montaña.",
    claves: ["La seta de los cuentos: roja con verrugas blancas", "Láminas blancas", "Volva en forma de anillos en la base"],
  },
  {
    slug: "boleto-de-satanas",
    nombre: "Boleto de Satanás",
    cientifico: "Rubroboletus satanas",
    tipo: "toxica",
    temporada: [7, 10],
    habitat: "Robledales y encinares sobre suelo calizo.",
    claves: ["Sombrero blanquecino", "Poros rojos", "Pie hinchado con red roja y olor desagradable"],
  },
  {
    slug: "cicuta-verde",
    nombre: "Cicuta verde",
    cientifico: "Amanita phalloides",
    tipo: "mortal",
    temporada: [8, 11],
    habitat: "Robledales, castañares y encinares. La causa del 90 % de las muertes por setas.",
    claves: ["Sombrero verde oliva con fibrillas", "Láminas siempre blancas", "Anillo y volva en saco en la base"],
    confusion: "Rúsulas verdes y champiñones: por eso hay que sacar la seta entera, con la base.",
  },
  {
    slug: "cortinario-de-montana",
    nombre: "Cortinario de montaña",
    cientifico: "Cortinarius orellanus",
    tipo: "mortal",
    temporada: [8, 10],
    habitat: "Robledales y castañares de media montaña.",
    claves: ["Todo color rojizo anaranjado", "Láminas espaciadas color óxido", "Los síntomas tardan hasta dos semanas"],
  },
];

export const ZONAS: Zona[] = [
  {
    slug: "sierra-de-guadarrama",
    nombre: "Sierra de Guadarrama",
    provincia: "Madrid y Segovia",
    lat: 40.79,
    lon: -3.97,
    descripcion: "Pinares de silvestre y robledales a una hora de Madrid.",
    setas: ["boletus-edulis", "niscalo", "matamoscas", "parasol", "cicuta-verde"],
  },
  {
    slug: "pinares-de-soria",
    nombre: "Pinares de Soria",
    provincia: "Soria y Burgos",
    lat: 41.88,
    lon: -2.93,
    descripcion: "La meca del boletus: el mayor pinar de la península.",
    setas: ["boletus-edulis", "niscalo", "rebozuelo", "trompeta-de-los-muertos", "matamoscas"],
  },
  {
    slug: "montes-de-toledo",
    nombre: "Montes de Toledo",
    provincia: "Toledo y Ciudad Real",
    lat: 39.55,
    lon: -4.35,
    descripcion: "Encinares, alcornocales y jarales: terreno de oronjas.",
    setas: ["oronja", "boleto-de-satanas", "cicuta-verde", "parasol"],
  },
  {
    slug: "valle-del-baztan",
    nombre: "Valle del Baztán",
    provincia: "Navarra",
    lat: 43.13,
    lon: -1.52,
    descripcion: "Hayedos y prados atlánticos: perrechicos en primavera, trompetas en otoño.",
    setas: ["perrechico", "trompeta-de-los-muertos", "rebozuelo", "cortinario-de-montana", "colmenilla"],
  },
];

// Funciones async: hoy leen un array, mañana podrían leer una base de datos
// sin que cambien las páginas que las usan.
export async function getSetas(): Promise<Seta[]> {
  return SETAS;
}

export async function getSeta(slug: string): Promise<Seta | undefined> {
  return SETAS.find((s) => s.slug === slug);
}

export async function getZonas(): Promise<Zona[]> {
  return ZONAS;
}

export async function getZona(slug: string): Promise<Zona | undefined> {
  return ZONAS.find((z) => z.slug === slug);
}
