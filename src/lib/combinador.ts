// Combinador de acabados sobre fotos reales (ver también /public/combinador).
// Cada espacio es una foto con zonas marcadas a mano (polígonos en coordenadas de la cuadrícula `g`).
// Al elegir un acabado, los píxeles de la zona toman el color nuevo pero conservan la luz y la textura
// de la foto: se multiplica el color elegido por la luminancia relativa de cada píxel.
// Para mejorar los bordes, reemplaza los polígonos por una máscara exportada desde SketchUp o Enscape.

type Punto = [number, number];
export type TipoZona = "piso" | "muebles" | "meson" | "pared" | "muro";
export type Zona = { id: string; nombre: string; tipo: TipoZona; poli: Punto[][]; huecos?: Punto[][] };
export type Espacio = { id: string; nombre: string; img: string; g: [number, number]; zonas: Zona[] };
export type Preparado = { espacio: Espacio; W: number; H: number; base: ImageData; zonas: (Zona & { mascara: Uint8Array; media: number })[] };
export const ESPACIOS: Espacio[] = [
  {
    id: "cocina", nombre: "Cocina", img: "cocina.webp", g: [506, 900],
    zonas: [
      { id: "muebles", nombre: "Muebles", tipo: "muebles", poli: [[[35,556],[160,560],[395,600],[395,815],[360,832],[165,790],[35,755]], [[100,270],[155,268],[305,302],[305,408],[100,378]]] },
      { id: "meson", nombre: "Mesón y salpicadero", tipo: "meson", poli: [[[5,545],[100,522],[100,400],[270,405],[270,478],[338,490],[338,505],[300,516],[232,540],[410,566],[380,612],[5,556]]] },
      { id: "piso", nombre: "Piso", tipo: "piso", poli: [[[0,742],[35,755],[165,790],[360,832],[395,815],[400,640],[470,650],[506,650],[506,900],[0,900]]] },
    ],
  },
  {
    id: "bano", nombre: "Baño", img: "bano.webp", g: [815, 900],
    zonas: [
      { id: "paredes", nombre: "Enchape de paredes", tipo: "pared", poli: [[[0,0],[215,170],[215,660],[60,760],[0,800]], [[215,170],[420,170],[420,660],[215,660]], [[420,270],[600,270],[600,660],[420,660]], [[600,150],[815,10],[815,870],[640,700],[600,660]]],
        huecos: [[[420,505],[620,505],[620,572],[420,572]], [[535,280],[600,280],[600,340],[535,340]], [[60,482],[105,482],[105,552],[60,552]], [[50,600],[295,600],[295,640],[250,720],[200,762],[120,762],[55,740]]] },
      { id: "piso", nombre: "Piso", tipo: "piso", poli: [[[0,900],[0,800],[60,760],[215,662],[600,662],[640,700],[815,872],[815,900]]],
        huecos: [[[50,600],[295,600],[295,640],[250,720],[200,762],[120,762],[55,740]]] },
      { id: "mueble", nombre: "Mueble de lavamanos", tipo: "muebles", poli: [[[418,512],[617,512],[617,568],[418,568]]] },
    ],
  },
  {
    id: "comedor", nombre: "Comedor", img: "comedor.webp", g: [678, 900],
    zonas: [
      { id: "mueble", nombre: "Mueble en madera", tipo: "muebles", poli: [[[398,395],[450,415],[450,160],[668,150],[665,605],[520,638],[452,586],[398,548]]] },
      { id: "mesa", nombre: "Superficie de la mesa", tipo: "meson", poli: [[[115,378],[250,375],[368,420],[365,446],[195,470],[115,392]]] },
      { id: "piso", nombre: "Piso", tipo: "piso", poli: [[[0,470],[145,470],[355,520],[395,610],[520,642],[640,615],[678,612],[678,900],[0,900]]],
        huecos: [[[470,700],[490,686],[560,684],[582,700],[578,760],[560,848],[500,852],[478,800]], [[412,722],[440,708],[468,718],[470,780],[420,786]]] },
    ],
  },
  {
    id: "fachada", nombre: "Fachada", img: "fachada.webp", g: [900, 652],
    zonas: [
      { id: "muro", nombre: "Muro principal", tipo: "muro", poli: [[[598,62],[712,140],[702,148],[702,345],[702,500],[600,492]]] },
      { id: "lateral", nombre: "Muro lateral", tipo: "pared", poli: [[[700,342],[752,342],[752,446],[700,446]]] },
    ],
  },
];

// Acabados por tipo de superficie. `null` = dejar la foto original.
export const ACABADOS: Record<TipoZona, [string, string | null][]> = {
  piso: [["Original", null], ["Roble claro", "#c9a27a"], ["Nogal", "#6b4a32"], ["Gris cemento", "#9a9690"], ["Porcelanato blanco", "#e8e4de"], ["Terracota", "#b5643f"], ["Mármol beige", "#d8cdbd"]],
  muebles: [["Original", null], ["Blanco mate", "#f1efea"], ["Roble natural", "#b88a5a"], ["Nogal", "#5c3d2a"], ["Grafito", "#4a4b4f"], ["Verde salvia", "#8a9a83"], ["Azul petróleo", "#2f4f5a"]],
  meson: [["Original", null], ["Granito negro", "#1f1f21"], ["Cuarzo blanco", "#ecebe7"], ["Concreto", "#8e8c88"], ["Madera", "#9b6b45"], ["Mármol gris", "#b8b6b2"]],
  pared: [["Original", null], ["Arena", "#e6dccd"], ["Blanco", "#f3f1ec"], ["Gris piedra", "#b9b3aa"], ["Verde salvia", "#a9b5a0"], ["Terracota suave", "#d4a58c"], ["Azul niebla", "#b9c6cf"]],
  muro: [["Original", null], ["Madera", "#8a5a3a"], ["Blanco", "#eeeae4"], ["Gris oscuro", "#4a4a4d"], ["Ladrillo", "#9b4a32"], ["Arena", "#d9cbb4"]],
};

const lum = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const hexRgb = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// Prepara un espacio: dibuja la foto, crea la máscara de cada zona y calcula su luminancia media.
export async function prepararEspacio(espacio: Espacio, srcBase: string): Promise<Preparado> {
  const img = new Image();
  img.decoding = "async";
  img.src = srcBase + espacio.img;
  await img.decode();
  const W = img.naturalWidth, H = img.naturalHeight;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const base = ctx.getImageData(0, 0, W, H);
  const sx = W / espacio.g[0], sy = H / espacio.g[1];
  const zonas = espacio.zonas.map((z) => {
    const m = document.createElement("canvas");
    m.width = W; m.height = H;
    const mc = m.getContext("2d", { willReadFrequently: true })!;
    if ("filter" in mc) mc.filter = "blur(1.5px)"; // bordes suaves donde el navegador lo permite
    const trazar = (polis: Punto[][]) => {
      mc.beginPath();
      for (const p of polis) { p.forEach(([x, y], i) => (i ? mc.lineTo(x * sx, y * sy) : mc.moveTo(x * sx, y * sy))); mc.closePath(); }
      mc.fill();
    };
    mc.fillStyle = "#000";
    trazar(z.poli);
    if (z.huecos) { mc.globalCompositeOperation = "destination-out"; trazar(z.huecos); mc.globalCompositeOperation = "source-over"; }
    const a = mc.getImageData(0, 0, W, H).data;
    const mascara = new Uint8Array(W * H);
    let suma = 0, peso = 0;
    for (let i = 0, p = 0; p < mascara.length; p++, i += 4) {
      const al = a[i + 3];
      mascara[p] = al;
      if (al > 128) { suma += lum(base.data[i], base.data[i + 1], base.data[i + 2]); peso++; }
    }
    return { ...z, mascara, media: Math.max(1, suma / Math.max(1, peso)) };
  });
  return { espacio, W, H, base, zonas };
}

// Pinta el espacio con los acabados elegidos: { zonaId: "#rrggbb" | null }.
export function pintar(canvas: HTMLCanvasElement, prep: Preparado, eleccion: Record<string, string | null>) {
  const { W, H, base, zonas } = prep;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const out = new ImageData(new Uint8ClampedArray(base.data), W, H);
  const d = out.data, b = base.data;
  for (const z of zonas) {
    const color = eleccion[z.id];
    if (!color) continue;
    const [tr, tg, tb] = hexRgb(color);
    for (let p = 0, i = 0; p < z.mascara.length; p++, i += 4) {
      const al = z.mascara[p];
      if (!al) continue;
      const l0 = lum(b[i], b[i + 1], b[i + 2]);
      // Luminancia relativa del píxel frente a la media de la zona, suavizada para no exagerar el ruido.
      let k = l0 / z.media;
      k = 1 + (Math.min(1.8, Math.max(0.35, k)) - 1) * 0.75;
      let f = al / 255;
      // En zonas claras o medias, los objetos casi negros (patas metálicas, columnas) se respetan.
      if (z.media > 60 && l0 < 40) f *= l0 / 40;
      d[i] = b[i] * (1 - f) + Math.min(255, tr * k) * f;
      d[i + 1] = b[i + 1] * (1 - f) + Math.min(255, tg * k) * f;
      d[i + 2] = b[i + 2] * (1 - f) + Math.min(255, tb * k) * f;
    }
  }
  ctx.putImageData(out, 0, 0);
}
