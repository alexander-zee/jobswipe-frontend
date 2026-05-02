"use client";

import { FormEvent, useEffect, useState } from "react";
import { Profile, api } from "@/lib/api";

const emptyProfile: Profile = {
  preferred_keywords: "",
  avoid_keywords: "",
  preferred_categories: "",
  preferred_locations: "",
  remote_only: false,
  auto_apply_enabled: false,
  auto_apply_min_score: 80,
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .getProfile()
      .then(setProfile)
      .catch(() => setMessage("Could not load profile."));
  }, []);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const saved = await api.saveProfile(profile);
      setProfile(saved);
      setMessage("Profile saved. Pending jobs re-scored with location + preference matching.");
    } catch {
      setMessage("Could not save profile.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="space-y-4 text-black">
      <section className="rounded-xl border border-zinc-300 bg-white p-4 shadow-sm">
        <h1 className="text-2xl font-bold">Candidate Profile</h1>
        <p className="text-sm text-zinc-700">
          This profile powers ranking and auto-apply. Location preferences are used as a strong matching signal.
        </p>
      </section>

      <form onSubmit={save} className="rounded-xl border border-zinc-300 bg-white p-4 shadow-sm">
        <div className="grid gap-3">
          <Field
            label="Preferred keywords"
            value={profile.preferred_keywords}
            onChange={(v) => setProfile((p) => ({ ...p, preferred_keywords: v }))}
            placeholder="react, python, backend"
          />
          <Field
            label="Avoid keywords"
            value={profile.avoid_keywords}
            onChange={(v) => setProfile((p) => ({ ...p, avoid_keywords: v }))}
            placeholder="internship, commission"
          />
          <Field
            label="Preferred categories"
            value={profile.preferred_categories}
            onChange={(v) => setProfile((p) => ({ ...p, preferred_categories: v }))}
            placeholder="Software Development, Data"
          />
          <Field
            label="Preferred locations"
            value={profile.preferred_locations}
            onChange={(v) => setProfile((p) => ({ ...p, preferred_locations: v }))}
            placeholder="Amsterdam, Netherlands, Europe"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={profile.remote_only}
              onChange={(e) =>
                setProfile((p) => ({ ...p, remote_only: e.target.checked }))
              }
            />
            Prefer remote-only compatible jobs
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={profile.auto_apply_enabled}
              onChange={(e) =>
                setProfile((p) => ({ ...p, auto_apply_enabled: e.target.checked }))
              }
            />
            Enable auto-apply engine (status changes only)
          </label>
          <div>
            <label className="mb-1 block text-sm font-medium">Auto-apply minimum score</label>
            <input
              className="w-32 rounded-md border border-zinc-300 px-3 py-2"
              type="number"
              min={0}
              max={100}
              value={profile.auto_apply_min_score}
              onChange={(e) =>
                setProfile((p) => ({
                  ...p,
                  auto_apply_min_score: Number(e.target.value),
                }))
              }
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-fit rounded-md bg-black px-4 py-2 text-white"
          >
            Save Profile
          </button>
        </div>
      </form>

      {message && (
        <p className="rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm">
          {message}
        </p>
      )}
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <input
        className="w-full rounded-md border border-zinc-300 px-3 py-2"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}
