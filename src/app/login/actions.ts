"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";
import { supabaseConfigurado } from "@/lib/configuracion";

export async function enviarEnlace(form: FormData) {
  if (!supabaseConfigurado()) redirect("/login?estado=sin-config");
  const correo = z.email().safeParse(form.get("correo"));
  if (!correo.success) redirect("/login?estado=correo");
  let estado = "enviado";
  try {
    // Flujo "implicit": el enlace del correo trae la sesión en la URL y no depende de una cookie guardada
    // al pedirlo. Así funciona aunque el correo se abra en otro navegador o en el celular.
    const supabase = createClient(env.supabaseUrl(), env.supabaseAnonKey(), { auth: { flowType: "implicit", persistSession: false } });
    // shouldCreateUser:false evita que cualquiera se registre: el admin crea las cuentas.
    const { error } = await supabase.auth.signInWithOtp({
      email: correo.data,
      options: { shouldCreateUser: false, emailRedirectTo: `${env.siteUrl()}/auth/confirmar` },
    });
    // Un correo sin cuenta se trata como éxito para no revelar quién tiene acceso; el límite de envíos sí se avisa.
    if (error?.status === 429) estado = "espera";
  } catch (e) {
    console.error("Error al enviar enlace", e instanceof Error ? e.message : e);
    estado = "error";
  }
  redirect(`/login?estado=${estado}`);
}
