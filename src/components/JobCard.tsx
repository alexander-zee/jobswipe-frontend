"use client";

import Image from "next/image";
import { Job } from "@/lib/api";

const logoLoader = ({ src }: { src: string }) => src;

export default function JobCard({ job }: { job: Job }) {
  return (
    <div className="rounded-lg border border-zinc-300 bg-zinc-50 p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {job.logo_url ? (
            <Image
              loader={logoLoader}
              unoptimized
              src={job.logo_url}
              alt={`${job.company} logo`}
              width={56}
              height={56}
              className="h-14 w-14 rounded-lg border border-zinc-200 bg-white object-contain"
            />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-100 text-xl font-bold text-black">
              {job.company.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-sm text-zinc-700">Company</p>
            <h3 className="text-2xl font-bold text-black">{job.company}</h3>
            <p className="mt-2 text-sm text-zinc-700">Role</p>
            <p className="text-lg font-semibold text-black">{job.title}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-zinc-700">Match score</p>
          <p className="text-3xl font-bold text-black">{job.score}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {job.category && <Pill value={job.category} />}
        {job.job_location && <Pill value={job.job_location} />}
        {job.job_type && <Pill value={job.job_type} />}
        {job.salary && job.salary !== "-" && <Pill value={job.salary} />}
        {job.interest_level ? <Pill value={`Interest ${job.interest_level}/5`} /> : null}
      </div>

      {job.tags ? (
        <p className="mt-3 text-sm text-zinc-700">
          <span className="font-medium text-black">Tags:</span> {job.tags}
        </p>
      ) : null}

      {job.source_url ? (
        <a
          className="mt-3 inline-flex items-center rounded-md border border-zinc-400 bg-white px-3 py-2 text-sm font-medium text-black hover:bg-zinc-100"
          href={job.source_url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open original listing
        </a>
      ) : null}

      <p className="mt-4 text-sm font-medium text-black">Full vacancy details</p>
      <div className="mt-2 max-h-96 overflow-y-auto whitespace-pre-wrap rounded-md border border-zinc-200 bg-white p-4 text-sm leading-relaxed text-black">
        {job.description || "No description provided."}
      </div>

      {job.user_notes ? (
        <div className="mt-3 rounded-md border border-zinc-200 bg-white p-3">
          <p className="text-xs font-semibold text-zinc-500">Your notes</p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-black">{job.user_notes}</p>
        </div>
      ) : null}
    </div>
  );
}

function Pill({ value }: { value: string }) {
  return (
    <span className="rounded-full border border-zinc-300 bg-white px-3 py-1 text-xs font-medium text-black">
      {value}
    </span>
  );
}
