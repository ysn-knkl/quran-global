export type Surah = {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  ayahCount: number;
  turkishName: string;
};

export type Ayah = {
  number: number;
  numberInSurah: number;
  text: string;
  translation?: string;
  audio?: string;
};

export type VideoRequest = {
  id: string;
  user_id: string;
  surah_number: number;
  ayah_number: number | null;
  youtube_url: string;
  youtube_video_id: string;
  description: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  created_at: string;
  user_email?: string;
};

export type ApprovedVideo = {
  videoId: string;
  description: string;
};
