import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { supabaseUsuario } from "@/lib/supabase/server";
import { PLAZOS, TIPOS, type Plazo, type Tipo } from "@/lib/scoring";
import { cambiarEtapa, salir } from "./actions";
import { ETAPAS, MOTIVOS } from "./etapas";

export const metadata: Metadata = { title: "Panel comercial", robots: { index: false } };

type Lead = { id: string; created_at: string; nombre: string; celular: string; tipo: Tipo; area: number; ciudad: string; plazo: Plazo; presupuesto: string; puntaje: number; segmento: string; etapa: string; pidio_visita: boolean; valor_estimado: number | null };

const hace = (iso: string) => {
  const h = (Date.now() - new Date(iso).getTime()) / 36e5;
  return h < 1 ? `${Math.round(h * 60)} min` : h < 48 ? `${Math.round(h)} h` : `${Math.round(h / 24)} d`;
};

const AVISOS: Record<string, string> = {
  motivo: "Para marcar una oportunidad como Perdido elige también el motivo.",
  datos: "No entendimos el cambio. Recarga la página e intenta de nuevo.",
  guardar: "No pudimos guardar el cambio. Puede que no tengas permiso sobre ese prospecto.",
};

async function Bandeja({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { error: aviso, ok } = await searchParams;
  const supabase = await supabaseUsuario();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) redirect("/login");
  const { data: perfil } = await supabase.from("profiles").select("nombre,rol").eq("id", claims.claims.sub).maybeSingle();
  if (!perfil) return <p className="err">Tu usuario no tiene un rol asignado. Pide al administrador que cree tu perfil.</p>;

  const { data, error } = await supabase
    .from("leads")
    .select("id,created_at,nombre,celular,tipo,area,ciudad,plazo,presupuesto,puntaje,segmento,etapa,pidio_visita,valor_estimado")
    .order("puntaje", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) return <p className="err">No pudimos cargar los prospectos.</p>;
  const todos = (data ?? []) as Lead[];
  const leads = todos.filter((l) => l.etapa !== "Ganado" && l.etapa !== "Perdido");
  const calificados = todos.filter((l) => l.segmento === "A" || l.segmento === "B").length;
  const enCotizacion = todos.filter((l) => l.etapa === "Cotización" || l.etapa === "Negociación").reduce((s, l) => s + (l.valor_estimado ?? 0), 0);
  const ganados = todos.filter((l) => l.etapa === "Ganado").length;
  const kpis: [string, string][] = [
    [String(todos.length), "prospectos"],
    [`${todos.length ? Math.round((calificados * 100) / todos.length) : 0} %`, "calificados, segmentos A y B"],
    [`$${enCotizacion.toLocaleString("es-CO")} M`, "en cotización y negociación"],
    [String(ganados), "proyectos ganados"],
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <p className="mut small" style={{ margin: 0 }}>Sesión de {perfil.nombre || "usuario"} · rol {perfil.rol}. Ves {leads.length} oportunidades abiertas.</p>
        <form action={salir}><button className="btn ghost">Cerrar sesión</button></form>
      </div>
      {aviso && AVISOS[aviso] && <p className="err" role="alert">{AVISOS[aviso]}</p>}
      {ok && <p role="status" style={{ color: "var(--ok)" }}>Cambio guardado.</p>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(10em,1fr))", gap: 14, margin: "16px 0 24px" }}>
        {kpis.map(([v, t]) => <div key={t} style={{ borderTop: "3px solid var(--rojo)", paddingTop: 8 }}><b style={{ fontSize: 28, fontFamily: "var(--font-titulo)" }}>{v}</b><br /><span className="small mut">{t}</span></div>)}
      </div>
      <div className="scroll">
        <table>
          <thead><tr><th>Prospecto</th><th>Proyecto</th><th>Ciudad</th><th>Puntaje</th><th>Recibido</th><th>Etapa</th></tr></thead>
          <tbody>
            {leads.map((l) => (
              <tr key={l.id}>
                <td><b>{l.nombre}</b><br /><span className="small mut">{l.celular}{l.pidio_visita ? " · pidió visita" : ""}</span></td>
                <td>{TIPOS[l.tipo]}<br /><span className="small mut">{l.area} m² · {l.presupuesto} · {PLAZOS[l.plazo]}</span></td>
                <td>{l.ciudad}</td>
                <td style={{ whiteSpace: "nowrap" }}><b>{l.puntaje}</b> <span className={`seg s${l.segmento}`}>{l.segmento}</span></td>
                <td style={{ whiteSpace: "nowrap" }}>{hace(l.created_at)}</td>
                <td>
                  <form action={cambiarEtapa} style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <input type="hidden" name="id" value={l.id} />
                    <select name="etapa" defaultValue={l.etapa} aria-label={`Etapa de ${l.nombre}`}>{ETAPAS.map((e) => <option key={e}>{e}</option>)}</select>
                    <select name="motivo" defaultValue="" aria-label="Motivo si se pierde">
                      <option value="">Motivo si se pierde</option>
                      {MOTIVOS.map((m) => <option key={m}>{m}</option>)}
                    </select>
                    <button className="btn ghost">Guardar</button>
                  </form>
                </td>
              </tr>
            ))}
            {!leads.length && <tr><td colSpan={6} className="mut">No hay oportunidades abiertas.</td></tr>}
          </tbody>
        </table>
      </div>
      <h3 style={{ marginTop: 28 }}>Oportunidades por etapa</h3>
      <div className="scroll">
        <div style={{ display: "grid", gridAutoFlow: "column", gridAutoColumns: "minmax(190px,1fr)", gap: 12 }}>
          {ETAPAS.map((e) => {
            const col = todos.filter((l) => l.etapa === e);
            return (
              <div key={e} className="panel" style={{ minHeight: 140, padding: 10 }}>
                <b className="small" style={{ display: "flex", justifyContent: "space-between" }}><span>{e}</span><span>{col.length}</span></b>
                {col.slice(0, 30).map((l) => (
                  <div key={l.id} className="card" style={{ padding: "8px 10px", marginTop: 8, fontSize: 14 }}>
                    <b>{l.nombre}</b><br /><span className="small mut">{TIPOS[l.tipo]} · {l.puntaje} pts</span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

export default function Panel({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  return (
    <section className="band">
      <div className="wrap">
        <h2>Bandeja de prospectos</h2>
        <Suspense fallback={<p className="mut">Cargando prospectos…</p>}>
          <Bandeja searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}
