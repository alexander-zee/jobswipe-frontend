"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

const steps = [
  "Roles",
  "Education",
  "Experience",
  "Work Authorization",
  "EEO",
  "Skills",
  "Personal",
  "Links",
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [resumeName, setResumeName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const next = () => setStep((prev) => Math.min(prev + 1, steps.length - 1));
  const back = () => setStep((prev) => Math.max(prev - 1, 0));

  const complete = (event: FormEvent) => {
    event.preventDefault();
    router.push("/extension");
  };

  return (
    <main className="space-y-4 text-black">
      <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-zinc-500">
          {steps.map((label, index) => (
            <button
              key={label}
              onClick={() => setStep(index)}
              className={`border-b-2 pb-1 ${
                step === index ? "border-cyan-600 text-cyan-700" : "border-transparent"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <form onSubmit={complete} className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-extrabold text-zinc-900">
          {step === 0 && "Where would you like to start?"}
          {step === 1 && "Tell us about your education."}
          {step === 2 && "Now, let's show off your work experience."}
          {step === 3 && "Next, add your work authorization details."}
          {step === 4 && "Add your equal employment information."}
          {step === 5 && "Let's capture your top skills."}
          {step === 6 && "Personal information."}
          {step === 7 && "Add relevant profile links."}
        </h1>

        <p className="mt-2 text-zinc-600">
          This should take ~5 minutes. Progress is saved in this session.
        </p>

        <div className="mt-6 space-y-4">
          {step === 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              <Card title="Get Personalized Recommendations" desc="Discover curated roles for your profile." />
              <Card title="Build Resume & Autofill Applications" desc="Prepare profile details for one-click flows." />
            </div>
          ) : null}

          {step === 1 ? (
            <div className="grid gap-3 md:grid-cols-2">
              <input className="rounded-md border border-zinc-300 px-3 py-2" placeholder="School" />
              <input className="rounded-md border border-zinc-300 px-3 py-2" placeholder="Degree" />
            </div>
          ) : null}

          {step === 2 ? (
            <div className="grid gap-3 md:grid-cols-2">
              <input className="rounded-md border border-zinc-300 px-3 py-2" placeholder="Company" />
              <input className="rounded-md border border-zinc-300 px-3 py-2" placeholder="Position title" />
              <input className="rounded-md border border-zinc-300 px-3 py-2" placeholder="Start date" />
              <input className="rounded-md border border-zinc-300 px-3 py-2" placeholder="End date" />
            </div>
          ) : null}

          {step === 3 ? (
            <div className="grid gap-3 md:grid-cols-2">
              <input className="rounded-md border border-zinc-300 px-3 py-2" placeholder="Current country" />
              <select className="rounded-md border border-zinc-300 px-3 py-2">
                <option>Need sponsorship?</option>
                <option>No</option>
                <option>Yes</option>
              </select>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-3">
              <input className="w-full rounded-md border border-zinc-300 px-3 py-2" placeholder="Ethnicity (optional)" />
              <div className="flex gap-2">
                {["Yes", "No", "Decline"].map((item) => (
                  <button key={item} type="button" className="rounded-md border border-zinc-300 px-4 py-2 text-sm">
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {step === 5 ? (
            <div className="space-y-2">
              <input className="w-full rounded-md border border-zinc-300 px-3 py-2" placeholder="High priority keywords (comma separated)" />
              <input className="w-full rounded-md border border-zinc-300 px-3 py-2" placeholder="Low priority keywords (comma separated)" />
            </div>
          ) : null}

          {step === 6 ? (
            <div className="grid gap-3 md:grid-cols-2">
              <input
                className="rounded-md border border-zinc-300 px-3 py-2"
                placeholder="First name"
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
              />
              <input
                className="rounded-md border border-zinc-300 px-3 py-2"
                placeholder="Last name"
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
              />
            </div>
          ) : null}

          {step === 7 ? (
            <div className="space-y-3">
              <input className="w-full rounded-md border border-zinc-300 px-3 py-2" placeholder="LinkedIn URL" />
              <input className="w-full rounded-md border border-zinc-300 px-3 py-2" placeholder="Portfolio URL" />
              <div className="rounded-md border border-dashed border-zinc-300 bg-zinc-50 p-6 text-center">
                <p className="text-sm text-zinc-600">Upload your resume</p>
                <input
                  type="file"
                  className="mx-auto mt-2 block"
                  onChange={(event) =>
                    setResumeName(event.target.files?.[0]?.name || "")
                  }
                />
                {resumeName ? (
                  <p className="mt-2 text-xs text-zinc-500">Uploaded: {resumeName}</p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-8 flex items-center justify-between">
          <button
            type="button"
            onClick={back}
            disabled={step === 0}
            className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-semibold disabled:opacity-40"
          >
            Back
          </button>
          {step < steps.length - 1 ? (
            <button
              type="button"
              onClick={next}
              className="rounded-md bg-cyan-600 px-6 py-2 text-sm font-bold text-white"
            >
              Continue
            </button>
          ) : (
            <button
              type="submit"
              className="rounded-md bg-cyan-600 px-6 py-2 text-sm font-bold text-white"
            >
              Get Started
            </button>
          )}
        </div>
      </form>
    </main>
  );
}

function Card({ title, desc }: { title: string; desc: string }) {
  return (
    <article className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
      <p className="font-bold text-zinc-900">{title}</p>
      <p className="mt-1 text-sm text-zinc-700">{desc}</p>
      <div className="mt-3 h-28 rounded-md border border-zinc-200 bg-white" />
    </article>
  );
}
