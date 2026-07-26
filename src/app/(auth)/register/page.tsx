"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import { useToast } from "@/components/Toaster";
import { Spinner } from "@/components/ui";

const AVATARS = ["🦊", "🐼", "🦉", "🐸", "🐯", "🦄", "🐙", "🦖", "🐝", "🐳", "🦜", "🐺"];

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", handle: "", email: "", password: "" });
  const [avatar, setAvatar] = useState("🦊");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ ...form, avatar }),
      });
      toast("Account created — let's get your first XP! 🎉");
      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="animate-pop-in card p-8">
      <div className="mb-6 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-photon-500 to-photon-800 text-2xl shadow-lg shadow-photon-900/50">
          ⚛️
        </span>
        <h1 className="mt-4 text-2xl font-black">Join Photon</h1>
        <p className="mt-1 text-sm text-slate-400">Olympiad physics, built for how your brain actually works.</p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">Name</label>
            <input className="input" required placeholder="Marie C." value={form.name} onChange={set("name")} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">Handle</label>
            <input
              className="input"
              required
              placeholder="quantum_cat"
              pattern="[a-zA-Z0-9_]{3,20}"
              title="3–20 letters, numbers or underscores"
              value={form.handle}
              onChange={set("handle")}
            />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">Email</label>
          <input className="input" type="email" required placeholder="you@example.com" value={form.email} onChange={set("email")} />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">Password</label>
          <input className="input" type="password" required minLength={6} placeholder="6+ characters" value={form.password} onChange={set("password")} />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">Pick your mascot</label>
          <div className="grid grid-cols-6 gap-2">
            {AVATARS.map((a) => (
              <button
                type="button"
                key={a}
                onClick={() => setAvatar(a)}
                className={`grid h-11 place-items-center rounded-xl text-xl transition-all ${
                  avatar === a ? "bg-photon-600/30 ring-2 ring-photon-400 scale-110" : "bg-ink-800 hover:bg-ink-700"
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-sm text-rose-300">⚠️ {error}</div>}

        <button type="submit" disabled={loading} className="btn-lime w-full py-3">
          {loading ? <Spinner /> : "🚀 Start learning free"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-photon-300 hover:text-photon-200">
          Log in
        </Link>
      </p>
    </div>
  );
}
