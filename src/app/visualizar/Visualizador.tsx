"use client";
import { useState } from "react";
import Link from "next/link";
import { marcarVisualizador } from "@/lib/comportamiento";

const ESTILOS = { nordico: "Nórdico", industrial: "Industrial", contemporaneo: "Contemporáneo", mediterraneo: "Mediterráneo", japandi: "Japandi", clasico: "Clásico" };
type Analisis = { espacio: string; observaciones: string[]; propuesta: { elemento: string; cambio: string }[]; paleta: { nombre: string; hex: string }[]; intervencion: string };

export function Visualizador() {
  const [foto, setFoto] = useState<File | null>(null);
  const [vista, setVista] = useState("");
  const [estilo, setEstilo] = useState<keyof typeof ESTILOS>("japandi");
  const [resultado, setResultado] = useState("");
  const [analisis, setAnalisis] = useState<Analisis | null>(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState<"" | "imagen" | "analisis">("");

  function elegir(f: File | undefined) {
    setError(""); setResultado(""); setAnalisis(null);
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size > 10 * 1024 * 1024) return setError("Usa una imagen JPG, PNG o WebP de hasta 10 MB.");
    setFoto(f);
    setVista(URL.createObjectURL(f));
  }

  async function enviar(ruta: "/api/visualizar" | "/api/analizar") {
    if (!foto) return;
    setCargando(ruta === "/api/visualizar" ? "imagen" : "analisis"); setError("");
    const fd = new FormData();
    fd.set("foto", foto);
    fd.set("estilo", estilo);
    const r = await fetch(ruta, { method: "POST", body: fd });
    const j = await r.json().catch(() => ({}));
    setCargando("");
    if (!r.ok) return setError(j.error ?? "No pudimos procesar la foto.");
    if (ruta === "/api/visualizar") setResultado(j.imagen); else setAnalisis(j as Analisis);
    marcarVisualizador();
  }

  return (
    <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", alignItems: "start" }}>
      <div className="panel" style={{ display: "grid", gap: 12 }}>
        <label className="btn ghost" style={{ justifySelf: "start" }}>
          Elegir foto
          <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => elegir(e.target.files?.[0])} />
        </label>
        <div className="chips" role="radiogroup" aria-label="Estilo">
          {Object.entries(ESTILOS).map(([k, n]) => (
            <button key={k} type="button" className="chip" aria-pressed={estilo === k} onClick={() => setEstilo(k as keyof typeof ESTILOS)}>{n}</button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn" onClick={() => enviar("/api/visualizar")} disabled={!foto || !!cargando}>{cargando === "imagen" ? "Generando…" : "Transformar imagen"}</button>
          <button className="btn ghost" onClick={() => enviar("/api/analizar")} disabled={!foto || !!cargando}>{cargando === "analisis" ? "Analizando…" : "Analizar con IA"}</button>
        </div>
        <p className="err" role="alert">{error}</p>
        <p className="small mut" style={{ margin: 0 }}>Imagen y análisis ilustrativos: no son un diseño técnico ni un presupuesto. La foto se envía a Google para el análisis y no se guarda en nuestra base de datos.</p>
      </div>
      <div style={{ display: "grid", gap: 12 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {vista && <img src={vista} alt="Tu foto" style={{ width: "100%", borderRadius: 6 }} />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {resultado && <img src={resultado} alt={`Tu espacio en estilo ${ESTILOS[estilo]}`} style={{ width: "100%", borderRadius: 6 }} />}
        {analisis && (
          <div className="panel">
            <h3>{analisis.espacio} en estilo {ESTILOS[estilo]}</h3>
            <ul>{analisis.observaciones.map((t) => <li key={t}>{t}</li>)}</ul>
            <b>Propuesta</b>
            <ul>{analisis.propuesta.map((p) => <li key={p.elemento}><b>{p.elemento}:</b> {p.cambio}</li>)}</ul>
            <div className="chips">{analisis.paleta.map((c) => <span key={c.hex} className="small" style={{ display: "flex", gap: 6, alignItems: "center" }}><i style={{ width: 22, height: 22, background: c.hex, borderRadius: 4, display: "inline-block", border: "1px solid var(--line)" }} />{c.nombre}</span>)}</div>
            <p className="small">Intervención sugerida: <b>{analisis.intervencion}</b></p>
          </div>
        )}
        {(resultado || analisis) && <Link className="btn" href={`/cotizar?tipo=interior&ref=${encodeURIComponent(`Visualizador: estilo ${ESTILOS[estilo]}${analisis ? `, intervención ${analisis.intervencion}` : ""}`)}`}>Pedir asesoría sobre esta propuesta</Link>}
      </div>
    </div>
  );
}
