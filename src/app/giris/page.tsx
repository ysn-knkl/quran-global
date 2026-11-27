"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage("");
    if (!supabase) return setMessage("Supabase yapılandırması eksik.");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage(error.message);
    else router.push("/");
  };

  return (
    <section className="mx-auto max-w-md rounded-lg border border-green-900/10 bg-white p-6">
      <h1 className="text-xl font-bold text-green-950">Giriş Yap</h1>
      <form onSubmit={submit} className="mt-5 space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium">E-posta</label>
          <input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2" />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium">Şifre</label>
          <input id="password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2" />
        </div>
        <button type="submit" className="w-full rounded-md bg-green-900 px-4 py-2 text-white">Giriş Yap</button>
        {message && <p className="text-sm text-red-700">{message}</p>}
      </form>
    </section>
  );
}
