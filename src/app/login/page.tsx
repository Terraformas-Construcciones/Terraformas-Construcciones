import { Suspense } from "react";
import type { Metadata } from "next";
import { enviarEnlace } from "./actions";

export const metadata: Metadata = { title: "Ingreso del equipo" };

export default function Login({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  return (
    <section className="band">
      <div className="wrap" style={{ maxWidth: 480 }}>
        <h2>Ingreso del equipo</h2>
        <Suspense fallback={null}>
          <Contenido searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

async function Contenido({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const { estado } = await searchParams;
  return (
    <>
        {estado === "sin-config" && <p className="err" role="alert">El acceso del equipo aún no funciona: falta conectar Supabase. Sigue los pasos 2 a 5 del README.</p>}
        {estado === "correo" && <p className="err" role="alert">Escribe un correo válido.</p>}
        {estado === "espera" && <p className="err" role="alert">Pediste un enlace hace muy poco. Espera un minuto y vuelve a intentarlo.</p>}
        {estado === "vencido" && <p className="err" role="alert">El enlace ya se usó o venció. Pide uno nuevo.</p>}
        {estado === "error" && <p className="err" role="alert">No pudimos enviar el enlace. Intenta de nuevo en unos minutos.</p>}
        {estado === "enviado" ? (
          <p>Si tu correo está registrado, te llegó un enlace para entrar. Revisa también la carpeta de spam.</p>
        ) : (
          <form action={enviarEnlace} style={{ display: "grid", gap: 12 }}>
            <label>Correo corporativo<input type="email" name="correo" required autoComplete="email" /></label>
            <button className="btn">Enviar enlace de acceso</button>
            <p className="small mut">Solo para usuarios creados por el administrador en Supabase.</p>
          </form>
        )}
    </>
  );
}
