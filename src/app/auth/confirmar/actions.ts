"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseUsuario } from "@/lib/supabase/server";

// Enlace con token_hash (plantilla propia de correo, requiere SMTP propio en Supabase).
export async function confirmarIngreso(form: FormData) {
  const tokenHash = z.string().min(10).max(200).safeParse(form.get("token_hash"));
  if (!tokenHash.success) redirect("/login?estado=vencido");
  const supabase = await supabaseUsuario();
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash.data, type: "email" });
  if (error) redirect("/login?estado=vencido");
  redirect("/panel");
}

// Enlace con la plantilla por defecto: Supabase devuelve la sesión en el fragmento (#) de la URL,
// que solo ve el navegador. La página la envía aquí y el servidor la valida y la guarda en cookies.
const Tokens = z.object({ access_token: z.string().min(20).max(4000), refresh_token: z.string().min(5).max(400) });

export async function guardarSesion(datos: { access_token: string; refresh_token: string }) {
  const tokens = Tokens.safeParse(datos);
  if (!tokens.success) redirect("/login?estado=vencido");
  const supabase = await supabaseUsuario();
  // setSession valida el token con Supabase antes de aceptarlo.
  const { error } = await supabase.auth.setSession(tokens.data);
  if (error) redirect("/login?estado=vencido");
  redirect("/panel");
}
