import type { Metadata } from "next";
import { RECORRIDOS } from "@/data/proyectos";

export const metadata: Metadata = { title: "Recorridos 3D" };

export default function Recorridos() {
  return (
    <section className="band">
      <div className="wrap">
        <h2>Recorridos 3D</h2>
        <p className="mut">Videos de modelos tridimensionales de nuestros diseños. Los videos cargan solo cuando los reproduces.</p>
        <div className="grid">
          {RECORRIDOS.map((r) => (
            <figure key={r.n} style={{ margin: 0 }}>
              <video src={`/recorridos/recorrido-${r.n}.mp4`} poster={`/recorridos/recorrido-${r.n}.webp`} controls preload="none" playsInline style={{ width: "100%", borderRadius: 6, background: "#000" }} />
              <figcaption><b>{r.titulo}</b></figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
