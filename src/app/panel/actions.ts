"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseUsuario } from "@/lib/supabase/server";

import { ETAPAS, MOTIVOS } from "./etapas";

const Cambio = z.object({
  id: z.uuid(),
  etapa: z.enum(ETAPAS),
  motivo: z.enum(MOTIVOS).optional(),
});

export async function cambiarEtapa(form: FormData) {
  const p = Cambio.safeParse({ id: form.get("id"), etapa: form.get("etapa"), motivo: form.get("motivo") || undefined });
  if (!p.success) redirect("/panel?error=datos");
  if (p.data.etapa === "Perdido" && !p.data.motivo) redirect("/panel?error=motivo"); // la base también lo exige
  const supabase = await supabaseUsuario();
  // El cliente usa la sesión del asesor: RLS decide si puede tocar este prospecto. El trigger deja la auditoría.
  const { error } = await supabase.from("leads").update({ etapa: p.data.etapa, motivo_perdida: p.data.etapa === "Perdido" ? p.data.motivo : null }).eq("id", p.data.id);
  if (error) redirect("/panel?error=guardar");
  revalidatePath("/panel");
  redirect("/panel?ok=1");
}

export async function salir() {
  const supabase = await supabaseUsuario();
  await supabase.auth.signOut();
  redirect("/login");
}
