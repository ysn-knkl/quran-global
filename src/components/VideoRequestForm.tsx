"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/browser";

export default function VideoRequestForm({ surahNumber, ayahNumber }: { surahNumber: number; ayahNumber?: number }) {
  const supabase = createClient();
  const [loggedIn, setLoggedIn] = useState(false);
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setLoggedIn(Boolean(data.user)));
  }, [supabase]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setMessageIsError(false);
    try {
      const response = await fetch("/api/video-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ surahNumber, ayahNumber: ayahNumber ?? null, youtubeUrl: url, description }),
      });
      const data = await response.json();
      if (!response.ok) {
        const detail = data.detail ? ` (${data.detail})` : "";
        throw new Error(`${data.error || "Video önerisi gönderilemedi."}${detail}`);
      }
      setUrl("");
      setDescription("");
      setMessage("Video öneriniz admin onayına gönderildi.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Video önerisi gönderilemedi.");
      setMessageIsError(true);
    } finally {
      setLoading(false);
    }
  };

  if (!loggedIn) {
    return (
      <a href="/giris" className="inline-block rounded-md border border-green-800 px-3 py-2 text-sm text-green-900">
        Video önerisi için giriş yapın
      </a>
    );
  }

  return (
    <div>
      <button type="button" onClick={() => setOpen((value) => !value)} className="rounded-md border border-green-800 px-3 py-2 text-sm text-green-900">
        Video öner
      </button>
      {open && (
        <form onSubmit={submit} className="mt-3 max-w-xl rounded-md border border-green-900/10 bg-white p-4">
          <p className="mb-3 text-sm text-stone-700">
            {surahNumber}. sure{ayahNumber ? ` - ${ayahNumber}. ayet` : " - tüm sure"}
          </p>
          <label className="block text-sm font-medium text-green-950" htmlFor={`youtube-${surahNumber}-${ayahNumber ?? "surah"}`}>YouTube URL</label>
          <input
            id={`youtube-${surahNumber}-${ayahNumber ?? "surah"}`}
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            required
            className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2"
            placeholder="https://www.youtube.com/watch?v=..."
          />
          <label className="mt-4 block text-sm font-medium text-green-950" htmlFor={`description-${surahNumber}-${ayahNumber ?? "surah"}`}>
            Video öneri metni
          </label>
          <textarea
            id={`description-${surahNumber}-${ayahNumber ?? "surah"}`}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            required
            maxLength={500}
            rows={3}
            className="mt-1 w-full resize-y rounded-md border border-stone-300 px-3 py-2"
            placeholder="Bu videoyu neden önerdiğinizi kısaca yazın."
          />
          <p className="mt-1 text-right text-xs text-stone-500">{description.length}/500</p>
          <button type="submit" disabled={loading} className="mt-3 rounded-md bg-green-900 px-4 py-2 text-sm text-white disabled:opacity-60">
            {loading ? "Gönderiliyor..." : "Gönder"}
          </button>
          {message && <p className={`mt-3 text-sm ${messageIsError ? "text-red-700" : "text-green-800"}`}>{message}</p>}
        </form>
      )}
    </div>
  );
}
