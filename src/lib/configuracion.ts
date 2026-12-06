// Indica si las variables de Supabase existen. Sirve para mostrar un aviso claro
// en lugar de un error 500 mientras el proyecto aún no está conectado.
export function supabaseConfigurado(): boolean {
  const publicable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const secreta = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && publicable && secreta && process.env.IP_HASH_SALT);
}

export const MENSAJE_SIN_CONFIGURAR = "El sitio aún no está conectado a la base de datos. Configura Supabase siguiendo el README.";
