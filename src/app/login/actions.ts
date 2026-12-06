"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { env } from "@/lib/env";
import { supabaseConfigurado } from "@/lib/configuracion";
import { supabaseUsuario } from "@/lib/supabase/server";

export async function enviarEnlace(form: FormData) {
  if (!supabaseConfigurado()) redirect("/login?estado=sin-config");
  const correo = z.email().safeParse(form.get("correo"));
  if (!correo.success) redirect("/login?estado=correo");
  try {
    const supabase = await supabaseUsuario();
    // shouldCreateUser:false evita que cualquiera se registre: el admin crea las cuentas.
    await supabase.auth.signInWithOtp({ email: correo.data, options: { shouldCreateUser: false, emailRedirectTo: `${env.siteUrl()}/auth/callback` } });
  } catch (e) {
    console.error("Error al enviar enlace", e instanceof Error ? e.message : e);
    redirect("/login?estado=error");
  }
  // La respuesta es la misma exista o no el correo, para no revelar quién tiene cuenta.
  redirect("/login?estado=enviado");
}
