"use client";
import { useEffect, useState } from "react";
import { guardarSesion } from "./actions";

// Lee la sesión que Supabase deja en el fragmento (#) de la URL, la borra de la barra de direcciones
// y la entrega al servidor. El fragmento nunca viaja en las peticiones ni queda en los registros.
export function SesionDesdeEnlace() {
  const [mensaje, setMensaje] = useState("Entrando al panel…");
  useEffect(() => {
    const datos = new URLSearchParams(window.location.hash.slice(1));
    window.history.replaceState(null, "", window.location.pathname);
    const access_token = datos.get("access_token");
    const refresh_token = datos.get("refresh_token");
    const procesar = async () => {
      if (access_token && refresh_token) {
        await guardarSesion({ access_token, refresh_token });
        return;
      }
      setMensaje(datos.get("error_description") ? "El enlace ya se usó o venció. Pide uno nuevo." : "El enlace está incompleto. Pide uno nuevo.");
    };
    procesar();
  }, []);
  return (
    <>
      <p role="status">{mensaje}</p>
      <a className="btn ghost" href="/login" style={{ justifySelf: "start" }}>Volver al ingreso</a>
    </>
  );
}
