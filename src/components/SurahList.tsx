import Link from "next/link";
import type { Surah } from "@/types";

export default function SurahList({ surahs }: { surahs: Surah[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {surahs.map((surah) => (
        <Link key={surah.number} href={`/sureler/${surah.number}`} className="flex items-center gap-4 rounded-lg border border-green-900/10 bg-white p-4 shadow-sm hover:border-green-700">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-900 text-sm font-bold text-white">{surah.number}</span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-green-950">{surah.turkishName}</span>
            <span className="mt-1 block text-sm text-stone-600">{surah.ayahCount} ayet</span>
          </span>
          <span dir="rtl" lang="ar" className="arabic text-xl text-green-900">{surah.name}</span>
        </Link>
      ))}
    </div>
  );
}
