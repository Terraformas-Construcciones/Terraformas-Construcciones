// Modelo de puntaje de prospectos. Mismos pesos que la propuesta (sección Embudo de ventas).
// Es una función pura: se usa en el servidor al crear el prospecto y en pruebas.

export const TIPOS = {
  asesoria: "Asesoría o decoración",
  espacio: "Un solo espacio",
  interior: "Diseño interior completo",
  remodelacion: "Remodelación integral",
  comercial: "Local comercial",
  obra: "Obra nueva o edificio",
  reparacion: "Reparación o mantenimiento",
  tramites: "Trámites y licencias",
} as const;
export type Tipo = keyof typeof TIPOS;

export const PLAZOS = { "1m": "Menos de 1 mes", "3m": "De 1 a 3 meses", "6m": "De 3 a 6 meses", sin: "Sin fecha" } as const;
export type Plazo = keyof typeof PLAZOS;

export const INMUEBLES = { propio: "Propio o con planos", compra: "En compra", arriendo: "En arriendo" } as const;
export type Inmueble = keyof typeof INMUEBLES;

// Rangos de presupuesto por tipo de proyecto, en millones de pesos. Índice 0 = por debajo del mínimo del servicio.
export const PRESUPUESTOS: Record<Tipo, string[]> = {
  asesoria: ["Menos de $3 M", "$3 a $8 M", "$8 a $15 M", "Más de $15 M"],
  espacio: ["Menos de $10 M", "$10 a $25 M", "$25 a $50 M", "Más de $50 M"],
  interior: ["Menos de $20 M", "$20 a $50 M", "$50 a $100 M", "Más de $100 M"],
  remodelacion: ["Menos de $40 M", "$40 a $100 M", "$100 a $250 M", "Más de $250 M"],
  comercial: ["Menos de $30 M", "$30 a $80 M", "$80 a $200 M", "Más de $200 M"],
  obra: ["Menos de $300 M", "$300 a $800 M", "$800 M a $2.000 M", "Más de $2.000 M"],
  reparacion: ["Menos de $3 M", "$3 a $10 M", "$10 a $30 M", "Más de $30 M"],
  tramites: ["Menos de $3 M", "$3 a $8 M", "$8 a $20 M", "Más de $20 M"],
};

// Tarifas de ejemplo por m² en millones de pesos: [básico, medio, alto]. La empresa debe reemplazarlas.
// Trámites y reparaciones no se estiman por m²: no tienen tarifa y el formulario no muestra rango.
export const TARIFAS: Partial<Record<Tipo, [number, number, number]>> = {
  asesoria: [0.05, 0.09, 0.15],
  espacio: [1.5, 2.6, 4.2],
  interior: [0.6, 1, 1.8],
  remodelacion: [1.4, 2.2, 3.6],
  comercial: [1.2, 2, 3.2],
  obra: [2.8, 3.8, 5.5],
};

export const ZONA_COBERTURA = ["Bogotá", "Chía", "Cajicá", "Cota", "La Calera", "Sopó"];
export const ZONA_EXTENDIDA = ["Zipaquirá", "Tunja", "Villavicencio", "Medellín", "Girardot"];

export type EntradaPuntaje = {
  tipo: Tipo;
  presupuesto: number | "nose"; // índice del rango o "no sé"
  ciudad: string;
  area: number;
  plazo: Plazo;
  inmueble: Inmueble;
  pidioVisita: boolean;
  usoVisualizador: boolean;
  proyectosVistos: number;
  volvioOtroDia: boolean;
  respondioContacto: boolean;
};

export type Factor = { factor: string; puntos: number; maximo: number };
export type Resultado = { puntaje: number; segmento: "A" | "B" | "C" | "D"; desglose: Factor[] };

const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();
const enLista = (ciudad: string, lista: string[]) => lista.some((c) => norm(c) === norm(ciudad));

export function calcularPuntaje(e: EntradaPuntaje): Resultado {
  const d: Factor[] = [];
  const add = (factor: string, puntos: number, maximo: number) => d.push({ factor, puntos, maximo });

  add("Tipo de proyecto", { obra: 20, remodelacion: 16, comercial: 16, interior: 14, tramites: 12, espacio: 8, reparacion: 8, asesoria: 4 }[e.tipo], 20);
  add("Presupuesto", e.presupuesto === "nose" ? 6 : e.presupuesto >= 1 ? 20 : 10, 20);
  add("Ubicación", enLista(e.ciudad, ZONA_COBERTURA) ? 10 : enLista(e.ciudad, ZONA_EXTENDIDA) ? 5 : 0, 10);
  add("Área", e.area > 80 ? 10 : e.area >= 30 ? 6 : e.area > 0 ? 3 : 0, 10);
  add("Plazo", { "1m": 15, "3m": 12, "6m": 6, sin: 2 }[e.plazo], 15);
  add("Inmueble", { propio: 10, compra: 6, arriendo: 2 }[e.inmueble], 10);
  const web = (e.pidioVisita ? 10 : 0) + (e.usoVisualizador ? 4 : 0) + (e.proyectosVistos >= 3 ? 3 : 0) + (e.volvioOtroDia ? 3 : 0);
  add("Comportamiento web", Math.min(10, web), 10);
  add("Respuesta al contacto", e.respondioContacto ? 5 : 0, 5);

  const puntaje = d.reduce((s, f) => s + f.puntos, 0);
  return { puntaje, segmento: segmento(puntaje), desglose: d };
}

export function segmento(p: number): Resultado["segmento"] {
  return p >= 70 ? "A" : p >= 45 ? "B" : p >= 25 ? "C" : "D";
}

export function rangoReferencia(tipo: Tipo, area: number, acabado: 0 | 1 | 2): [number, number] | null {
  const t = TARIFAS[tipo];
  if (!t) return null;
  const base = area * t[acabado];
  return [Math.round(base * 0.85), Math.round(base * 1.15)];
}
