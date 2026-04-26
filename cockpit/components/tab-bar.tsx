"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function TabBar() {
  const pathname = usePathname();
  const hideOn = ["/capture", "/review"];
  if (hideOn.some((p) => pathname.startsWith(p))) return null;

  const isHeute = pathname === "/";
  const isPipeline = pathname.startsWith("/pipeline");

  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 pointer-events-none">
      <div className="mx-auto max-w-[440px] px-4 pb-4 pt-2">
        <div className="pointer-events-auto bg-surface/90 backdrop-blur border border-line rounded-full flex items-center justify-around h-14 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
          <Link
            href="/"
            className={`flex-1 text-center text-meta py-2 ${
              isHeute ? "text-ink font-semibold" : "text-muted"
            }`}
          >
            Heute
          </Link>
          <Link
            href="/pipeline"
            className={`flex-1 text-center text-meta py-2 ${
              isPipeline ? "text-ink font-semibold" : "text-muted"
            }`}
          >
            Pipeline
          </Link>
        </div>
      </div>
    </nav>
  );
}
