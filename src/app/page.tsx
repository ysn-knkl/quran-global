import SurahList from "@/components/SurahList";
import { getSurahs } from "@/lib/quran";

export default async function Home() {
  let surahs;
  try {
    surahs = await getSurahs();
  } catch {
    return <p className="rounded-md border border-red-200 bg-red-50 p-4 text-red-800">Sure listesi şu anda yüklenemedi. Lütfen daha sonra tekrar deneyin.</p>;
  }

  return (
    <section>
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-green-950">Sureler</h1>
        <p className="mt-1 text-sm text-stone-600">Kur&apos;an-ı Kerim surelerini okuyun ve dinleyin.</p>
      </header>
      <SurahList surahs={surahs} />
    </section>
  );
}
