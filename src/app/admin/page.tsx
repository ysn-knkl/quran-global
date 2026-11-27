import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function moderate(id: string, status: "APPROVED" | "REJECTED") {
  "use server";
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profileError || profile?.role !== "ADMIN") throw new Error("Admin yetkisi doğrulanamadı.");
  const { error } = await supabase.from("video_requests").update({ status }).eq("id", id).eq("status", "PENDING");
  if (error) throw new Error("Video önerisi güncellenemedi.");
  revalidatePath("/admin");
}

export default async function AdminPage() {
  let supabase;
  try {
    supabase = await createServerSupabaseClient();
  } catch {
    return <p className="rounded-md border border-red-200 bg-red-50 p-4 text-red-800">Supabase yapılandırması eksik. `.env.local` dosyasını doldurun.</p>;
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/giris");
  const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profileError) {
    return <p className="rounded-md border border-red-200 bg-red-50 p-4 text-red-800">Kullanıcı rolü doğrulanamadı: {profileError.message}. Supabase SQL Editor&apos;de `supabase/schema.sql` dosyasını yeniden çalıştırın.</p>;
  }
  if (profile?.role !== "ADMIN") redirect("/");

  const { data: requests, error: requestsError } = await supabase
    .from("video_requests")
    .select("id,user_id,surah_number,ayah_number,youtube_video_id,description,status,created_at")
    .order("created_at", { ascending: false });

  return (
    <section>
      <h1 className="text-2xl font-bold text-green-950">Video Önerileri</h1>
      {requestsError && <p className="mt-4 rounded-md border border-red-200 bg-red-50 p-4 text-red-800">Öneriler yüklenemedi: {requestsError.message}. Supabase SQL Editor&apos;de `supabase/schema.sql` dosyasını yeniden çalıştırın.</p>}
      <div className="mt-5 overflow-x-auto rounded-lg border border-green-900/10 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-green-900/10 text-green-950">
            <tr>
              <th className="p-3">Kullanıcı</th>
              <th className="p-3">Sure / Ayet</th>
              <th className="p-3">Öneri metni</th>
              <th className="p-3">Önizleme</th>
              <th className="p-3">Gönderim</th>
              <th className="p-3">Durum</th>
              <th className="p-3">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {(requests || []).map((request) => (
              <tr key={request.id} className="border-b border-green-900/10">
                <td className="max-w-32 p-3 break-all">{request.user_id}</td>
                <td className="p-3">{request.surah_number}. sure{request.ayah_number ? ` / ${request.ayah_number}. ayet` : " / tüm sure"}</td>
                <td className="max-w-xs whitespace-pre-wrap p-3">{request.description}</td>
                <td className="p-3">
                  {request.status === "PENDING" || request.status === "APPROVED" ? (
                    <iframe
                      className="h-24 w-40 rounded"
                      src={`https://www.youtube-nocookie.com/embed/${request.youtube_video_id}`}
                      title="Video önizleme"
                      allowFullScreen
                    />
                  ) : <span className="text-stone-500">Gizli</span>}
                </td>
                <td className="p-3">{new Date(request.created_at).toLocaleString("tr-TR")}</td>
                <td className="p-3">{request.status}</td>
                <td className="p-3">
                  {request.status === "PENDING" ? (
                    <div className="flex gap-2">
                      <form action={async () => { "use server"; await moderate(request.id, "APPROVED"); }}>
                        <button type="submit" className="rounded-md bg-green-900 px-3 py-2 text-white">Onayla</button>
                      </form>
                      <form action={async () => { "use server"; await moderate(request.id, "REJECTED"); }}>
                        <button type="submit" className="rounded-md border border-red-700 px-3 py-2 text-red-700">Reddet</button>
                      </form>
                    </div>
                  ) : <span className="text-stone-500">Yapılacak işlem yok</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!requestsError && !requests?.length && <p className="p-5 text-stone-600">Gönderilmiş video önerisi bulunmuyor.</p>}
      </div>
    </section>
  );
}
