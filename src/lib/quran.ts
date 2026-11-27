import type { Ayah, Surah } from "@/types";

const TURKISH_NAMES = [
  "Fatiha", "Bakara", "Âl-i İmrân", "Nisâ", "Mâide", "En'âm", "A'râf", "Enfâl", "Tevbe", "Yûnus",
  "Hûd", "Yusuf", "Ra'd", "İbrahim", "Hicr", "Nahl", "İsrâ", "Kevser", "Meryem", "Tâhâ",
  "Enbiyâ", "Hac", "Mü'minûn", "Nûr", "Furkân", "Şu'arâ", "Neml", "Kasas", "Ankebût", "Rum",
  "Lokman", "Secde", "Ahzab", "Seb'e", "Fâtır", "Yâsîn", "Saffât", "Sad", "Zümer", "Ğâfir",
  "Fussilet", "Şûrâ", "Zuhruf", "Duhân", "Câsiye", "Ahkaf", "Muhammed", "Feth", "Hucurât", "Kaf",
  "Zâriyât", "Tûr", "Necm", "Kamer", "Rahman", "Vakı'a", "Hadîd", "Mücâdele", "Haşr", "Mümtehine",
  "Saff", "Cuma", "Münafikûn", "Teğâbun", "Talak", "Tahrim", "Mülk", "Kalem", "Hakke", "Me'aric",
  "Nuh", "Cin", "Müzzemmil", "Müddessir", "Kıyâme", "İnsan", "Mürselat", "Nebe'", "Nazi'at", "Abese",
  "Tekvir", "İnfitar", "Mutaffifîn", "İnşikak", "Bürûc", "Târık", "A'lâ", "Gâşiye", "Fecr", "Beled",
  "Şems", "Leyl", "Duha", "İnşirah", "Tîn", "Alak", "Kadir", "Beyyine", "Zilzâl", "Adiyât",
  "Kari'a", "Tekasür", "Asr", "Hümeze", "Fîl", "Kureyş", "Mâûn", "Kevser", "Kâfirûn", "Nasr",
  "Leheb", "İhlas", "Felak", "Nas",
];

export async function getSurahs(): Promise<Surah[]> {
  const base = process.env.QURAN_API_BASE_URL || "https://api.alquran.cloud/v1";
  const response = await fetch(`${base}/surah`, { next: { revalidate: 86400 } });
  if (!response.ok) throw new Error("Sure listesi alınamadı.");
  const data = await response.json();
  return data.data.map((item: { number: number; name: string; englishName: string; englishNameTranslation: string; numberOfAyahs: number }, index: number) => ({
    number: item.number,
    name: item.name,
    englishName: item.englishName,
    englishNameTranslation: item.englishNameTranslation,
    ayahCount: item.numberOfAyahs,
    turkishName: TURKISH_NAMES[index],
  }));
}

export async function getSurah(surahNumber: number) {
  if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) {
    throw new Error("Geçersiz sure numarası.");
  }
  const base = process.env.QURAN_API_BASE_URL || "https://api.alquran.cloud/v1";
  const surahs = await getSurahs();
  const surah = surahs[surahNumber - 1];
  const [arabicRes, turkishRes, audioRes] = await Promise.all([
    fetch(`${base}/surah/${surahNumber}/quran-uthmani`, { next: { revalidate: 86400 } }),
    fetch(`${base}/surah/${surahNumber}/tr.diyanet`, { next: { revalidate: 86400 } }),
    fetch(`${base}/surah/${surahNumber}/ar.alafasy`, { next: { revalidate: 86400 } }),
  ]);
  if (!arabicRes.ok || !turkishRes.ok || !audioRes.ok) throw new Error("Sure içeriği alınamadı.");
  const [arabic, turkish, audio] = await Promise.all([arabicRes.json(), turkishRes.json(), audioRes.json()]);
  const ayahs: Ayah[] = arabic.data.ayahs.map((ayah: { number: number; numberInSurah: number; text: string }, index: number) => ({
    number: ayah.number,
    numberInSurah: ayah.numberInSurah,
    text: ayah.text,
    translation: turkish.data.ayahs[index]?.text,
    audio: audio.data.ayahs[index]?.audio,
  }));
  return { surah, ayahs };
}
