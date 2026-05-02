"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { api, setToken } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const data = await api.login(email, password);
      setToken(data.access_token);
      router.replace("/dashboard");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Login failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-[84vh] gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border border-cyan-100 bg-cyan-50 p-10">
        <h1 className="text-5xl font-extrabold leading-tight text-zinc-900">
          Apply to jobs in 1-click.
          <br />
          Power your job search.
        </h1>
        <p className="mt-5 text-lg text-zinc-700">
          Browse handpicked jobs and track everything in one place.
        </p>
      </section>
      <section className="rounded-2xl border border-zinc-200 bg-white p-10 shadow-sm">
        <h2 className="text-3xl font-bold text-zinc-900">Log in</h2>
        <form className="mt-5 grid gap-3" onSubmit={submit}>
          <input
            className="rounded-md border border-zinc-300 px-3 py-2 text-zinc-900 placeholder:text-zinc-500"
            placeholder="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="rounded-md border border-zinc-300 px-3 py-2 text-zinc-900 placeholder:text-zinc-500"
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-cyan-600 px-4 py-3 font-semibold text-white hover:bg-cyan-500 disabled:opacity-60"
          >
            Log In
          </button>
        </form>
        <p className="mt-4 text-sm text-zinc-700">
          No account yet?{" "}
          <Link href="/register" className="text-cyan-700 underline">
            Create one
          </Link>
        </p>
        {message && <p className="mt-2 text-sm text-red-600">{message}</p>}
      </section>
    </main>
  );
}
