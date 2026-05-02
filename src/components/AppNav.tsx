"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearToken, getToken } from "@/lib/api";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/pipeline", label: "Job Tracker" },
  { href: "/swipe", label: "Swipe" },
  { href: "/import", label: "Import" },
  { href: "/autopilot", label: "Auto Apply" },
  { href: "/profile", label: "Profile" },
  { href: "/onboarding", label: "Onboarding" },
  { href: "/extension", label: "Extension" },
];

export default function AppNav() {
  const pathname = usePathname();
  const router = useRouter();
  const isLoggedIn = Boolean(getToken());

  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  return (
    <nav className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-2 p-4">
        <div className="mr-2 flex items-center gap-2">
          <div className="h-6 w-6 rounded bg-cyan-500" />
          <span className="text-xl font-bold text-zinc-900">JobSwipe</span>
        </div>
        {isLoggedIn
          ? links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-md px-3 py-2 text-sm font-medium transition ${
                active
                  ? "bg-cyan-50 text-cyan-700"
                  : "text-zinc-700 hover:bg-zinc-100"
              }`}
            >
              {link.label}
            </Link>
          );
        })
          : (
            <>
              <Link href="/" className="ml-2 text-sm font-medium text-zinc-700 hover:text-zinc-900">
                Product
              </Link>
              <Link href="/login" className="ml-auto rounded-full border border-cyan-600 px-4 py-2 text-sm font-semibold text-cyan-700">
                Log In
              </Link>
              <Link href="/register" className="rounded-full bg-cyan-600 px-4 py-2 text-sm font-semibold text-white">
                Sign Up
              </Link>
            </>
          )}
        {isLoggedIn ? (
          <button
            className="ml-auto rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
            onClick={() => {
              clearToken();
              router.replace("/");
            }}
          >
            Logout
          </button>
        ) : null}
      </div>
    </nav>
  );
}
