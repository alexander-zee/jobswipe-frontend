"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ImportRun, Job, Stats, api } from "@/lib/api";

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recommendations, setRecommendations] = useState<Job[]>([]);
  const [latestRun, setLatestRun] = useState<ImportRun | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.getStats(), api.getRecommendations(5), api.getImportRuns(1)])
      .then(([statsData, recommendationsData, runs]) => {
        setStats(statsData);
        setRecommendations(recommendationsData);
        setLatestRun(runs[0] || null);
      })
      .catch(() => setError("Backend not reachable. Start FastAPI first."));
  }, []);

  return (
    <main className="space-y-6 text-black">
      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h1 className="text-4xl font-bold text-cyan-700">Welcome back!</h1>
        <p className="mt-2 text-zinc-700">
          Check your top matches and progress below.
        </p>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <QuickLink href="/onboarding" title="Complete your profile" desc="Add details to improve matching." />
        <QuickLink href="/swipe" title="View your first match" desc="Swipe and update your tracker quickly." />
        <QuickLink href="/extension" title="Download extension" desc="Use browser autofill placeholder flow." />
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <h2 className="text-xl font-semibold">Live Stats</h2>
        {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
        {stats ? (
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-6">
            <Stat label="Total" value={stats.total} />
            <Stat label="Pending" value={stats.pending} />
            <Stat label="Saved" value={stats.saved} />
            <Stat label="Applied" value={stats.applied} />
            <Stat label="Skipped" value={stats.skipped} />
            <Stat label="Archived" value={stats.archived} />
          </div>
        ) : (
          !error && <p className="mt-2 text-sm text-zinc-700">Loading stats...</p>
        )}
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <h2 className="text-xl font-semibold">Top Recommendations</h2>
        {recommendations.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-700">No recommendations yet. Import jobs first.</p>
        ) : (
          <div className="mt-3 grid gap-2">
            {recommendations.map((job) => (
              <div key={job.id} className="flex items-center justify-between rounded-md border border-zinc-200 bg-zinc-50 p-3">
                <div>
                  <p className="font-medium text-black">{job.title}</p>
                  <p className="text-sm text-zinc-600">
                    {job.company} {job.job_location ? `• ${job.job_location}` : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-zinc-500">Score</p>
                  <p className="font-bold">{job.score}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <h2 className="text-xl font-semibold">Import Health</h2>
        {!latestRun ? (
          <p className="mt-2 text-sm text-zinc-700">No import run data yet.</p>
        ) : (
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            <HealthCard label="Latest Sources" value={latestRun.sources} />
            <HealthCard
              label="Duplicate Ratio"
              value={`${latestRun.imported_count + latestRun.duplicate_count === 0 ? 0 : Math.round((latestRun.duplicate_count / (latestRun.imported_count + latestRun.duplicate_count)) * 100)}%`}
            />
            <HealthCard label="New Jobs Last Run" value={String(latestRun.imported_count)} />
          </div>
        )}
      </section>
    </main>
  );
}

function QuickLink({ href, title, desc }: { href: string; title: string; desc: string }) {
  return (
    <Link href={href} className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:bg-zinc-50">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-zinc-700">{desc}</p>
    </Link>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-center">
      <p className="text-xs text-zinc-600">{label}</p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  );
}

function HealthCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
      <p className="text-xs text-zinc-600">{label}</p>
      <p className="mt-1 font-semibold text-black">{value}</p>
    </div>
  );
}
