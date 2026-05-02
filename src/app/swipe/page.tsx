"use client";

import { useCallback, useEffect, useState } from "react";
import JobCard from "@/components/JobCard";
import { Job, Profile, api } from "@/lib/api";

export default function SwipePage() {
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [notes, setNotes] = useState("");
  const [interest, setInterest] = useState(3);
  const [profile, setProfile] = useState<Profile | null>(null);

  const fetchNext = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getNextJob();
      setJob(data);
      setNotes(data?.user_notes || "");
      setInterest(data?.interest_level || 3);
    } catch {
      setMessage("Could not load next job.");
      setJob(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const act = useCallback(
    async (status: "skipped" | "saved" | "applied") => {
      if (!job) return;
      setBusy(true);
      setMessage("");
      try {
        await api.updateJobStatus(job.id, status);
        setMessage(
          status === "applied"
            ? "Apply is placeholder only. Status updated."
            : `Marked as ${status}.`,
        );
        await fetchNext();
      } catch {
        setMessage("Action failed.");
      } finally {
        setBusy(false);
      }
    },
    [fetchNext, job],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchNext();
      api.getProfile().then(setProfile).catch(() => null);
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchNext]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (busy || !job) return;
      if (event.key.toLowerCase() === "s") {
        void act("saved");
      } else if (event.key.toLowerCase() === "k") {
        void act("skipped");
      } else if (event.key.toLowerCase() === "a") {
        void act("applied");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [act, busy, job]);

  const saveInsights = async () => {
    if (!job) return;
    setBusy(true);
    try {
      const updated = await api.updateJobDetails(job.id, {
        user_notes: notes,
        interest_level: interest,
      });
      setJob(updated);
      setMessage("Notes and interest saved.");
    } catch {
      setMessage("Could not save notes.");
    } finally {
      setBusy(false);
    }
  };

  const keywordInsight = () => {
    if (!job || !profile?.preferred_keywords) return null;
    const keywords = profile.preferred_keywords
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    if (!keywords.length) return null;
    const text = `${job.title} ${job.description || ""}`.toLowerCase();
    const matched = keywords.filter((item) => text.includes(item.toLowerCase()));
    const missing = keywords.filter((item) => !text.includes(item.toLowerCase()));
    const ratio = Math.round((matched.length / keywords.length) * 100);
    return { matched, missing, ratio };
  };

  const insights = keywordInsight();

  return (
    <main className="space-y-4 text-black">
      <section className="rounded-xl border border-zinc-300 bg-white p-4 shadow-sm">
        <h1 className="text-2xl font-bold">Swipe Vacancies</h1>
        <p className="text-sm text-zinc-700">
          Jobs are sorted by your profile score and location relevance.
        </p>
        <p className="mt-1 text-xs text-zinc-600">
          Shortcuts: <kbd>S</kbd> Save, <kbd>K</kbd> Skip, <kbd>A</kbd> Apply
        </p>
      </section>

      <section className="rounded-xl border border-zinc-300 bg-white p-4 shadow-sm">
        {loading ? (
          <p>Loading next job...</p>
        ) : job ? (
          <div className="space-y-4">
            <JobCard job={job} />
            {insights ? (
              <section className="rounded-lg border border-zinc-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-zinc-900">Keyword Match</p>
                  <p className="rounded-full bg-cyan-50 px-3 py-1 text-sm font-bold text-cyan-700">
                    {insights.ratio}%
                  </p>
                </div>
                <p className="mt-2 text-xs text-zinc-500">
                  Your profile keywords found in this role.
                </p>
                <div className="mt-3 grid gap-2 md:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-zinc-700">High priority keywords</p>
                    <ul className="mt-1 space-y-1 text-sm">
                      {insights.matched.map((item) => (
                        <li key={item} className="rounded bg-cyan-50 px-2 py-1 text-cyan-700">
                          {item}
                        </li>
                      ))}
                      {insights.matched.length === 0 ? (
                        <li className="text-zinc-500">None found</li>
                      ) : null}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-zinc-700">Low priority / missing</p>
                    <ul className="mt-1 space-y-1 text-sm">
                      {insights.missing.map((item) => (
                        <li key={item} className="rounded bg-zinc-100 px-2 py-1 text-zinc-700">
                          {item}
                        </li>
                      ))}
                      {insights.missing.length === 0 ? (
                        <li className="text-zinc-500">All matched</li>
                      ) : null}
                    </ul>
                  </div>
                </div>
              </section>
            ) : null}
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
              <p className="mb-1 text-sm font-medium">Your notes</p>
              <textarea
                rows={3}
                className="w-full rounded-md border border-zinc-300 px-3 py-2"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Why this role is good/bad for you..."
              />
              <div className="mt-2 flex items-center gap-2">
                <label className="text-sm">Interest</label>
                <select
                  className="rounded-md border border-zinc-300 px-2 py-1"
                  value={interest}
                  onChange={(event) => setInterest(Number(event.target.value))}
                >
                  <option value={1}>1 - Low</option>
                  <option value={2}>2</option>
                  <option value={3}>3 - Medium</option>
                  <option value={4}>4</option>
                  <option value={5}>5 - High</option>
                </select>
                <button
                  className="rounded-md border border-zinc-400 bg-white px-3 py-1 text-sm"
                  onClick={saveInsights}
                  disabled={busy}
                >
                  Save Insights
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                className="rounded-md border border-zinc-400 bg-white px-4 py-2 font-medium"
                onClick={() => act("skipped")}
                disabled={busy}
              >
                Skip
              </button>
              <button
                className="rounded-md bg-emerald-600 px-4 py-2 font-medium text-white"
                onClick={() => act("saved")}
                disabled={busy}
              >
                Save
              </button>
              <button
                className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white"
                onClick={() => act("applied")}
                disabled={busy}
              >
                Apply (placeholder)
              </button>
            </div>
          </div>
        ) : (
          <p>No pending jobs. Import jobs first.</p>
        )}
      </section>

      {message && (
        <p className="rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm">
          {message}
        </p>
      )}
    </main>
  );
}
