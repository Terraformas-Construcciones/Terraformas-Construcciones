import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import "@fontsource-variable/geist/wght.css";
import "@fontsource-variable/geist-mono/wght.css";
import "./globals.css";
import { EMPRESA, enlaceWhatsApp } from "@/data/empresa";

export const metadata: Metadata = {
  title: { default: `${EMPRESA.nombreCorto} · Diseño, remodelación y construcción`, template: `%s · ${EMPRESA.nombreCorto}` },
  description: "Constructora en Bogotá: licencias, estructura, acabados, redes y mantenimiento. Mira nuestros proyectos y pide tu cotización.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO">
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" aria-label={`${EMPRESA.nombre}, inicio`}>
              <Image src="/marca/logo-claro.webp" alt={EMPRESA.nombre} width={1023} height={213} priority style={{ height: 46, width: "auto" }} />
            </Link>
            <nav className="nav" aria-label="Principal">
              <Link href="/servicios">Servicios</Link>
              <Link href="/proyectos">Proyectos</Link>
              <Link href="/recorridos">Recorridos 3D</Link>
              <Link href="/visualizar">Visualiza tu espacio</Link>
              <Link href="/panel">Equipo</Link>
              <Link href="/cotizar" className="cta">Cotizar</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <a className="btn wa-flot" href={enlaceWhatsApp("Hola Terraformas, quiero información sobre un proyecto.")} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <footer className="band">
          <div className="wrap grid small">
            <div>
              <Image src="/marca/logo-claro.webp" alt={EMPRESA.nombre} width={1023} height={213} style={{ height: 44, width: "auto" }} />
              <p>{EMPRESA.lema}</p>
            </div>
            <div>
              <b>Contacto</b><br />
              {EMPRESA.telefonos.join(" · ")}<br />
              <a href={`mailto:${EMPRESA.correo}`}>{EMPRESA.correo}</a><br />
              {EMPRESA.direccion}
            </div>
            <div>
              <b>Datos personales</b><br />
              Al enviar una solicitud aceptas la <Link href="/privacidad">política de tratamiento de datos</Link> (Ley 1581 de 2012).
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
