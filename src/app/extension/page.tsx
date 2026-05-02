"use client";

import Link from "next/link";

export default function ExtensionPage() {
  return (
    <main className="space-y-6 text-black">
      <section className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="text-4xl font-extrabold text-zinc-900">
          Congrats, your profile is complete!
        </h1>
        <p className="mt-3 max-w-3xl text-zinc-700">
          Lastly, to start autofilling applications with one-click, install the JobSwipe browser
          extension.
        </p>
      </section>

      <section className="mx-auto max-w-xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-zinc-900">JobSwipe Copilot</h2>
        <p className="mt-2 text-zinc-700">
          Use JobSwipe on supported job sites in your browser.
        </p>
        <div className="mt-6 rounded-xl border border-dashed border-cyan-300 bg-cyan-50 p-8 text-center text-cyan-700">
          Extension preview placeholder
        </div>
        <button className="mt-6 w-full rounded-md bg-cyan-600 px-4 py-3 font-bold text-white hover:bg-cyan-500">
          Download Extension (Placeholder)
        </button>
      </section>

      <div className="text-center">
        <Link
          href="/dashboard"
          className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-100"
        >
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}
