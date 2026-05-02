"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { api, setToken } from "@/lib/api";

export default function RegisterPage() {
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
      const data = await api.register(email, password);
      setToken(data.access_token);
      router.replace("/onboarding");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not register.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-[84vh] gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border border-cyan-100 bg-cyan-50 p-10">
        <h1 className="text-5xl font-extrabold leading-tight text-zinc-900">
          JobSwipe can help you...
          <br />
          autofill your applications.
        </h1>
        <p className="mt-5 text-lg text-zinc-700">
          Fill out your profile and start applying in one-click with the JobSwipe extension
          placeholder flow.
        </p>
      </section>
      <section className="rounded-2xl border border-zinc-200 bg-white p-10 shadow-sm">
        <h2 className="text-3xl font-bold text-zinc-900">Sign up for an account</h2>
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
            placeholder="Password (min 6 chars)"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-cyan-600 px-4 py-3 font-semibold text-white hover:bg-cyan-500 disabled:opacity-60"
          >
            Register
          </button>
        </form>
        <p className="mt-4 text-sm text-zinc-700">
          Already have an account?{" "}
          <Link href="/login" className="text-cyan-700 underline">
            Log in
          </Link>
        </p>
        {message && <p className="mt-2 text-sm text-red-600">{message}</p>}
      </section>
    </main>
  );
}
