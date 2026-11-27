"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/browser";

export default function Navbar() {
  const router = useRouter();
  const supabase = createClient();
  const [loggedIn, setLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setLoggedIn(Boolean(user));
      if (user) {
        const { data } = await supabase.from("profiles").select("role").eq("id", user.id).single();
        setIsAdmin(data?.role === "ADMIN");
      }
    };
    load();
    const { data } = supabase.auth.onAuthStateChange(() => load());
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  const logout = async () => {
    await supabase?.auth.signOut();
    router.push("/");
  };

  return (
    <nav className="border-b border-green-900/10 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-xl font-bold text-green-900">Kur&apos;an-ı Kerim</Link>
        <div className="flex flex-wrap items-center justify-end gap-3 text-sm font-medium">
          <Link href="/" className="hover:text-green-700">Ana Sayfa</Link>
          {isAdmin && <Link href="/admin" className="hover:text-green-700">Admin Paneli</Link>}
          {!loggedIn ? (
            <>
              <Link href="/giris" className="rounded-md border border-green-800 px-3 py-2 text-green-900">Giriş Yap</Link>
              <Link href="/kayit" className="rounded-md bg-green-900 px-3 py-2 text-white">Kayıt Ol</Link>
            </>
          ) : (
            <button type="button" onClick={logout} className="rounded-md border border-green-800 px-3 py-2 text-green-900">Çıkış Yap</button>
          )}
        </div>
      </div>
    </nav>
  );
}
