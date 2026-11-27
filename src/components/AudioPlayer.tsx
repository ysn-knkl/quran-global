"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

function subscribeToSpeechSupport() {
  return () => {};
}

function getPreferredTurkishVoice() {
  const voices = window.speechSynthesis.getVoices()
    .filter((voice) => voice.lang.toLowerCase().startsWith("tr"));
  const score = (voice: SpeechSynthesisVoice) => {
    const name = voice.name.toLowerCase();
    if (/natural|neural/.test(name)) return 3;
    if (/online/.test(name)) return 2;
    if (/microsoft/.test(name)) return 1;
    return 0;
  };
  return voices.sort((a, b) => score(b) - score(a))[0];
}

export default function AudioPlayer({ arabicAudio, turkishText }: { ayahNumber: number; arabicAudio?: string; turkishText?: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playingArabic, setPlayingArabic] = useState(false);
  const [playingTurkish, setPlayingTurkish] = useState(false);
  const speechAvailable = useSyncExternalStore(
    subscribeToSpeechSupport,
    () => typeof window !== "undefined" && "speechSynthesis" in window,
    () => false,
  );

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
      window.speechSynthesis?.cancel();
    };
  }, []);

  const stopOthers = () => {
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();
    setPlayingArabic(false);
    setPlayingTurkish(false);
  };

  const toggleArabic = () => {
    if (!arabicAudio) return;
    stopOthers();
    if (playingArabic) return;
    const audio = audioRef.current;
    if (audio) {
      audio.src = arabicAudio;
      audio.play().then(() => setPlayingArabic(true)).catch(() => setPlayingArabic(false));
    }
  };

  const toggleTurkish = () => {
    if (!("speechSynthesis" in window)) return;
    stopOthers();
    if (!turkishText) return;
    const utterance = new SpeechSynthesisUtterance(turkishText);
    utterance.lang = "tr-TR";
    const voice = getPreferredTurkishVoice();
    if (voice) utterance.voice = voice;
    utterance.onend = () => setPlayingTurkish(false);
    window.speechSynthesis.speak(utterance);
    setPlayingTurkish(true);
  };

  const pauseArabic = () => {
    audioRef.current?.pause();
    setPlayingArabic(false);
  };

  return (
    <div className="flex flex-wrap gap-2">
      <audio ref={audioRef} onEnded={() => setPlayingArabic(false)} onPause={() => setPlayingArabic(false)} />
      {arabicAudio ? (
        <button type="button" onClick={playingArabic ? pauseArabic : toggleArabic} className="rounded-md border border-green-800 px-3 py-2 text-sm text-green-900">
          {playingArabic ? "Arapça sesi durdur" : "Arapça sesi oynat"}
        </button>
      ) : null}
      {speechAvailable ? (
        <button type="button" onClick={playingTurkish ? () => { window.speechSynthesis.cancel(); setPlayingTurkish(false); } : toggleTurkish} className="rounded-md border border-green-800 px-3 py-2 text-sm text-green-900">
          {playingTurkish ? "Türkçe sesi durdur" : "Türkçe meal seslendirmesi (yapay ses)"}
        </button>
      ) : (
        <p className="text-sm text-red-700">Bu tarayıcıda Türkçe seslendirme özelliği kullanılamıyor.</p>
      )}
    </div>
  );
}
