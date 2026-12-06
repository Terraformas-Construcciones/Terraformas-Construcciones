import type { Tipo } from "@/lib/scoring";

// Portafolio. Las imágenes están en /public/proyectos/<slug>/.
// Completa área, ubicación y rango de inversión cuando la empresa los confirme: lo que no se sabe se deja vacío.
export type Imagen = { src: string; alt: string; ancho: number; alto: number };
export type Proyecto = {
  slug: string;
  titulo: string;
  tipo: Tipo;
  categoria: string;
  estado: "Render conceptual" | "Diseño" | "Ejecutado";
  resumen: string;
  datos: [string, string][];
  imagenes: Imagen[];
  plano?: Imagen;
  recorridos?: number[];
};

const img = (slug: string, n: number | string, ancho: number, alto: number, alt: string): Imagen => ({ src: `/proyectos/${slug}/${n}.webp`, ancho, alto, alt });

export const PROYECTOS: Proyecto[] = [
  {
    slug: "namay-bajo",
    titulo: "Casa Namay Bajo",
    tipo: "obra",
    categoria: "Vivienda campestre",
    estado: "Ejecutado",
    resumen: "Vivienda entre el bosque con estructura metálica de alta precisión, fachadas en madera y amplios ventanales que abren cada espacio al paisaje. La casa se adapta a la pendiente del terreno sin perder su carácter contemporáneo.",
    datos: [["Sistema", "Estructura metálica y cimentación en concreto"], ["Materiales", "Acero, madera, vidrio y piedra"], ["Alcance", "Diseño, obra gris, cubiertas y acabados"]],
    imagenes: [
      img("namay-bajo", 1, 1213, 913, "Casa Namay Bajo terminada, con fachada en madera, ventanales y cubierta metálica"),
      img("namay-bajo", 2, 1092, 822, "Fachada en madera y estructura metálica entre el bosque"),
      img("namay-bajo", 3, 1092, 822, "Volumen principal con balcones y ventanales"),
      img("namay-bajo", 4, 620, 822, "Escaleras de acceso en piedra y concreto"),
      img("namay-bajo", 5, 620, 822, "Vivienda elevada sobre el terreno en pendiente"),
      img("namay-bajo", 6, 688, 913, "Estructura metálica de la cubierta y el voladizo"),
      img("namay-bajo", 7, 1095, 822, "Montaje de la estructura metálica sobre el lote"),
      img("namay-bajo", 8, 1216, 913, "Estructura en acero en construcción entre el bosque"),
      img("namay-bajo", 9, 1213, 913, "Vista lejana de la casa integrada al paisaje"),
    ],
    plano: img("namay-bajo", "plano-1", 1014, 1400, "Cortes y fachadas del proyecto Namay Bajo"),
  },
  {
    slug: "interiores",
    titulo: "Diseño y detalle interior",
    tipo: "interior",
    categoria: "Diseño interior",
    estado: "Ejecutado",
    resumen: "Cocinas, muebles a la medida, baños y muros en piedra donde la madera y los acabados modernos dan calidez y durabilidad a cada espacio.",
    datos: [["Enfoque", "Mobiliario eficiente y selección de materiales"], ["Materiales", "Madera, piedra laminada, enchapes y vidrio"]],
    imagenes: [
      img("interiores", 1, 514, 913, "Cocina con mesón negro y muebles en madera clara"),
      img("interiores", 2, 548, 731, "Barra de cocina en madera y acceso"),
      img("interiores", 3, 548, 731, "Mueble a la medida en madera y negro"),
      img("interiores", 4, 551, 731, "Puerta en madera y baranda de hierro forjado"),
      img("interiores", 5, 620, 822, "Baño con enchape tipo mármol y división en vidrio"),
      img("interiores", 6, 620, 822, "Muro en piedra laminada"),
      img("interiores", 7, 620, 822, "Mesa y muebles en madera con ventanal"),
    ],
  },
  {
    slug: "carpinteria-detalle",
    titulo: "Pérgolas y carpintería de autor",
    tipo: "remodelacion",
    categoria: "Carpintería y detalle",
    estado: "Ejecutado",
    resumen: "Pérgolas geométricas en madera y metal, cubiertas traslúcidas para aprovechar la luz y piezas esculpidas como lavamanos y enchapes en madera.",
    datos: [["Elementos", "Pérgolas, celosías, lavamanos esculpidos"], ["Materiales", "Madera, acero, policarbonato"]],
    imagenes: [
      img("carpinteria-detalle", 1, 551, 731, "Pérgola en madera con celosía metálica"),
      img("carpinteria-detalle", 2, 551, 731, "Montaje de pérgola en madera y teja traslúcida"),
      img("carpinteria-detalle", 3, 551, 731, "Pérgola metálica con cubierta traslúcida"),
      img("carpinteria-detalle", 4, 548, 731, "Lavamanos esculpido con enchape en madera"),
    ],
  },
  {
    slug: "obra-en-altura",
    titulo: "Estructuras en altura y cubiertas",
    tipo: "obra",
    categoria: "Obra civil",
    estado: "Ejecutado",
    resumen: "Montaje de cubiertas complejas y estructuras metálicas elevadas, con andamios certificados, equipos de carga y protección de obra en cada etapa.",
    datos: [["Trabajos", "Cubiertas traslúcidas, estructuras metálicas, cerramientos"], ["Seguridad", "Trabajo en alturas con protección de obra"]],
    imagenes: [
      img("obra-en-altura", 1, 1280, 720, "Estructura de concreto en segundo nivel con montaje de cubierta"),
      img("obra-en-altura", 2, 617, 822, "Cubierta curva traslúcida sobre patio interior"),
      img("obra-en-altura", 3, 617, 822, "Andamios y cerramiento en altura"),
      img("obra-en-altura", 4, 617, 822, "Adecuación interior de local"),
      img("obra-en-altura", 5, 551, 731, "Fachada en ladrillo con cubierta metálica"),
      img("obra-en-altura", 6, 617, 822, "Cubierta traslúcida en policarbonato"),
    ],
  },
  {
    slug: "cimentacion",
    titulo: "Cimentación y obra gris",
    tipo: "obra",
    categoria: "Obra civil",
    estado: "Ejecutado",
    resumen: "Movimiento de tierras con maquinaria propia, muros de contención, cimentación y mampostería en terrenos difíciles.",
    datos: [["Maquinaria", "Retroexcavadora y miniexcavadora"], ["Trabajos", "Cimentación, contención, mampostería, pañetes"]],
    imagenes: [
      img("cimentacion", 1, 617, 822, "Excavación con miniexcavadora"),
      img("cimentacion", 2, 620, 822, "Muro de contención y cimentación en terreno inclinado"),
      img("cimentacion", 3, 617, 822, "Pañete y estuco en altura con andamio"),
      img("cimentacion", 4, 617, 822, "Levantamiento de muro en ladrillo"),
      img("cimentacion", 5, 973, 731, "Adecuación del terreno con retroexcavadora"),
      img("cimentacion", 6, 1600, 900, "Movimiento de tierra en lote con bosque"),
    ],
  },
  {
    slug: "complejo-playa",
    titulo: "Complejo turístico frente al mar",
    tipo: "obra",
    categoria: "Arquitectura y urbanismo",
    estado: "Render conceptual",
    resumen: "Propuesta de complejo recreativo de playa con cubiertas orgánicas en madera, senderos elevados, muelle y zonas de descanso integradas al paisaje.",
    datos: [["Tipo", "Proyecto turístico"], ["Entregables", "Implantación, renders diurnos y nocturnos"]],
    imagenes: [
      img("complejo-playa", 1, 1600, 910, "Vista aérea nocturna del complejo con el muelle iluminado"),
      img("complejo-playa", 2, 1600, 910, "Vista aérea diurna del complejo y la bahía"),
      img("complejo-playa", 3, 1600, 939, "Implantación general entre la montaña y la playa"),
      img("complejo-playa", 4, 1536, 1024, "Cabañas y sendero curvo sobre la arena"),
      img("complejo-playa", 5, 1600, 888, "Terraza principal al atardecer"),
      img("complejo-playa", 6, 1600, 900, "Zona de descanso con camastros y deck"),
      img("complejo-playa", 7, 1034, 612, "Modelo del pabellón central con cubierta tensada"),
    ],
  },
  {
    slug: "casa-campestre",
    titulo: "Casas campestres Lote 82B",
    tipo: "obra",
    categoria: "Vivienda campestre",
    estado: "Diseño",
    resumen: "Dos viviendas gemelas en condominio campestre, con estructura elevada, fachadas en vidrio y piedra, y balcones perimetrales.",
    datos: [["Área del lote", "1.000 m²"], ["Área construida", "175,48 m²"], ["Índice de ocupación", "18 %"], ["Normativa", "NSR-10 y distancias de seguridad a redes"]],
    imagenes: [
      img("casa-campestre", 1, 1107, 802, "Render de la vivienda con fachada en piedra y vidrio"),
      img("casa-campestre", 2, 1111, 802, "Vista posterior con balcones y estructura elevada"),
      img("casa-campestre", 3, 988, 802, "Fachada lateral con celosía"),
      img("casa-campestre", 4, 1155, 802, "Vista general de la vivienda sobre columnas"),
    ],
    plano: img("casa-campestre", "plano", 2000, 1607, "Implantación arquitectónica del Lote 82B con cuadro de áreas"),
    recorridos: [1],
  },
  {
    slug: "apartamento",
    titulo: "Apartamento de dos habitaciones",
    tipo: "interior",
    categoria: "Diseño interior",
    estado: "Diseño",
    resumen: "Distribución de apartamento con sala, comedor, cocina con barra, dos habitaciones y baño, presentada en planta y en vistas isométricas.",
    datos: [["Espacios", "Sala, comedor, cocina, 2 habitaciones, baño"], ["Entregables", "Planta, isométricos y recorrido 3D"]],
    imagenes: [img("apartamento", 1, 2000, 1413, "Planta y vistas isométricas del apartamento amoblado")],
    recorridos: [2, 3],
  },
  {
    slug: "banos",
    titulo: "Baños contemporáneos",
    tipo: "espacio",
    categoria: "Remodelación",
    estado: "Render conceptual",
    resumen: "Baños en tonos tierra con muebles flotantes, divisiones en vidrio, iluminación indirecta y lavamanos de sobreponer.",
    datos: [["Materiales", "Porcelanato, vidrio templado, madera"], ["Estilo", "Contemporáneo"]],
    imagenes: [
      img("banos", 1, 1450, 1600, "Baño con mueble flotante y ducha en vidrio"),
      img("banos", 2, 1096, 768, "Baño con panel de madera y luz cálida"),
      img("banos", 3, 824, 768, "Baño con lámparas colgantes y espejo"),
    ],
  },
  {
    slug: "mobiliario",
    titulo: "Mobiliario y detalles a la medida",
    tipo: "interior",
    categoria: "Diseño interior",
    estado: "Ejecutado",
    resumen: "Piezas de mobiliario y decoración con mosaicos, esterilla y textiles de color, pensadas para dar carácter a cada espacio.",
    datos: [["Piezas", "Mesas, sillas y rincones de lectura"], ["Técnicas", "Mosaico, esterilla, madera"]],
    imagenes: [
      img("mobiliario", 1, 1200, 1600, "Rincón de lectura con silla de madera y textiles de rayas"),
      img("mobiliario", 2, 1200, 1600, "Mesa con mosaico en espiral de colores"),
      img("mobiliario", 3, 1200, 1600, "Silla con respaldo en esterilla y cojín de mosaico"),
    ],
  },
];

export const RECORRIDOS = [
  { n: 1, titulo: "Vivienda campestre, exterior" },
  { n: 2, titulo: "Apartamento, recorrido en planta" },
  { n: 3, titulo: "Apartamento en dos niveles" },
  { n: 4, titulo: "Vivienda en madera con doble altura" },
];
