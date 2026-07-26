"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import { useToast } from "@/components/Toaster";
import { Spinner } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      toast("Welcome back — streak intact 🔥");
      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const demo = async () => {
    setLoading(true);
    setError("");
    try {
      await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "ada@photon.dev", password: "demo1234" }),
      });
      toast("Logged in as Ada — explore away!");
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
        <h1 className="mt-4 text-2xl font-black">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-400">Your physics brain missed you.</p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">Email</label>
          <input
            className="input"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">Password</label>
          <input
            className="input"
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-sm text-rose-300">⚠️ {error}</div>}

        <button type="submit" disabled={loading} className="btn-primary w-full py-3">
          {loading ? <Spinner /> : "Log in →"}
        </button>
      </form>

      <button onClick={demo} disabled={loading} className="btn-ghost mt-3 w-full">
        🚸 Try the demo account (Ada)
      </button>

      <p className="mt-6 text-center text-sm text-slate-400">
        New here?{" "}
        <Link href="/register" className="font-bold text-photon-300 hover:text-photon-200">
          Create an account
        </Link>
      </p>
    </div>
  );
}
