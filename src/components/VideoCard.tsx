"use client";

import { useState } from "react";

export default function VideoCard({ videoId, description, surahNumber, ayahNumber }: { videoId: string; description: string; surahNumber: number; ayahNumber?: number }) {
  const [open, setOpen] = useState(false);
  const label = ayahNumber ? `${surahNumber}. sure ${ayahNumber}. ayet videosu` : `${surahNumber}. sure videosu`;
  return (
    <article className="overflow-hidden rounded-xl border border-green-900/10 bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b border-green-900/10 bg-green-50 px-4 py-3">
        <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full bg-green-900 text-sm text-white">▶</span>
        <span className="text-sm font-semibold text-green-950">Topluluk önerisi</span>
        <span className="ml-auto rounded-full bg-white px-2.5 py-1 text-xs text-green-800">Onaylandı</span>
      </div>
      <div className="p-4">
        <p className="mb-3 whitespace-pre-wrap text-sm leading-6 text-stone-700">{description}</p>
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="w-full rounded-md bg-green-900 px-3 py-2 text-sm text-white">Videoyu izle</button>
      ) : (
        <iframe
          className="aspect-video w-full rounded-md"
          src={`https://www.youtube-nocookie.com/embed/${videoId}`}
          title={label}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      )}
      <a className="mt-2 block text-xs text-green-800 underline" href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noopener noreferrer">YouTube&apos;da aç</a>
      </div>
    </article>
  );
}
