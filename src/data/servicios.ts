import type { Tipo } from "@/lib/scoring";

// Servicios según lo que describió el director de proyectos. Cada grupo enlaza al formulario con su tipo de proyecto.
export type Servicio = { id: string; titulo: string; resumen: string; items: string[]; tipo: Tipo; icono: "estructura" | "acabados" | "cubiertas" | "redes" | "mantenimiento" | "tramites" };

export const SERVICIOS: Servicio[] = [
  {
    id: "estructura",
    titulo: "Obra civil y estructura",
    resumen: "Construcción de viviendas, locales comerciales y bodegas, desde la cimentación hasta la cubierta.",
    items: ["Viviendas, locales y bodegas", "Cimentación", "Estructura en concreto", "Estructura liviana", "Placas aligeradas y macizas", "Mampostería", "Escaleras en concreto", "Escaleras metálicas en lámina cold rolled", "Reforzamiento estructural"],
    tipo: "obra",
  icono: "estructura",
  },
  {
    id: "acabados",
    titulo: "Remodelaciones, acabados y carpintería",
    resumen: "Renovamos cocinas, baños y fachadas, con detalles a la medida en madera, metal, piedra y vidrio.",
    items: ["Remodelación de cocinas y baños", "Fachadas modernas", "Pañetes, estucos y pintura", "Acabados", "Carpintería en madera", "Carpintería metálica", "Detalles en madera y madera tallada", "Piedra esculpida", "Vidriería", "Divisiones de baño en vidrio templado"],
    tipo: "remodelacion",
    icono: "acabados",
  },
  {
    id: "cubiertas",
    titulo: "Cubiertas y aguas lluvias",
    resumen: "Cubiertas nuevas y manejo del agua lluvia para que la obra dure.",
    items: ["Cubiertas", "Canales en lámina galvanizada", "Tuberías de aguas lluvias"],
    tipo: "remodelacion",
    icono: "cubiertas",
  },
  {
    id: "redes",
    titulo: "Instalaciones",
    resumen: "Redes nuevas o renovadas para viviendas, locales y bodegas.",
    items: ["Electricidad", "Plomería y desagües", "Sistemas hidráulicos", "Climatización", "Domótica"],
    tipo: "remodelacion",
    icono: "redes",
  },
  {
    id: "mantenimiento",
    titulo: "Reparación y mantenimiento",
    resumen: "Diagnóstico y arreglo de humedades, grietas, cubiertas y redes en construcciones existentes.",
    items: ["Impermeabilización", "Pintura", "Reparaciones estructurales", "Mantenimiento preventivo"],
    tipo: "reparacion",
    icono: "mantenimiento",
  },
  {
    id: "tramites",
    titulo: "Trámites y licencias",
    resumen: "Acompañamos el proceso ante curaduría para que la obra quede en regla.",
    items: ["Licencias de construcción", "Reconocimiento de obra", "Licencias de adecuaciones internas"],
    tipo: "tramites",
    icono: "tramites",
  },
];
