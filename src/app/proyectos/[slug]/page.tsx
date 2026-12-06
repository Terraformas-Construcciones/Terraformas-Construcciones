import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PROYECTOS, RECORRIDOS } from "@/data/proyectos";

export function generateStaticParams() {
  return PROYECTOS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = PROYECTOS.find((x) => x.slug === slug);
  return { title: p?.titulo ?? "Proyecto" };
}

export default async function Proyecto({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = PROYECTOS.find((x) => x.slug === slug);
  if (!p) notFound();
  const [portada, ...resto] = p.imagenes;
  return (
    <section className="band">
      <div className="wrap">
        <p className="small"><Link href="/proyectos">← Proyectos</Link></p>
        <span className="etq">{p.categoria}</span><span className="etq">{p.estado}</span>
        <h1 style={{ marginTop: 10 }}>{p.titulo}</h1>
        <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", alignItems: "start" }}>
          <Image src={portada.src} alt={portada.alt} width={portada.ancho} height={portada.alto} sizes="(max-width:700px) 100vw, 60vw" priority style={{ width: "100%", borderRadius: 6 }} />
          <div>
            <p>{p.resumen}</p>
            <table><tbody>{p.datos.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>
            <p style={{ marginTop: 20 }}><Link className="btn" href={`/cotizar?tipo=${p.tipo}&ref=${encodeURIComponent(`Le interesa un proyecto como ${p.titulo}`)}`}>Quiero un proyecto así</Link></p>
          </div>
        </div>
        {resto.length > 0 && (
          <div className="grid" style={{ marginTop: 24 }}>
            {resto.map((im) => <Image key={im.src} src={im.src} alt={im.alt} width={im.ancho} height={im.alto} sizes="(max-width:700px) 100vw, 33vw" style={{ width: "100%", height: "auto", borderRadius: 6 }} />)}
          </div>
        )}
        {p.plano && (
          <>
            <h2 style={{ marginTop: 32 }}>Plano</h2>
            <a href={p.plano.src} target="_blank" rel="noopener"><Image src={p.plano.src} alt={p.plano.alt} width={p.plano.ancho} height={p.plano.alto} sizes="100vw" style={{ width: "100%", height: "auto", border: "1px solid var(--line)" }} /></a>
          </>
        )}
        {p.recorridos && (
          <>
            <h2 style={{ marginTop: 32 }}>Recorrido 3D</h2>
            <div className="grid">
              {p.recorridos.map((n) => (
                <video key={n} src={`/recorridos/recorrido-${n}.mp4`} poster={`/recorridos/recorrido-${n}.webp`} controls preload="none" playsInline style={{ width: "100%", borderRadius: 6 }} aria-label={RECORRIDOS.find((r) => r.n === n)?.titulo} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
