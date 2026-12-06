import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/ssr";
import { PROYECTOS } from "@/data/proyectos";
import { SERVICIOS } from "@/data/servicios";
import { EMPRESA, enlaceWhatsApp } from "@/data/empresa";
import { IconoServicio } from "@/components/IconoServicio";
import s from "./inicio.module.css";

const ETAPAS = ["Trámites y licencias", "Diseño", "Estructura", "Acabados y redes", "Mantenimiento"];

export default function Inicio() {
  const [principal, ...otros] = SERVICIOS.filter((x) => x.id !== "tramites");
  const tramites = SERVICIOS.find((x) => x.id === "tramites")!;
  const [destacado, ...resto] = PROYECTOS;

  return (
    <>
      <section className={s.hero}>
        <div className={s.heroTexto}>
          <p className="mono rv" style={{ color: "var(--bronce)" }}>{EMPRESA.lema}</p>
          <h1 className="rv" style={{ ["--i" as string]: 1 }}>{EMPRESA.eslogan}</h1>
          <p className="lead rv" style={{ ["--i" as string]: 2 }}>
            {EMPRESA.subtitulo} Tramitamos, construimos, terminamos y mantenemos tu obra con un solo equipo.
          </p>
          <div className="rv" style={{ ["--i" as string]: 3, display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>
            <Link className="btn" href="/cotizar">Cotizar mi proyecto <ArrowRight size={18} weight="bold" /></Link>
            <Link className="btn ghost" href="/proyectos">Ver proyectos</Link>
          </div>
          <div className={`${s.firma} rv`} style={{ ["--i" as string]: 4 }}>
            {EMPRESA.equipo.map((p) => <div key={p.nombre}><b>{p.nombre}</b><span className="small mut">{p.cargo}</span></div>)}
          </div>
        </div>
        <div className={s.heroFoto}>
          <Image src="/proyectos/namay-bajo/1.webp" alt="Casa Namay Bajo construida por Terraformas, con fachada en madera y ventanales" fill priority sizes="(max-width:900px) 100vw, 60vw" className={s.heroImg} />
        </div>
      </section>

      <section className="band">
        <div className={`wrap ${s.split}`}>
          <div className="rv"><p className="mono mut">¿Quiénes somos?</p><h2>Visión técnica y sensibilidad estética en cada obra</h2></div>
          <div className="rv" style={{ ["--i" as string]: 1 }}>
            {EMPRESA.descripcion.map((p) => <p key={p} className="lead" style={{ color: "var(--ink)" }}>{p}</p>)}
            <ol className={s.proceso} aria-label="Cómo acompañamos una obra">
              {ETAPAS.map((e) => <li key={e}>{e}</li>)}
            </ol>
          </div>
        </div>
      </section>

      <section className="band" style={{ background: "var(--stone)", paddingTop: 72 }}>
        <div className="wrap">
          <div className={s.cabecera}>
            <h2>Servicios</h2>
            <Link href="/servicios" className={s.enlace}>Todos los servicios <ArrowUpRight size={16} weight="bold" /></Link>
          </div>
          <div className={s.bento}>
            <Link href={`/servicios#${principal.id}`} className={`tile ${s.principal}`}>
              <div className={`media ${s.principalImg}`}>
                <Image src="/proyectos/cimentacion/6.webp" alt="Movimiento de tierra con retroexcavadora en un lote" width={1600} height={900} sizes="(max-width:900px) 100vw, 45vw" />
              </div>
              <span className="icono"><IconoServicio tipo={principal.icono} /></span>
              <h3 style={{ marginTop: 14 }}>{principal.titulo}</h3>
              <p className="mut" style={{ margin: 0 }}>{principal.resumen}</p>
            </Link>
            {otros.map((x, i) => (
              <Link key={x.id} href={`/servicios#${x.id}`} className="tile rv" style={{ ["--i" as string]: i, textDecoration: "none", color: "inherit" }}>
                <span className="icono"><IconoServicio tipo={x.icono} /></span>
                <h3 style={{ marginTop: 14 }}>{x.titulo}</h3>
                <p className="mut small" style={{ margin: 0 }}>{x.items.slice(0, 4).join(" · ")}</p>
              </Link>
            ))}
            <div className={`tile ${s.tramites}`}>
              <span className="icono" style={{ background: "#fff" }}><IconoServicio tipo="tramites" /></span>
              <div>
                <h3>{tramites.titulo}</h3>
                <p className="mut" style={{ margin: 0 }}>{tramites.items.join(" · ")}</p>
              </div>
              <Link className="btn" href="/cotizar?tipo=tramites">Consultar mi trámite</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className={s.cabecera}>
            <h2>Proyectos</h2>
            <Link href="/proyectos" className={s.enlace}>Ver todos <ArrowUpRight size={16} weight="bold" /></Link>
          </div>
          <div className={s.proyectos}>
            {[destacado, ...resto.slice(0, 4)].map((p, i) => (
              <Link key={p.slug} href={`/proyectos/${p.slug}`} className={i === 0 ? s.grande : undefined} style={{ color: "inherit", textDecoration: "none" }}>
                <div className="media" style={{ aspectRatio: i === 0 ? "16/11" : "4/3" }}>
                  <Image src={p.imagenes[0].src} alt={p.imagenes[0].alt} width={p.imagenes[0].ancho} height={p.imagenes[0].alto} sizes={i === 0 ? "(max-width:900px) 100vw, 60vw" : "(max-width:900px) 100vw, 30vw"} />
                </div>
                <p className="mono mut" style={{ margin: "12px 0 2px" }}>{p.categoria} · {p.estado}</p>
                <h3>{p.titulo}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="band dark">
        <div className={`wrap ${s.split}`} style={{ alignItems: "center" }}>
          <div>
            <h2>Recorre el proyecto en 3D antes de construir</h2>
            <p className="lead">Modelamos cada propuesta para que revises espacios, alturas y distribución antes de poner el primer bloque.</p>
            <Link className="btn" href="/recorridos">Ver recorridos</Link>
          </div>
          <video src="/recorridos/recorrido-4.mp4" poster="/recorridos/recorrido-4.webp" muted loop playsInline autoPlay preload="none" style={{ width: "100%", borderRadius: "var(--r)", border: "1px solid var(--line)" }} aria-label="Recorrido 3D de una vivienda en madera" />
        </div>
      </section>

      <section className="band">
        <div className={`wrap ${s.cierre}`}>
          <h2 style={{ margin: 0 }}>¿Tienes una obra, una reparación o un trámite pendiente?</h2>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link className="btn" href="/cotizar">Cotizar en 5 pasos</Link>
            <a className="btn ghost" href={enlaceWhatsApp("Hola Terraformas, quiero información sobre un proyecto.")} target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</a>
          </div>
        </div>
      </section>
    </>
  );
}
