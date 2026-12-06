import "server-only";
import { createHash } from "node:crypto";
import { env } from "@/lib/env";

// IP anonimizada con sal: permite limitar el uso sin guardar la IP real.
export function hashIp(req: Request): string {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "desconocida";
  return createHash("sha256").update(env.ipHashSalt() + ip).digest("hex").slice(0, 32);
}

// Verifica el token de Cloudflare Turnstile si la llave secreta está configurada.
export async function verificarTurnstile(token: string | undefined, req: Request): Promise<boolean> {
  const secret = env.turnstileSecret();
  if (!secret) return true; // Turnstile es opcional en el demo; actívalo en producción.
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (ip) body.set("remoteip", ip);
  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
  const j = (await r.json()) as { success?: boolean };
  return j.success === true;
}

// Firma real de los archivos: no se confía en la extensión ni en el tipo que declara el navegador.
export function esImagenPermitida(buf: Buffer): boolean {
  const jpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const png = buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const webp = buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP";
  return jpeg || png || webp;
}
