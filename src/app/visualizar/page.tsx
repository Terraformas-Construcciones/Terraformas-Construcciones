import type { Metadata } from "next";
import { Combinador } from "./Combinador";
import { Visualizador } from "./Visualizador";

export const metadata: Metadata = { title: "Visualiza tu espacio" };

export default function Visualizar() {
  return (
    <>
      <section className="band">
        <div className="wrap">
          <h2>Combina acabados sobre fotos reales</h2>
          <p className="mut">Elige un espacio y cambia piso, paredes, muebles o mesón sobre fotos de obras de Terraformas.</p>
          <Combinador />
        </div>
      </section>
      <section className="band" style={{ background: "var(--stone)" }}>
        <div className="wrap">
          <h2>Analiza una foto de tu espacio</h2>
          <p className="mut">Sube una foto de tu sala, cocina, cuarto o baño, elige un estilo y recibe ideas de cambio.</p>
          <Visualizador />
        </div>
      </section>
    </>
  );
}
