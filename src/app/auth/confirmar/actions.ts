"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseUsuario } from "@/lib/supabase/server";

// Valida el enlace del correo con token_hash. No depende de cookies previas, así que funciona
// aunque el correo se abra en otro navegador o en el celular.
export async function confirmarIngreso(form: FormData) {
  const tokenHash = z.string().min(10).max(200).safeParse(form.get("token_hash"));
  if (!tokenHash.success) redirect("/login?estado=vencido");
  const supabase = await supabaseUsuario();
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash.data, type: "email" });
  if (error) redirect("/login?estado=vencido");
  redirect("/panel");
}
