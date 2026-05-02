"use client";

import { useState } from "react";
import { api } from "@/lib/api";

type AutoApplyResult = {
  selected_count: number;
  affected_count: number;
  dry_run: boolean;
  selected_job_ids: number[];
};

export default function AutoPilotPage() {
  const [maxJobs, setMaxJobs] = useState(10);
  const [result, setResult] = useState<AutoApplyResult | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const runPreview = async () => {
    setBusy(true);
    setMessage("");
    try {
      setResult(await api.previewAutoApply(maxJobs));
    } catch {
      setMessage("Preview failed.");
    } finally {
      setBusy(false);
    }
  };

  const runApply = async () => {
    setBusy(true);
    setMessage("");
    try {
      setResult(await api.runAutoApply(maxJobs));
      setMessage("Auto-apply executed. (Status changed to applied for selected jobs.)");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Run failed. Enable auto-apply in profile first.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="space-y-4 text-black">
      <section className="rounded-xl border border-zinc-300 bg-white p-4 shadow-sm">
        <h1 className="text-2xl font-bold">Auto Apply Engine</h1>
        <p className="text-sm text-zinc-700">
          Rules-based engine using your profile, location matching, and minimum score threshold.
        </p>
      </section>

      <section className="rounded-xl border border-zinc-300 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-sm font-medium">Max jobs per run</label>
          <input
            className="w-24 rounded-md border border-zinc-300 px-3 py-2"
            type="number"
            min={1}
            max={100}
            value={maxJobs}
            onChange={(e) => setMaxJobs(Number(e.target.value))}
          />
          <button
            className="rounded-md border border-zinc-400 bg-white px-4 py-2 font-medium"
            disabled={busy}
            onClick={runPreview}
          >
            Preview Selection
          </button>
          <button
            className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white"
            disabled={busy}
            onClick={runApply}
          >
            Run Auto-Apply
          </button>
        </div>
      </section>

      {result && (
        <section className="rounded-xl border border-zinc-300 bg-white p-4 shadow-sm">
          <h2 className="text-xl font-semibold">Result</h2>
          <ul className="mt-2 space-y-1 text-sm">
            <li>Selected: {result.selected_count}</li>
            <li>Affected: {result.affected_count}</li>
            <li>Dry run: {String(result.dry_run)}</li>
            <li>Job IDs: {result.selected_job_ids.join(", ") || "-"}</li>
          </ul>
        </section>
      )}

      {message && (
        <p className="rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm">
          {message}
        </p>
      )}
    </main>
  );
}
