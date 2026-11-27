import AyahCard from "@/components/AyahCard";
import VideoCard from "@/components/VideoCard";
import VideoRequestForm from "@/components/VideoRequestForm";
import { getSurah } from "@/lib/quran";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { ApprovedVideo } from "@/types";

export default async function SurahPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const surahNumber = Number(id);
  let surahData;
  try {
    surahData = await getSurah(surahNumber);
  } catch {
    return <p className="rounded-md border border-red-200 bg-red-50 p-4 text-red-800">Sure bilgileri alınamadı veya sure bulunamadı.</p>;
  }

  const surahVideos: ApprovedVideo[] = [];
  const ayahVideos: Record<number, ApprovedVideo[]> = {};
  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("video_requests")
      .select("ayah_number,youtube_video_id,description")
      .eq("surah_number", surahNumber)
      .eq("status", "APPROVED");
    for (const video of data || []) {
      const approvedVideo = { videoId: video.youtube_video_id, description: video.description };
      if (video.ayah_number === null) surahVideos.push(approvedVideo);
      else ayahVideos[video.ayah_number] = [...(ayahVideos[video.ayah_number] || []), approvedVideo];
    }
  } catch {
    // Quran content remains available when Supabase is not configured.
  }

  return (
    <section>
      <header className="mb-6 rounded-lg border border-green-900/10 bg-white p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-green-800">{surahNumber}. Sure</p>
            <h1 className="mt-1 text-2xl font-bold text-green-950">{surahData.surah.turkishName}</h1>
            <p className="mt-1 text-sm text-stone-600">{surahData.surah.ayahCount} ayet</p>
          </div>
          <p dir="rtl" lang="ar" className="arabic text-3xl text-green-900">{surahData.surah.name}</p>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <VideoRequestForm surahNumber={surahNumber} />
          {surahVideos.map((video) => <VideoCard key={video.videoId} videoId={video.videoId} description={video.description} surahNumber={surahNumber} />)}
        </div>
      </header>

      <div className="space-y-4">
        {surahData.ayahs.map((ayah) => (
          <AyahCard
            key={ayah.numberInSurah}
            surahNumber={surahNumber}
            ayahNumber={ayah.numberInSurah}
            arabicText={ayah.text}
            turkishText={ayah.translation}
            arabicAudio={ayah.audio}
            videos={ayahVideos[ayah.numberInSurah] || []}
          />
        ))}
      </div>
      <footer className="mt-8 text-xs text-stone-600">
        İçerik kaynağı: Al Quran Cloud API. Arapça metin: quran-uthmani; Türkçe meal: Diyanet İşleri Başkanlığı; Arapça okuma: Mishary Rashid Alafasy (ar.alafasy).
      </footer>
    </section>
  );
}
