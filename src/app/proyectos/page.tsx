import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PROYECTOS } from "@/data/proyectos";

export const metadata: Metadata = { title: "Proyectos" };

export default function Proyectos() {
  return (
    <section className="band">
      <div className="wrap">
        <p className="mono mut rv">Proyectos</p>
        <h1 className="rv" style={{ ["--i" as string]: 1, maxWidth: "16ch" }}>Renders, diseños y obras de Terraformas</h1>
        <p className="lead rv" style={{ ["--i" as string]: 2, marginBottom: 40 }}>Cada proyecto indica su estado: render conceptual, diseño o ejecutado.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,340px),1fr))", gap: "36px 24px" }}>
          {PROYECTOS.map((p, i) => (
            <Link key={p.slug} href={`/proyectos/${p.slug}`} className="rv" style={{ ["--i" as string]: i, color: "inherit", textDecoration: "none" }}>
              <div className="media" style={{ aspectRatio: "4/3" }}>
                <Image src={p.imagenes[0].src} alt={p.imagenes[0].alt} width={p.imagenes[0].ancho} height={p.imagenes[0].alto} sizes="(max-width:700px) 100vw, 33vw" />
              </div>
              <p className="mono mut" style={{ margin: "12px 0 2px" }}>{p.categoria} · {p.estado}</p>
              <h3 style={{ marginBottom: 4 }}>{p.titulo}</h3>
              <p className="small mut" style={{ margin: 0 }}>{p.imagenes.length} {p.imagenes.length === 1 ? "imagen" : "imágenes"}{p.plano ? " · plano" : ""}{p.recorridos ? " · recorrido 3D" : ""}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
