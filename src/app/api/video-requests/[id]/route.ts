import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (profile?.role !== "ADMIN") return NextResponse.json({ error: "Bu işlem için admin yetkisi gerekir." }, { status: 403 });

    const body = await request.json();
    if (!["APPROVED", "REJECTED"].includes(body.status)) {
      return NextResponse.json({ error: "Geçersiz durum." }, { status: 400 });
    }
    const { id } = await context.params;
    const { error } = await supabase
      .from("video_requests")
      .update({ status: body.status })
      .eq("id", id)
      .eq("status", "PENDING");
    if (error) return NextResponse.json({ error: "Durum güncellenemedi." }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "İstek işlenemedi." }, { status: 500 });
  }
}
