import { NextResponse } from "next/server";
import { MENSAJE_SIN_CONFIGURAR, supabaseConfigurado } from "@/lib/configuracion";
import sharp from "sharp";
import { z } from "zod";
import { ESTILOS, type Estilo } from "@/lib/ai/editor";
import { env } from "@/lib/env";
import { esImagenPermitida, hashIp } from "@/lib/seguridad";
import { supabaseServicio } from "@/lib/supabase/server";

// Análisis de una foto con un modelo de texto de Gemini. Usa el nivel gratuito de la API de Google
// si GEMINI_API_KEY está configurada. Sin llave, responde 503 y la página oculta la función.
const Respuesta = z.object({
  espacio: z.string().max(60),
  observaciones: z.array(z.string().max(200)).max(4),
  propuesta: z.array(z.object({ elemento: z.string().max(40), cambio: z.string().max(200) })).max(6),
  paleta: z.array(z.object({ nombre: z.string().max(30), hex: z.string().regex(/^#[0-9a-fA-F]{6}$/) })).max(5),
  intervencion: z.enum(["decoración", "acabados", "remodelación"]),
});

export async function POST(req: Request) {
  if (!supabaseConfigurado()) return NextResponse.json({ error: MENSAJE_SIN_CONFIGURAR }, { status: 503 });
  if (!process.env.GEMINI_API_KEY) return NextResponse.json({ error: "El análisis con IA no está activado." }, { status: 503 });
  const form = await req.formData().catch(() => null);
  const archivo = form?.get("foto");
  const estilo = String(form?.get("estilo") ?? "") as Estilo;
  if (!(archivo instanceof File) || !(estilo in ESTILOS) || archivo.size > 10 * 1024 * 1024) return NextResponse.json({ error: "Foto o estilo inválidos" }, { status: 400 });
  const bruto = Buffer.from(await archivo.arrayBuffer());
  if (!esImagenPermitida(bruto)) return NextResponse.json({ error: "Usa una imagen JPG, PNG o WebP" }, { status: 415 });

  const db = supabaseServicio();
  const ip = hashIp(req);
  const desde = new Date(Date.now() - 864e5).toISOString();
  const { count, error: errorConteo } = await db.from("ai_generations").select("id", { count: "exact", head: true }).eq("ip_hash", ip).gte("created_at", desde);
  if (errorConteo || count === null) return NextResponse.json({ error: "No pudimos verificar el límite de uso. Intenta más tarde." }, { status: 503 });
  if ((count ?? 0) >= env.aiLimitPerIp() * 2) return NextResponse.json({ error: "Llegaste al límite de análisis de hoy." }, { status: 429 });

  const foto = await sharp(bruto, { limitInputPixels: 40_000_000 }).rotate().resize(768, 768, { fit: "inside" }).jpeg({ quality: 80 }).toBuffer();
  const instruccion = `Eres diseñador de interiores en Colombia. Analiza la foto y propón cómo llevar el espacio al estilo ${ESTILOS[estilo].nombre}. ` +
    `Devuelve solo JSON con: "espacio" (texto corto), "observaciones" (2 a 3 frases sobre luz, distribución y estado), ` +
    `"propuesta" (4 a 5 objetos {"elemento","cambio"} sobre pared, piso, mobiliario, iluminación y textiles), ` +
    `"paleta" (4 objetos {"nombre","hex"} con hex de 6 dígitos), "intervencion" ("decoración", "acabados" o "remodelación"). Español de Colombia, sin precios ni medidas.`;

  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_TEXT_MODEL || "gemini-flash-latest"}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": env.geminiKey() },
      body: JSON.stringify({
        contents: [{ parts: [{ text: instruccion }, { inline_data: { mime_type: "image/jpeg", data: foto.toString("base64") } }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.6 },
      }),
      signal: AbortSignal.timeout(45_000),
    });
    if (!r.ok) throw new Error(`Gemini ${r.status}`);
    const j = (await r.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const texto = j.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    const datos = Respuesta.parse(JSON.parse(texto));
    await db.from("ai_generations").insert({ ip_hash: ip, estilo, proveedor: "gemini-texto", costo_usd: 0, ok: true });
    return NextResponse.json(datos);
  } catch (e) {
    console.error("Error de análisis", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "No pudimos analizar la foto ahora." }, { status: 502 });
  }
}
