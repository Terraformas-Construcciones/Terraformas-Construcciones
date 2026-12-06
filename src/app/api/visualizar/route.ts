import { NextResponse } from "next/server";
import { MENSAJE_SIN_CONFIGURAR, supabaseConfigurado } from "@/lib/configuracion";
import sharp from "sharp";
import { editor, ESTILOS, type Estilo } from "@/lib/ai/editor";
import { env } from "@/lib/env";
import { esImagenPermitida, hashIp, verificarTurnstile } from "@/lib/seguridad";
import { supabaseServicio } from "@/lib/supabase/server";

const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(req: Request) {
  if (!supabaseConfigurado()) return NextResponse.json({ error: MENSAJE_SIN_CONFIGURAR }, { status: 503 });
  const form = await req.formData().catch(() => null);
  const archivo = form?.get("foto");
  const estilo = String(form?.get("estilo") ?? "") as Estilo;
  if (!(archivo instanceof File) || !(estilo in ESTILOS)) return NextResponse.json({ error: "Falta la foto o el estilo" }, { status: 400 });
  if (archivo.size > MAX_BYTES) return NextResponse.json({ error: "La foto supera 10 MB" }, { status: 413 });
  if (!(await verificarTurnstile(String(form?.get("turnstileToken") ?? "") || undefined, req))) return NextResponse.json({ error: "Verificación fallida" }, { status: 403 });

  const bruto = Buffer.from(await archivo.arrayBuffer());
  if (!esImagenPermitida(bruto)) return NextResponse.json({ error: "Usa una imagen JPG, PNG o WebP" }, { status: 415 });

  // Límite por persona y tope global diario: protegen el presupuesto de IA.
  const db = supabaseServicio();
  const ip = hashIp(req);
  const desde = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const [porIp, total] = await Promise.all([
    db.from("ai_generations").select("id", { count: "exact", head: true }).eq("ip_hash", ip).gte("created_at", desde),
    db.from("ai_generations").select("id", { count: "exact", head: true }).gte("created_at", desde),
  ]);
  // Si no podemos contar el uso, no generamos: sin límite verificado no hay control de gasto.
  if (porIp.error || total.error || porIp.count === null || total.count === null) return NextResponse.json({ error: "No pudimos verificar el límite de uso. Intenta más tarde." }, { status: 503 });
  if ((porIp.count ?? 0) >= env.aiLimitPerIp()) return NextResponse.json({ error: "Llegaste al límite de imágenes de hoy. Pide una asesoría para ver más propuestas." }, { status: 429 });
  if ((total.count ?? 0) >= env.aiDailyMax()) return NextResponse.json({ error: "El visualizador alcanzó su tope diario. Vuelve mañana." }, { status: 503 });

  // Recodificar elimina metadatos EXIF, incluida la ubicación GPS, y limita el tamaño.
  const limpia = await sharp(bruto, { limitInputPixels: 40_000_000 }).rotate().resize(1024, 1024, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 88 }).toBuffer();

  const ed = editor();
  try {
    const salida = await ed.transformar(limpia, estilo);
    await db.from("ai_generations").insert({ ip_hash: ip, estilo, proveedor: ed.nombre, costo_usd: ed.costoPorImagenUsd, ok: true });
    return NextResponse.json({ imagen: `data:image/jpeg;base64,${salida.toString("base64")}`, proveedor: ed.nombre });
  } catch (e) {
    await db.from("ai_generations").insert({ ip_hash: ip, estilo, proveedor: ed.nombre, costo_usd: 0, ok: false });
    console.error("Error del visualizador", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "No pudimos generar la imagen ahora. El resto del sitio sigue funcionando." }, { status: 502 });
  }
}
