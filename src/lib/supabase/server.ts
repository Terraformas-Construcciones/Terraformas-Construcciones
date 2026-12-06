import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { env } from "@/lib/env";

// Cliente con la sesión del usuario interno: las políticas RLS se aplican con su rol.
export async function supabaseUsuario() {
  const store = await cookies();
  return createServerClient(env.supabaseUrl(), env.supabaseAnonKey(), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // En componentes de servidor no se pueden escribir cookies; el proxy renueva la sesión.
        }
      },
    },
  });
}

// Cliente anónimo sin sesión, para lecturas públicas (portafolio publicado).
export function supabasePublico() {
  return createClient(env.supabaseUrl(), env.supabaseAnonKey(), { auth: { persistSession: false } });
}

// Cliente con llave de servicio: ignora RLS. Úsalo solo en rutas del servidor y valida todo antes.
export function supabaseServicio() {
  return createClient(env.supabaseUrl(), env.supabaseServiceKey(), { auth: { persistSession: false } });
}
