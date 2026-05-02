import Link from "next/link";

export default function HomePage() {
  return (
    <main className="space-y-8 text-black">
      <section className="rounded-2xl border border-zinc-200 bg-white px-8 py-14 text-center shadow-sm">
        <h1 className="mx-auto max-w-4xl text-5xl font-extrabold leading-tight text-zinc-900">
          Your entire job search.
          <br />
          Powered by one profile.
        </h1>
        <p className="mx-auto mt-5 max-w-3xl text-lg text-zinc-700">
          Get personalized job recommendations, tailor resumes, track your applications and move
          faster with JobSwipe.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link
            href="/register"
            className="rounded-full bg-cyan-600 px-8 py-3 text-base font-bold text-white hover:bg-cyan-500"
          >
            Sign up - It&apos;s Free
          </Link>
          <Link
            href="/dashboard"
            className="rounded-full border border-cyan-600 px-8 py-3 text-base font-bold text-cyan-700 hover:bg-cyan-50"
          >
            Open Dashboard
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <FeatureCard title="Job Matches" desc="Ranked matches from multi-source imports." />
        <FeatureCard title="Copilot Extension" desc="Autofill workflow placeholder screens." />
        <FeatureCard title="Resume Builder" desc="Resume upload and profile completion journey." />
        <FeatureCard title="Job Tracker" desc="Kanban pipeline for all your applications." />
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-3xl font-bold text-zinc-900">Get started with JobSwipe</h2>
        <p className="mt-2 text-zinc-700">
          Complete the same style of onboarding flow and start tracking immediately.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <StepCard
            title="Complete your profile"
            desc="Add preferences, locations and role priorities."
            href="/onboarding"
            cta="Start onboarding"
          />
          <StepCard
            title="Download extension"
            desc="Extension flow placeholder with install prompt."
            href="/extension"
            cta="View extension flow"
          />
          <StepCard
            title="View your first match"
            desc="Swipe and see keyword fit + tracker updates."
            href="/swipe"
            cta="Go to swipe"
          />
        </div>
      </section>
    </main>
  );
}

function FeatureCard({ title, desc }: { title: string; desc: string }) {
  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
      <h3 className="font-bold text-zinc-900">{title}</h3>
      <p className="mt-1 text-sm text-zinc-600">{desc}</p>
    </article>
  );
}

function StepCard({
  title,
  desc,
  href,
  cta,
}: {
  title: string;
  desc: string;
  href: string;
  cta: string;
}) {
  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-4">
      <h3 className="font-bold text-zinc-900">{title}</h3>
      <p className="mt-2 text-sm text-zinc-700">{desc}</p>
      <Link
        href={href}
        className="mt-4 inline-block rounded-md bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-500"
      >
        {cta}
      </Link>
    </article>
  );
}
