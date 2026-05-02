"use client";

import { FormEvent, useEffect, useState } from "react";
import { ImportResponse, ImportRun, api } from "@/lib/api";

const availableSources = ["remotive", "arbeitnow"];

export default function ImportPage() {
  const [query, setQuery] = useState("software engineer");
  const [limitPerSource, setLimitPerSource] = useState(20);
  const [selectedSources, setSelectedSources] = useState<string[]>(["remotive"]);
  const [dryRun, setDryRun] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [importSummary, setImportSummary] = useState<ImportResponse | null>(null);
  const [runs, setRuns] = useState<ImportRun[]>([]);
  const [jobForm, setJobForm] = useState({
    title: "",
    company: "",
    description: "",
    score: 0,
  });

  const loadRuns = async () => {
    try {
      setRuns(await api.getImportRuns(20));
    } catch {
      // ignore non-blocking
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadRuns();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const toggleSource = (source: string) => {
    setSelectedSources((prev) => {
      if (prev.includes(source)) {
        const next = prev.filter((item) => item !== source);
        return next.length ? next : [source];
      }
      return [...prev, source];
    });
  };

  const runImport = async () => {
    setBusy(true);
    setMessage("");
    try {
      const data = await api.importJobs({
        query,
        sources: selectedSources,
        limit_per_source: limitPerSource,
        dry_run: dryRun,
      });
      setImportSummary(data);
      setMessage(
        dryRun
          ? `Dry-run: ${data.imported_count} new candidates, ${data.duplicate_count} duplicates.`
          : `Imported ${data.imported_count} jobs. ${data.duplicate_count} duplicates skipped.`,
      );
      await loadRuns();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Import failed.");
    } finally {
      setBusy(false);
    }
  };

  const addManualJob = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await api.createJob(jobForm);
      setMessage("Manual job added.");
      setJobForm({ title: "", company: "", description: "", score: 0 });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not add job.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="space-y-4 text-black">
      <section className="rounded-xl border border-zinc-300 bg-white p-4 shadow-sm">
        <h1 className="text-2xl font-bold">Multi-Source Discovery Import</h1>
        <p className="text-sm text-zinc-700">
          Query multiple sources in one run, dedupe results, and ingest clean jobs.
        </p>

        <div className="mt-3 grid gap-3">
          <div className="flex flex-wrap gap-2">
            {availableSources.map((source) => (
              <button
                key={source}
                type="button"
                className={`rounded-md border px-3 py-2 text-sm ${
                  selectedSources.includes(source)
                    ? "border-black bg-black text-white"
                    : "border-zinc-300 bg-white text-black"
                }`}
                onClick={() => toggleSource(source)}
              >
                {source}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              className="rounded-md border border-zinc-300 px-3 py-2"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search query"
            />
            <input
              className="w-32 rounded-md border border-zinc-300 px-3 py-2"
              type="number"
              value={limitPerSource}
              min={1}
              max={50}
              onChange={(event) => setLimitPerSource(Number(event.target.value))}
            />
            <label className="flex items-center gap-2 rounded-md border border-zinc-300 px-3 py-2 text-sm">
              <input
                type="checkbox"
                checked={dryRun}
                onChange={(event) => setDryRun(event.target.checked)}
              />
              Dry run
            </label>
            <button
              type="button"
              className="rounded-md bg-violet-700 px-4 py-2 font-medium text-white"
              disabled={busy}
              onClick={runImport}
            >
              Run Import
            </button>
          </div>
        </div>
      </section>

      {importSummary ? (
        <section className="rounded-xl border border-zinc-300 bg-white p-4 shadow-sm">
          <h2 className="text-xl font-semibold">Import Summary</h2>
          <p className="mt-2 text-sm text-zinc-700">
            Imported: {importSummary.imported_count} | Duplicates: {importSummary.duplicate_count} |
            Failed: {importSummary.failed_count}
          </p>
          <div className="mt-3 grid gap-2">
            {importSummary.source_results.map((result) => (
              <div
                key={result.source}
                className="rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm"
              >
                <p className="font-medium">{result.source}</p>
                <p>
                  fetched {result.fetched}, imported {result.imported}, duplicates {result.duplicates},
                  failed {result.failed}
                </p>
                {result.message ? <p className="text-zinc-600">{result.message}</p> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="rounded-xl border border-zinc-300 bg-white p-4 shadow-sm">
        <h2 className="text-xl font-semibold">Recent Import Runs</h2>
        {runs.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-700">No import runs yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-left">
                  <th className="p-2">ID</th>
                  <th className="p-2">Sources</th>
                  <th className="p-2">Query</th>
                  <th className="p-2">Imported</th>
                  <th className="p-2">Duplicates</th>
                  <th className="p-2">Failed</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => (
                  <tr key={run.id} className="border-b border-zinc-100">
                    <td className="p-2">{run.id}</td>
                    <td className="p-2">{run.sources}</td>
                    <td className="p-2">{run.query}</td>
                    <td className="p-2">{run.imported_count}</td>
                    <td className="p-2">{run.duplicate_count}</td>
                    <td className="p-2">{run.failed_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-zinc-300 bg-white p-4 shadow-sm">
        <h2 className="text-xl font-semibold">Add Manual Job</h2>
        <form className="mt-3 grid gap-3" onSubmit={addManualJob}>
          <input
            required
            className="rounded-md border border-zinc-300 px-3 py-2"
            placeholder="Role title"
            value={jobForm.title}
            onChange={(event) => setJobForm((prev) => ({ ...prev, title: event.target.value }))}
          />
          <input
            className="rounded-md border border-zinc-300 px-3 py-2"
            placeholder="Company (optional)"
            value={jobForm.company}
            onChange={(event) =>
              setJobForm((prev) => ({ ...prev, company: event.target.value }))
            }
          />
          <textarea
            className="rounded-md border border-zinc-300 px-3 py-2"
            placeholder="Description"
            rows={4}
            value={jobForm.description}
            onChange={(event) =>
              setJobForm((prev) => ({ ...prev, description: event.target.value }))
            }
          />
          <input
            className="w-28 rounded-md border border-zinc-300 px-3 py-2"
            type="number"
            min={0}
            max={100}
            value={jobForm.score}
            onChange={(event) =>
              setJobForm((prev) => ({ ...prev, score: Number(event.target.value) }))
            }
          />
          <button
            type="submit"
            className="w-fit rounded-md bg-black px-4 py-2 font-medium text-white"
            disabled={busy}
          >
            Add Job
          </button>
        </form>
      </section>

      {message && (
        <p className="rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm">
          {message}
        </p>
      )}
    </main>
  );
}
