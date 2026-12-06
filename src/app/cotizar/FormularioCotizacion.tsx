"use client";
import { useState } from "react";
import { INMUEBLES, PLAZOS, PRESUPUESTOS, TIPOS, rangoReferencia, type Inmueble, type Plazo, type Tipo } from "@/lib/scoring";
import { leerComportamiento } from "@/lib/comportamiento";
import { enlaceWhatsApp } from "@/data/empresa";

type Datos = {
  tipo: Tipo | ""; area: string; ciudad: string; acabado: 0 | 1 | 2; plazo: Plazo | ""; inmueble: Inmueble | "";
  presupuesto: number | "nose" | ""; nombre: string; celular: string; correo: string;
  pidioVisita: boolean; consentimientoDatos: boolean; consentimientoMarketing: boolean; trampa: string;
};
const VACIO: Datos = { tipo: "", area: "", ciudad: "", acabado: 1, plazo: "", inmueble: "", presupuesto: "", nombre: "", celular: "", correo: "", pidioVisita: false, consentimientoDatos: false, consentimientoMarketing: false, trampa: "" };
const millones = (v: number) => `$${v.toLocaleString("es-CO")} M`;

export function FormularioCotizacion({ tipoInicial, referencia }: { tipoInicial?: Tipo; referencia?: string }) {
  const [d, setD] = useState<Datos>({ ...VACIO, tipo: tipoInicial ?? "" });
  const [paso, setPaso] = useState(0);
  const [error, setError] = useState("");
  const [estado, setEstado] = useState<"editando" | "enviando" | "listo">("editando");
  const set = <K extends keyof Datos>(k: K, v: Datos[K]) => setD((x) => ({ ...x, [k]: v }));

  const validar = (): string => [
    () => (d.tipo ? "" : "Elige un tipo de proyecto."),
    () => (d.ciudad.trim().length > 1 && Number(d.area) > 0 ? "" : "Escribe la ciudad y un área mayor a 0."),
    () => (d.plazo && d.inmueble ? "" : "Elige el plazo y la situación del inmueble."),
    () => (d.presupuesto !== "" ? "" : "Elige un rango de inversión."),
    () => (d.nombre.trim().length > 1 && /^3\d{9}$/.test(d.celular.replace(/\D/g, "")) && d.consentimientoDatos ? "" : "Escribe tu nombre, un celular de 10 dígitos y acepta el tratamiento de datos."),
  ][paso]();

  async function siguiente() {
    const e = validar();
    if (e) return setError(e);
    setError("");
    if (paso < 4) return setPaso(paso + 1);
    setEstado("enviando");
    const c = leerComportamiento();
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...d, area: Number(d.area), ...c, referencia: referencia || undefined }),
    });
    if (res.ok) {
      setEstado("listo");
    } else {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "No pudimos enviar tu solicitud.");
      setEstado("editando");
    }
  }

  if (estado === "listo") return <div className="panel"><h3>Recibimos tu solicitud</h3><p>Un asesor de Terraformas te contactará por WhatsApp o llamada.</p><a className="btn" href={enlaceWhatsApp(`Hola, soy ${d.nombre}. Acabo de enviar una solicitud de cotización desde la web.`)} target="_blank" rel="noopener noreferrer">Escribir por WhatsApp ahora</a></div>;

  const rango = d.tipo && Number(d.area) > 0 ? rangoReferencia(d.tipo, Number(d.area), d.acabado) : null;
  const radio = <T extends string | number>(name: string, opciones: [T, string][], actual: T | "", on: (v: T) => void) => (
    <div className="opts">
      {opciones.map(([v, t]) => (
        <label className="opt" key={String(v)}>
          <input type="radio" name={name} checked={actual === v} onChange={() => on(v)} /> {t}
        </label>
      ))}
    </div>
  );

  return (
    <form onSubmit={(e) => { e.preventDefault(); siguiente(); }} noValidate>
      {referencia && <p className="panel small" style={{ padding: "10px 14px" }}>Tu solicitud incluirá: <b>{referencia}</b></p>}
      <p className="small mut">Paso {paso + 1} de 5</p>
      {paso === 0 && <fieldset><legend><h3>¿Qué tipo de proyecto tienes?</h3></legend>{radio("tipo", Object.entries(TIPOS) as [Tipo, string][], d.tipo, (v) => set("tipo", v))}</fieldset>}
      {paso === 1 && (
        <fieldset style={{ display: "grid", gap: 12 }}>
          <legend><h3>¿Dónde y de qué tamaño?</h3></legend>
          <label>Ciudad o municipio<input type="text" value={d.ciudad} onChange={(e) => set("ciudad", e.target.value)} autoComplete="address-level2" /></label>
          <label>Área aproximada en m²<input type="number" inputMode="numeric" min={1} value={d.area} onChange={(e) => set("area", e.target.value)} /></label>
          {radio("acabado", [[0, "Acabado básico"], [1, "Acabado medio"], [2, "Acabado alto"]] as [0 | 1 | 2, string][], d.acabado, (v) => set("acabado", v))}
          {rango && <div className="panel"><span className="small">Rango de referencia</span><h3 style={{ margin: 0 }}>{millones(rango[0])} a {millones(rango[1])}</h3><span className="small">Tarifas de ejemplo. El valor real sale de la visita técnica.</span></div>}
        </fieldset>
      )}
      {paso === 2 && (
        <fieldset><legend><h3>¿Para cuándo y en qué situación está el inmueble?</h3></legend>
          {radio("plazo", Object.entries(PLAZOS) as [Plazo, string][], d.plazo, (v) => set("plazo", v))}
          <p />
          {radio("inmueble", Object.entries(INMUEBLES) as [Inmueble, string][], d.inmueble, (v) => set("inmueble", v))}
        </fieldset>
      )}
      {paso === 3 && d.tipo && (
        <fieldset><legend><h3>¿Cuánto piensas invertir?</h3></legend>
          {radio<number | "nose">("presupuesto", [...PRESUPUESTOS[d.tipo].map((t, i) => [i, t] as [number, string]), ["nose", "Todavía no lo sé"]], d.presupuesto, (v) => set("presupuesto", v))}
        </fieldset>
      )}
      {paso === 4 && (
        <fieldset style={{ display: "grid", gap: 12 }}>
          <legend><h3>¿Cómo te contactamos?</h3></legend>
          <label>Nombre<input type="text" value={d.nombre} onChange={(e) => set("nombre", e.target.value)} autoComplete="name" /></label>
          <label>Celular<input type="tel" value={d.celular} onChange={(e) => set("celular", e.target.value)} autoComplete="tel" placeholder="300 000 0000" /></label>
          <label>Correo (opcional)<input type="email" value={d.correo} onChange={(e) => set("correo", e.target.value)} autoComplete="email" /></label>
          <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999 }} value={d.trampa} onChange={(e) => set("trampa", e.target.value)} />
          <label className="opt"><input type="checkbox" checked={d.pidioVisita} onChange={(e) => set("pidioVisita", e.target.checked)} /> Quiero agendar una visita técnica</label>
          <label className="opt"><input type="checkbox" checked={d.consentimientoDatos} onChange={(e) => set("consentimientoDatos", e.target.checked)} /> Autorizo el tratamiento de mis datos para responder esta solicitud</label>
          <label className="opt"><input type="checkbox" checked={d.consentimientoMarketing} onChange={(e) => set("consentimientoMarketing", e.target.checked)} /> Acepto recibir ideas y novedades (opcional)</label>
        </fieldset>
      )}
      <p className="err" role="alert">{error}</p>
      <p style={{ display: "flex", justifyContent: "space-between" }}>
        <button type="button" className="btn ghost" onClick={() => setPaso(Math.max(0, paso - 1))} style={{ visibility: paso ? "visible" : "hidden" }}>Atrás</button>
        <button className="btn" disabled={estado === "enviando"}>{paso === 4 ? (estado === "enviando" ? "Enviando…" : "Enviar solicitud") : "Siguiente"}</button>
      </p>
    </form>
  );
}
