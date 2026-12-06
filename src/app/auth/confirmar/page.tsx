import { Suspense } from "react";
import type { Metadata } from "next";
import { confirmarIngreso } from "./actions";

export const metadata: Metadata = { title: "Confirmar ingreso", robots: { index: false } };

// El enlace del correo abre esta página y el ingreso ocurre solo al pulsar el botón.
// Así, los filtros de correo que abren los enlaces por su cuenta no gastan el acceso de un solo uso.
export default function Confirmar({ searchParams }: { searchParams: Promise<{ token_hash?: string }> }) {
  return (
    <section className="band">
      <div className="wrap" style={{ maxWidth: 480 }}>
        <h2>Confirmar ingreso</h2>
        <Suspense fallback={null}>
          <Formulario searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

async function Formulario({ searchParams }: { searchParams: Promise<{ token_hash?: string }> }) {
  const { token_hash } = await searchParams;
  if (!token_hash) return <p className="err" role="alert">El enlace está incompleto. Pide uno nuevo desde la página de ingreso.</p>;
  return (
    <form action={confirmarIngreso} style={{ display: "grid", gap: 12 }}>
      <input type="hidden" name="token_hash" value={token_hash} />
      <p>Pulsa el botón para entrar al panel comercial.</p>
      <button className="btn">Entrar al panel</button>
    </form>
  );
}
