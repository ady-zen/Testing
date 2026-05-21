import type { ReactNode } from "react";

type Tone = "paper" | "paper2" | "white" | "ink" | "accent";

const toneClass: Record<Tone, string> = {
  paper: "bg-paper text-ink",
  paper2: "bg-paper-2 text-ink",
  white: "bg-white text-ink",
  ink: "bg-ink text-white on-dark",
  accent: "bg-accent text-white on-dark",
};

// Dunkle Töne -> Nav schaltet auf weiße Typo (data-theme="dark").
const darkTones: Tone[] = ["ink", "accent"];

interface SectionProps {
  id?: string;
  tone?: Tone;
  className?: string;
  children: ReactNode;
  as?: "section" | "footer" | "div";
}

export default function Section({
  id,
  tone = "paper",
  className = "",
  children,
  as: Tag = "section",
}: SectionProps) {
  return (
    <Tag
      id={id}
      data-theme={darkTones.includes(tone) ? "dark" : "light"}
      className={`${toneClass[tone]} ${className}`}
    >
      {children}
    </Tag>
  );
}
