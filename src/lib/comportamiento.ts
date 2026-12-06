// Señales de comportamiento guardadas en el navegador del visitante. Alimentan el puntaje.
const CLAVE = "ca-comportamiento";
type C = { primera: number; usoVisualizador: boolean; proyectos: string[] };

function leer(): C {
  try {
    const v = localStorage.getItem(CLAVE);
    if (v) return JSON.parse(v) as C;
  } catch {}
  return { primera: Date.now(), usoVisualizador: false, proyectos: [] };
}
function guardar(c: C) {
  try { localStorage.setItem(CLAVE, JSON.stringify(c)); } catch {}
}

export function marcarVisualizador() { const c = leer(); c.usoVisualizador = true; guardar(c); }
export function marcarProyecto(slug: string) { const c = leer(); if (!c.proyectos.includes(slug)) c.proyectos.push(slug); guardar(c); }
export function leerComportamiento() {
  const c = leer();
  guardar(c);
  return { usoVisualizador: c.usoVisualizador, proyectosVistos: c.proyectos.length, volvioOtroDia: Date.now() - c.primera > 864e5 };
}
