import AudioPlayer from "@/components/AudioPlayer";
import VideoCard from "@/components/VideoCard";
import VideoRequestForm from "@/components/VideoRequestForm";
import type { ApprovedVideo } from "@/types";

type Props = {
  surahNumber: number;
  ayahNumber: number;
  arabicText: string;
  turkishText?: string;
  arabicAudio?: string;
  videos: ApprovedVideo[];
};

export default function AyahCard({ surahNumber, ayahNumber, arabicText, turkishText, arabicAudio, videos }: Props) {
  return (
    <article className="grid gap-5 rounded-lg border border-green-900/10 bg-white p-5 md:grid-cols-[1fr_1fr]">
      <div>
        <span className="mb-3 inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-green-900 px-2 text-xs font-bold text-white">{ayahNumber}</span>
        <p dir="rtl" lang="ar" className="arabic text-2xl leading-[2.2] text-green-950">{arabicText}</p>
        <p dir="ltr" className="mt-4 text-stone-700 leading-7">{turkishText}</p>
        <div className="mt-4"><AudioPlayer ayahNumber={ayahNumber} arabicAudio={arabicAudio} turkishText={turkishText} /></div>
        <div className="mt-4"><VideoRequestForm surahNumber={surahNumber} ayahNumber={ayahNumber} /></div>
      </div>
      <div className="space-y-3">
        {videos.map((video) => <VideoCard key={video.videoId} videoId={video.videoId} description={video.description} surahNumber={surahNumber} ayahNumber={ayahNumber} />)}
      </div>
    </article>
  );
}
