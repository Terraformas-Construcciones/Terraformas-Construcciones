import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "@phosphor-icons/react/ssr";
import { SERVICIOS } from "@/data/servicios";
import { EMPRESA } from "@/data/empresa";
import { IconoServicio } from "@/components/IconoServicio";
import s from "./servicios.module.css";

export const metadata: Metadata = {
  title: "Servicios",
  description: "Licencias de construcción, estructura, mampostería, acabados, carpintería, cubiertas, redes eléctricas e hidráulicas, reparación y mantenimiento en Bogotá.",
};

export default function Servicios() {
  return (
    <>
      <section className="band" style={{ paddingBottom: 32 }}>
        <div className="wrap">
          <p className="mono mut rv">Servicios</p>
          <h1 className="rv" style={{ ["--i" as string]: 1, maxWidth: "18ch" }}>Todo lo que una obra necesita, con un solo equipo</h1>
          <p className="lead rv" style={{ ["--i" as string]: 2 }}>{EMPRESA.descripcion[0]}</p>
          <nav className="chips rv" style={{ ["--i" as string]: 3, marginTop: 20 }} aria-label="Ir a un servicio">
            {SERVICIOS.map((x) => <a key={x.id} href={`#${x.id}`} className="chip" style={{ textDecoration: "none", color: "inherit" }}>{x.titulo}</a>)}
          </nav>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap">
          {SERVICIOS.map((x) => (
            <article key={x.id} id={x.id} className={s.fila}>
              <div>
                <span className="icono"><IconoServicio tipo={x.icono} size={26} /></span>
                <h2 style={{ marginTop: 16 }}>{x.titulo}</h2>
                <p className="mut">{x.resumen}</p>
                <Link className="btn ghost" href={`/cotizar?tipo=${x.tipo}`}>Cotizar este servicio <ArrowRight size={16} weight="bold" /></Link>
              </div>
              <ul className={s.lista}>
                {x.items.map((it) => <li key={it}><Check size={18} weight="bold" aria-hidden="true" />{it}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
