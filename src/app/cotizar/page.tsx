import { Suspense } from "react";
import type { Metadata } from "next";
import { TIPOS, type Tipo } from "@/lib/scoring";
import { FormularioCotizacion } from "./FormularioCotizacion";

export const metadata: Metadata = { title: "Cotizar proyecto" };

async function Contenido({ searchParams }: { searchParams: Promise<{ tipo?: string; ref?: string }> }) {
  const { tipo, ref } = await searchParams;
  return <FormularioCotizacion tipoInicial={tipo && tipo in TIPOS ? (tipo as Tipo) : undefined} referencia={ref?.slice(0, 120)} />;
}

export default function Cotizar({ searchParams }: { searchParams: Promise<{ tipo?: string; ref?: string }> }) {
  return (
    <section className="band">
      <div className="wrap" style={{ maxWidth: 760 }}>
        <h2>Cuéntanos tu proyecto</h2>
        <Suspense fallback={<FormularioCotizacion />}>
          <Contenido searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}
