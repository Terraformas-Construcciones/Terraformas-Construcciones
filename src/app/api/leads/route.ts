import { NextResponse } from "next/server";
import { MENSAJE_SIN_CONFIGURAR, supabaseConfigurado } from "@/lib/configuracion";
import { z } from "zod";
import { calcularPuntaje, rangoReferencia, INMUEBLES, PLAZOS, PRESUPUESTOS, TIPOS, type Tipo } from "@/lib/scoring";
import { supabaseServicio } from "@/lib/supabase/server";
import { verificarTurnstile } from "@/lib/seguridad";

const POLITICA_VERSION = "2026-12";

const Solicitud = z.object({
  tipo: z.enum(Object.keys(TIPOS) as [Tipo, ...Tipo[]]),
  area: z.number().positive().max(20000),
  ciudad: z.string().trim().min(2).max(60),
  acabado: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  plazo: z.enum(Object.keys(PLAZOS) as [keyof typeof PLAZOS, ...(keyof typeof PLAZOS)[]]),
  inmueble: z.enum(Object.keys(INMUEBLES) as [keyof typeof INMUEBLES, ...(keyof typeof INMUEBLES)[]]),
  presupuesto: z.union([z.literal("nose"), z.number().int().min(0).max(3)]),
  nombre: z.string().trim().min(2).max(80),
  celular: z.string().transform((s) => s.replace(/\D/g, "")).pipe(z.string().regex(/^3\d{9}$/)),
  correo: z.union([z.literal(""), z.email().max(120)]).optional(),
  estilo: z.string().max(30).optional(),
  referencia: z.string().max(120).optional(),
  pidioVisita: z.boolean(),
  consentimientoDatos: z.literal(true),
  consentimientoMarketing: z.boolean(),
  // Señales de comportamiento que manda el navegador. Solo afectan la prioridad, nunca el acceso.
  usoVisualizador: z.boolean(),
  proyectosVistos: z.number().int().min(0).max(100),
  volvioOtroDia: z.boolean(),
  turnstileToken: z.string().optional(),
  utm: z.record(z.string(), z.string().max(100)).optional(),
  trampa: z.string().max(0).optional(), // campo oculto: si un bot lo llena, se rechaza
});

export async function POST(req: Request) {
  if (!supabaseConfigurado()) return NextResponse.json({ error: MENSAJE_SIN_CONFIGURAR }, { status: 503 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }
  const p = Solicitud.safeParse(body);
  if (!p.success) return NextResponse.json({ error: "Revisa los datos del formulario", detalle: z.flattenError(p.error).fieldErrors }, { status: 422 });
  const d = p.data;
  if (!(await verificarTurnstile(d.turnstileToken, req))) return NextResponse.json({ error: "No pudimos verificar que no eres un robot" }, { status: 403 });

  const r = calcularPuntaje({ ...d, respondioContacto: false });
  const rango = rangoReferencia(d.tipo, d.area, d.acabado);
  const presupuestoTexto = d.presupuesto === "nose" ? "No sabe" : PRESUPUESTOS[d.tipo][d.presupuesto];

  const { error } = await supabaseServicio().from("leads").insert({
    nombre: d.nombre,
    celular: d.celular,
    correo: d.correo || null,
    tipo: d.tipo,
    area: d.area,
    ciudad: d.ciudad,
    plazo: d.plazo,
    inmueble: d.inmueble,
    presupuesto: presupuestoTexto,
    acabado: d.acabado,
    estilo: d.estilo || null,
    referencia: d.referencia || null,
    pidio_visita: d.pidioVisita,
    consentimiento_datos: true,
    consentimiento_marketing: d.consentimientoMarketing,
    politica_version: POLITICA_VERSION,
    puntaje: r.puntaje,
    segmento: r.segmento,
    desglose: r.desglose,
    valor_estimado: rango ? Math.round((rango[0] + rango[1]) / 2) : null,
    etapa: r.segmento === "A" || r.segmento === "B" ? "Calificado" : "Nuevo",
    fuente: "web",
    utm: d.utm ?? null,
  });
  if (error) {
    console.error("Error al guardar prospecto", error.code);
    return NextResponse.json({ error: "No pudimos guardar tu solicitud. Intenta de nuevo." }, { status: 500 });
  }
  // Aquí se conectan las notificaciones (correo al asesor, WhatsApp) sin bloquear la respuesta.
  return NextResponse.json({ ok: true, segmento: r.segmento });
}
