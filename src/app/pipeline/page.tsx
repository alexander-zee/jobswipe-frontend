"use client";

import { useCallback, useEffect, useState } from "react";
import { Job, JobStatus, api } from "@/lib/api";

const statuses: JobStatus[] = ["pending", "saved", "applied", "skipped"];
const sourceFilters = ["all", "remotive", "arbeitnow", "manual"];
const columnConfig: Array<{ status: JobStatus; label: string }> = [
  { status: "pending", label: "MATCHED" },
  { status: "saved", label: "SAVED" },
  { status: "applied", label: "APPLIED" },
  { status: "skipped", label: "SKIPPED" },
];

export default function PipelinePage() {
  const [jobsByStatus, setJobsByStatus] = useState<Record<JobStatus, Job[]>>({
    pending: [],
    saved: [],
    applied: [],
    skipped: [],
  });
  const [activeTab, setActiveTab] = useState<"active" | "archived">("active");
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("all");
  const [message, setMessage] = useState("");

  const load = useCallback(async (text: string, activeSource: string) => {
    try {
      const byStatus = await Promise.all(
        statuses.map(async (status) => {
          if (text.trim()) {
            return api.searchJobs(
              text.trim(),
              status,
              300,
              activeSource === "all" ? undefined : activeSource,
            );
          }
          const all = await api.getJobs(status, 300);
          return activeSource === "all"
            ? all
            : all.filter((job) => (job.source_name || "manual") === activeSource);
        }),
      );
      setJobsByStatus({
        pending: byStatus[0],
        saved: byStatus[1],
        applied: byStatus[2],
        skipped: byStatus[3],
      });
    } catch {
      setMessage("Could not load jobs list.");
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load(search, source);
    }, 0);
    return () => clearTimeout(timer);
  }, [load, search, source]);

  const onSearch = async () => {
    await load(search, source);
  };

  const toggleArchive = async (job: Job) => {
    try {
      await api.updateJobDetails(job.id, { archived: !job.archived });
      await load(search, source);
    } catch {
      setMessage("Could not update archive state.");
    }
  };

  const moveTo = async (job: Job, status: Exclude<JobStatus, "pending">) => {
    try {
      await api.updateJobStatus(job.id, status);
      await load(search, source);
    } catch {
      setMessage("Could not move job.");
    }
  };

  return (
    <main className="space-y-4 text-black">
      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h1 className="text-4xl font-bold text-zinc-900">Your Job Tracker</h1>
        <div className="mt-4 flex items-center gap-6">
          <p className="text-sm font-semibold text-zinc-700">
            {Object.values(jobsByStatus).reduce((acc, items) => acc + items.length, 0)} TOTAL JOBS
          </p>
          <button
            className={`border-b-2 pb-1 text-sm font-semibold ${
              activeTab === "active"
                ? "border-cyan-600 text-cyan-700"
                : "border-transparent text-zinc-500"
            }`}
            onClick={() => setActiveTab("active")}
          >
            Active
          </button>
          <button
            className={`border-b-2 pb-1 text-sm font-semibold ${
              activeTab === "archived"
                ? "border-cyan-600 text-cyan-700"
                : "border-transparent text-zinc-500"
            }`}
            onClick={() => setActiveTab("archived")}
          >
            Archived
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <input
            className="min-w-72 rounded-md border border-zinc-300 px-3 py-2 text-sm"
            placeholder="Search title/company/location/tags"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <button
            className="rounded-md border border-zinc-400 bg-white px-3 py-2 text-sm"
            onClick={onSearch}
          >
            Search
          </button>
          <button
            className="rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm"
            onClick={() => {
              setSearch("");
              void load("", source);
            }}
          >
            Clear
          </button>
          <select
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
            value={source}
            onChange={(event) => setSource(event.target.value)}
          >
            {sourceFilters.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="grid min-w-[1100px] grid-cols-4 gap-3">
            {columnConfig.map((column) => {
              const jobs = jobsByStatus[column.status].filter((job) =>
                activeTab === "active" ? !job.archived : Boolean(job.archived),
              );
              return (
                <div
                  key={column.status}
                  className="rounded-lg border border-zinc-200 bg-zinc-50/70"
                >
                  <div className="flex items-center justify-between border-b border-zinc-200 px-3 py-2">
                    <p className="text-sm font-bold tracking-wide text-zinc-800">
                      {column.label}
                    </p>
                    <p className="text-xs font-semibold text-zinc-500">{jobs.length}</p>
                  </div>
                  <div className="max-h-[65vh] space-y-2 overflow-y-auto p-2">
                    {jobs.length === 0 ? (
                      <p className="rounded-md border border-dashed border-zinc-300 bg-white p-3 text-xs text-zinc-500">
                        No jobs
                      </p>
                    ) : (
                      jobs.map((job) => (
                        <article
                          key={job.id}
                          className="rounded-md border border-zinc-200 bg-white p-3 shadow-sm"
                        >
                          <p className="line-clamp-2 text-sm font-semibold text-zinc-900">
                            {job.title}
                          </p>
                          <p className="mt-1 text-xs text-zinc-600">{job.company}</p>
                          <p className="text-xs text-zinc-500">
                            {(job.source_name || "manual").toUpperCase()}{" "}
                            {job.job_location ? `• ${job.job_location}` : ""}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1 text-[11px] text-zinc-600">
                            <span className="rounded bg-zinc-100 px-2 py-0.5">
                              Score {job.score}
                            </span>
                            <span className="rounded bg-zinc-100 px-2 py-0.5">
                              Interest {job.interest_level || 3}/5
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-1">
                            {job.source_url ? (
                              <a
                                href={job.source_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded border border-zinc-300 px-2 py-1 text-[11px] hover:bg-zinc-100"
                              >
                                Open
                              </a>
                            ) : null}
                            <button
                              className="rounded border border-zinc-300 px-2 py-1 text-[11px] hover:bg-zinc-100"
                              onClick={() => void toggleArchive(job)}
                            >
                              {job.archived ? "Unarchive" : "Archive"}
                            </button>
                            {column.status !== "saved" ? (
                              <button
                                className="rounded border border-zinc-300 px-2 py-1 text-[11px] hover:bg-zinc-100"
                                onClick={() => void moveTo(job, "saved")}
                              >
                                Save
                              </button>
                            ) : null}
                            {column.status !== "applied" ? (
                              <button
                                className="rounded border border-zinc-300 px-2 py-1 text-[11px] hover:bg-zinc-100"
                                onClick={() => void moveTo(job, "applied")}
                              >
                                Apply
                              </button>
                            ) : null}
                          </div>
                        </article>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {message && (
        <p className="rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm">
          {message}
        </p>
      )}
    </main>
  );
}
