import "server-only";
import sharp from "sharp";
import { env } from "@/lib/env";

// Adaptador de proveedor: el resto del sistema solo conoce esta interfaz.
// Cambiar de Gemini a otro proveedor (OpenAI, Replicate) es escribir otra implementación.
export interface EditorImagenes {
  nombre: string;
  costoPorImagenUsd: number;
  transformar(imagenJpeg: Buffer, estilo: Estilo): Promise<Buffer>;
}

export const ESTILOS = {
  nordico: { nombre: "Nórdico", tinte: { r: 223, g: 230, b: 234 }, prompt: "Scandinavian style: light oak floors, white and soft grey walls, light textiles, simple wooden furniture, plants" },
  industrial: { nombre: "Industrial", tinte: { r: 120, g: 100, b: 85 }, prompt: "industrial style: exposed brick or concrete walls, microcement floor, black metal fixtures, leather sofa" },
  contemporaneo: { nombre: "Contemporáneo", tinte: { r: 207, g: 211, b: 216 }, prompt: "contemporary style: large format porcelain floor, neutral walls, clean-lined furniture, arc floor lamp" },
  mediterraneo: { nombre: "Mediterráneo", tinte: { r: 217, g: 162, b: 124 }, prompt: "Mediterranean style: terracotta floor tiles, lime-washed white walls, arches, natural linen, blue accents" },
  japandi: { nombre: "Japandi", tinte: { r: 201, g: 183, b: 156 }, prompt: "Japandi style: light wood slats, warm beige walls, low furniture, paper lantern, minimal decor" },
  clasico: { nombre: "Clásico", tinte: { r: 156, g: 107, b: 75 }, prompt: "classic style: wall moldings, dark herringbone wood floor, velvet sofa, brass sconces" },
} as const;
export type Estilo = keyof typeof ESTILOS;

const INSTRUCCION = (e: Estilo) =>
  `Redesign this room photo in ${ESTILOS[e].prompt}. Keep the exact same walls, windows, doors, ceiling height and camera perspective. ` +
  `Only change finishes, colors, furniture and lighting. Photorealistic interior photograph. Do not add text or watermarks.`;

// Proveedor gratuito para el demo: aplica un tinte con sharp. No usa ninguna API externa.
const simulado: EditorImagenes = {
  nombre: "simulado",
  costoPorImagenUsd: 0,
  async transformar(img, estilo) {
    return sharp(img).tint(ESTILOS[estilo].tinte).modulate({ brightness: 1.05 }).jpeg({ quality: 85 }).toBuffer();
  },
};

const gemini: EditorImagenes = {
  nombre: "gemini",
  costoPorImagenUsd: 0.04, // revisar la tarifa vigente en ai.google.dev/pricing
  async transformar(img, estilo) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel()}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": env.geminiKey() },
      body: JSON.stringify({
        contents: [{ parts: [{ text: INSTRUCCION(estilo) }, { inline_data: { mime_type: "image/jpeg", data: img.toString("base64") } }] }],
        generationConfig: { responseModalities: ["IMAGE"] },
      }),
      signal: AbortSignal.timeout(60_000),
    });
    if (!res.ok) throw new Error(`Gemini respondió ${res.status}`);
    const json = (await res.json()) as { candidates?: { content?: { parts?: { inlineData?: { data: string }; inline_data?: { data: string } }[] } }[] };
    const parte = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData || p.inline_data);
    const datos = parte?.inlineData?.data ?? parte?.inline_data?.data;
    if (!datos) throw new Error("Gemini no devolvió imagen");
    return sharp(Buffer.from(datos, "base64")).jpeg({ quality: 85 }).toBuffer();
  },
};

export function editor(): EditorImagenes {
  return env.aiProvider() === "gemini" ? gemini : simulado;
}
