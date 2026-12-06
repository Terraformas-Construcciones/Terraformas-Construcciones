import "server-only";

// Lee variables obligatorias y falla de inmediato si falta alguna.
// Nunca hay valores por defecto para secretos: un secreto ausente debe romper el arranque, no usar uno de desarrollo.
function req(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Falta la variable de entorno ${name}. Revisa .env.example.`);
  return v;
}

export const env = {
  supabaseUrl: () => req("NEXT_PUBLIC_SUPABASE_URL"),
  // Llave publicable (sb_publishable_...). Acepta también la antigua llave anon.
  supabaseAnonKey: () => process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || req("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  // Llave secreta (sb_secret_...): solo existe en el servidor. Nunca le pongas el prefijo NEXT_PUBLIC_.
  // Acepta también la antigua llave service_role.
  supabaseServiceKey: () => process.env.SUPABASE_SECRET_KEY || req("SUPABASE_SERVICE_ROLE_KEY"),
  siteUrl: () => req("NEXT_PUBLIC_SITE_URL"),
  ipHashSalt: () => req("IP_HASH_SALT"),
  aiProvider: () => (process.env.AI_PROVIDER === "gemini" ? "gemini" : "mock") as "gemini" | "mock",
  geminiKey: () => req("GEMINI_API_KEY"),
  geminiModel: () => process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image",
  aiLimitPerIp: () => Number(process.env.AI_LIMIT_PER_IP || 3),
  aiDailyMax: () => Number(process.env.AI_DAILY_MAX || 100),
  turnstileSecret: () => process.env.TURNSTILE_SECRET_KEY || "",
};
