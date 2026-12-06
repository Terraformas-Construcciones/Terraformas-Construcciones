import { Suspense } from "react";
import type { Metadata } from "next";
import { confirmarIngreso } from "./actions";
import { SesionDesdeEnlace } from "./SesionDesdeEnlace";

export const metadata: Metadata = { title: "Confirmar ingreso", robots: { index: false } };

export default function Confirmar({ searchParams }: { searchParams: Promise<{ token_hash?: string }> }) {
  return (
    <section className="band">
      <div className="wrap" style={{ maxWidth: 480, display: "grid", gap: 12 }}>
        <h2>Ingreso del equipo</h2>
        <Suspense fallback={null}>
          <Contenido searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

async function Contenido({ searchParams }: { searchParams: Promise<{ token_hash?: string }> }) {
  const { token_hash } = await searchParams;
  // Con plantilla propia (token_hash) se pide pulsar un botón: los filtros de correo que abren enlaces no gastan el acceso.
  if (token_hash) {
    return (
      <form action={confirmarIngreso} style={{ display: "grid", gap: 12 }}>
        <input type="hidden" name="token_hash" value={token_hash} />
        <p>Pulsa el botón para entrar al panel comercial.</p>
        <button className="btn">Entrar al panel</button>
      </form>
    );
  }
  return <SesionDesdeEnlace />;
}
