"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, clearToken, getToken } from "@/lib/api";

const publicPaths = ["/", "/login", "/register"];

export default function AuthShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [email, setEmail] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      const token = getToken();
      const isPublic = publicPaths.includes(pathname);

      if (!token && !isPublic) {
        router.replace("/login");
        setChecked(true);
        return;
      }

      if (!token && isPublic) {
        setChecked(true);
        return;
      }

      api
        .me()
        .then((me) => {
          setEmail(me.email);
          if (pathname === "/login" || pathname === "/register") {
            router.replace("/dashboard");
          }
        })
        .catch(() => {
          clearToken();
          if (!isPublic) router.replace("/login");
        })
        .finally(() => setChecked(true));
    }, 0);
    return () => clearTimeout(timer);
  }, [pathname, router]);

  if (!checked) {
    return (
      <div className="mx-auto max-w-6xl p-8 text-sm text-zinc-300">
        Loading account...
      </div>
    );
  }

  return (
    <>
      {!publicPaths.includes(pathname) && email ? (
        <div className="mx-auto flex w-full max-w-7xl justify-end px-4 pt-3 text-xs text-zinc-500">
          signed in as {email}
        </div>
      ) : null}
      {children}
    </>
  );
}
