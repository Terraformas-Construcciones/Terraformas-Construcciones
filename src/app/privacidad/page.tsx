import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tratamiento de datos" };

// Borrador de referencia. La política real debe redactarla o revisarla un abogado de la empresa.
export default function Privacidad() {
  return (
    <section className="band">
      <div className="wrap" style={{ maxWidth: 760 }}>
        <h2>Política de tratamiento de datos personales</h2>
        <p className="mut small">Versión 2026-12 · Borrador para el demo, pendiente de revisión legal.</p>
        <p>Terraformas Construcciones S.A.S. trata los datos que entregas en los formularios para responder tu solicitud, agendar visitas y preparar cotizaciones. Si lo autorizas aparte, también para enviarte ideas y novedades.</p>
        <p>Puedes conocer, actualizar, rectificar y suprimir tus datos, y revocar la autorización, escribiendo al canal de atención que defina la empresa. Las consultas se responden en máximo 10 días hábiles y los reclamos en 15, según la Ley 1581 de 2012.</p>
        <p>Los datos se almacenan en servicios de nube con servidores fuera de Colombia. Las fotos que subes al visualizador no se guardan en nuestra base de datos; para el análisis con IA se envían a Google (Gemini), que en su nivel gratuito puede usarlas para mejorar sus productos.</p>
      </div>
    </section>
  );
}
