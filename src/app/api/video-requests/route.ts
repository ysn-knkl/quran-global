import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { extractYouTubeVideoId } from "@/lib/youtube";
import { getSurah } from "@/lib/quran";

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Video önerisi göndermek için giriş yapmalısınız." }, { status: 401 });

    const body = await request.json();
    const surahNumber = Number(body.surahNumber);
    const ayahNumber = body.ayahNumber === null || body.ayahNumber === undefined ? null : Number(body.ayahNumber);
    const youtubeUrl = String(body.youtubeUrl || "");
    const description = String(body.description || "").trim();
    if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) {
      return NextResponse.json({ error: "Geçerli bir sure seçin." }, { status: 400 });
    }
    if (description.length < 1 || description.length > 500) {
      return NextResponse.json({ error: "Öneri metni 1 ile 500 karakter arasında olmalıdır." }, { status: 400 });
    }
    const videoId = extractYouTubeVideoId(youtubeUrl);
    if (!videoId) return NextResponse.json({ error: "Geçerli bir YouTube URL'si girin." }, { status: 400 });

    const surah = await getSurah(surahNumber);
    if (ayahNumber !== null && (!Number.isInteger(ayahNumber) || ayahNumber < 1 || ayahNumber > surah.ayahs.length)) {
      return NextResponse.json({ error: "Geçersiz ayet numarası." }, { status: 400 });
    }

    const { error } = await supabase.from("video_requests").insert({
      user_id: user.id,
      surah_number: surahNumber,
      ayah_number: ayahNumber,
      youtube_url: youtubeUrl,
      youtube_video_id: videoId,
      description,
      status: "PENDING",
    });
    if (error) {
      console.error("Video önerisi kaydedilemedi:", error.code, error.message);
      if (error.code === "23503") {
        return NextResponse.json({ error: "Kullanıcı profili bulunamadı. Supabase SQL Editor'de schema.sql dosyasını yeniden çalıştırın." }, { status: 409 });
      }
      if (error.code === "42501") {
        return NextResponse.json({
          error: "Video önerisi için veritabanı izni yok. Supabase SQL Editor'de güncel schema.sql dosyasını çalıştırın.",
          ...(process.env.NODE_ENV === "development" ? { detail: error.message } : {}),
        }, { status: 403 });
      }
      return NextResponse.json({
        error: "Video önerisi kaydedilemedi.",
        ...(process.env.NODE_ENV === "development" ? { detail: error.message } : {}),
      }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "İstek işlenemedi." }, { status: 500 });
  }
}
