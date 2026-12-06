import { NextResponse } from "next/server";
import { supabaseUsuario } from "@/lib/supabase/server";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  if (code) {
    const supabase = await supabaseUsuario();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/panel", url.origin));
  }
  return NextResponse.redirect(new URL("/login?estado=vencido", url.origin));
}
