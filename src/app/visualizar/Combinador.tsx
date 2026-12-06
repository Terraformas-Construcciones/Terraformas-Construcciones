"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ACABADOS, ESPACIOS, pintar, prepararEspacio, type Preparado, type Zona } from "@/lib/combinador";
import { marcarVisualizador } from "@/lib/comportamiento";
import type { Tipo } from "@/lib/scoring";

const TIPO_COTIZACION: Record<string, Tipo> = { cocina: "espacio", bano: "espacio", comedor: "interior", fachada: "remodelacion" };
const nombreAcabado = (z: Zona, c: string | null | undefined) => (ACABADOS[z.tipo].find((a) => a[1] === (c ?? null)) ?? ["Original"])[0];

export function Combinador() {
  const [idx, setIdx] = useState(0);
  const [seleccion, setSeleccion] = useState<Record<string, Record<string, string | null>>>({});
  const [original, setOriginal] = useState(false);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const lienzo = useRef<HTMLCanvasElement>(null);
  const cache = useRef<Record<string, Preparado>>({});
  const espacio = ESPACIOS[idx];
  const sel = useMemo(() => seleccion[espacio.id] ?? {}, [seleccion, espacio.id]);

  useEffect(() => {
    let vivo = true;
    const dibujar = async () => {
      try {
        if (!cache.current[espacio.id]) {
          setEstado("cargando");
          cache.current[espacio.id] = await prepararEspacio(espacio, "/combinador/");
        }
        if (vivo && lienzo.current) { pintar(lienzo.current, cache.current[espacio.id], original ? {} : sel); setEstado("listo"); }
      } catch {
        if (vivo) setEstado("error");
      }
    };
    dibujar();
    return () => { vivo = false; };
  }, [espacio, sel, original]);

  const elegir = (zona: string, color: string | null) => {
    setOriginal(false);
    setSeleccion((s) => ({ ...s, [espacio.id]: { ...(s[espacio.id] ?? {}), [zona]: color } }));
  };
  const resumen = espacio.zonas.filter((z) => sel[z.id]).map((z) => `${z.nombre.toLowerCase()} ${nombreAcabado(z, sel[z.id]).toLowerCase()}`);
  const referencia = `${espacio.nombre}: ${resumen.length ? resumen.join(", ") : "acabados originales"}`.slice(0, 120);

  return (
    <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", alignItems: "start" }}>
      <div>
        <div className="chips" role="group" aria-label="Espacio" style={{ marginBottom: 12 }}>
          {ESPACIOS.map((e, i) => (
            <button key={e.id} type="button" className="chip" aria-pressed={i === idx} onClick={() => { setIdx(i); setOriginal(false); }}>{e.nombre}</button>
          ))}
        </div>
        <div style={{ position: "relative" }}>
          <canvas ref={lienzo} role="img" aria-label={`${espacio.nombre} con los acabados elegidos`} style={{ width: "100%", display: "block", borderRadius: "var(--r)", background: "var(--stone)", minHeight: 240 }} />
          {estado !== "listo" && <p className={estado === "error" ? "err" : "small mut"} style={{ position: "absolute", left: 14, bottom: 10, margin: 0 }}>{estado === "error" ? "No se pudo cargar la foto." : "Cargando foto…"}</p>}
        </div>
        <p style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <button type="button" className="chip" aria-pressed={original} onClick={() => setOriginal((o) => !o)}>{original ? "Ver mi combinación" : "Ver foto original"}</button>
          <span className="small mut">{original ? "Mostrando la foto original." : resumen.length ? `${referencia}.` : "Elige acabados en el panel."}</span>
        </p>
      </div>
      <div className="panel" style={{ display: "grid", gap: 16 }}>
        {espacio.zonas.map((z) => (
          <div key={z.id}>
            <span className="small mut" style={{ display: "flex", justifyContent: "space-between" }}>{z.nombre}<b style={{ color: "var(--ink)" }}>{nombreAcabado(z, sel[z.id])}</b></span>
            <div className="chips" style={{ marginTop: 6 }}>
              {ACABADOS[z.tipo].map(([n, c]) => (
                <button key={n} type="button" title={n} aria-label={n} aria-pressed={(sel[z.id] ?? null) === c} onClick={() => elegir(z.id, c)}
                  style={{ width: 44, height: 44, borderRadius: 10, cursor: "pointer", border: (sel[z.id] ?? null) === c ? "2px solid var(--ink)" : "1px solid var(--line)",
                    background: c ?? "repeating-linear-gradient(135deg,#fff 0 6px,#e9e2d9 6px 12px)" }} />
              ))}
            </div>
          </div>
        ))}
        <Link className="btn" href={`/cotizar?tipo=${TIPO_COTIZACION[espacio.id]}&ref=${encodeURIComponent(referencia)}`} onClick={() => marcarVisualizador()}>Pedir asesoría con esta combinación</Link>
        <p className="small mut" style={{ margin: 0 }}>Simulación sobre una foto real de Terraformas. Los bordes son aproximados y los materiales definitivos se eligen con el diseñador.</p>
      </div>
    </div>
  );
}
