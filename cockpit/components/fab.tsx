"use client";

import Link from "next/link";

export function Fab({
  href = "/capture",
  label = "+",
}: {
  href?: string;
  label?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="Neue Situation erfassen"
      className="fixed bottom-24 right-5 z-40 h-16 w-16 rounded-full bg-accent text-white text-3xl font-light flex items-center justify-center shadow-[0_12px_28px_rgba(232,90,44,0.45)] active:scale-95 transition-transform"
    >
      {label}
    </Link>
  );
}
