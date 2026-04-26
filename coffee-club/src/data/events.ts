export type EventStatus = "open" | "waitlist" | "full" | "past";

export type CoffeeEvent = {
  date: string;
  weekday: string;
  time: string;
  city: string;
  location: string;
  title: string;
  description: string;
  status: EventStatus;
};

export const events: CoffeeEvent[] = [
  {
    date: "2026-05-17",
    weekday: "Sonntag",
    time: "10:00 – 12:30",
    city: "Köln",
    location: "Café Kontor, Ehrenfeld",
    title: "Vol. 7 – Fokus & Konzentration",
    description:
      "Wie schützen wir Aufmerksamkeit in einer Welt, die sie permanent kapert? Eine Runde mit Texten, Erfahrungen und vielen Espressi.",
    status: "open",
  },
  {
    date: "2026-06-14",
    weekday: "Sonntag",
    time: "10:00 – 12:30",
    city: "Düsseldorf",
    location: "Wird zwei Wochen vorher bekannt gegeben",
    title: "Vol. 8 – Was wir mit Geld machen",
    description:
      "Persönliche Finanzen jenseits von Spreadsheet-Optimierung. Werte, Entscheidungen, Unbequemes.",
    status: "waitlist",
  },
  {
    date: "2026-07-12",
    weekday: "Sonntag",
    time: "10:00 – 12:30",
    city: "Köln",
    location: "tba",
    title: "Vol. 9 – Sommerausgabe",
    description:
      "Outdoor-Variante, Cold-Brew statt Espresso, längere Runde, kleinere Gruppe.",
    status: "open",
  },
];

const STATUS_LABEL: Record<EventStatus, string> = {
  open: "Plätze frei",
  waitlist: "Warteliste",
  full: "Ausgebucht",
  past: "Vergangen",
};

export function statusLabel(status: EventStatus): string {
  return STATUS_LABEL[status];
}

export function formatDate(dateIso: string): { day: string; month: string } {
  const d = new Date(dateIso);
  const day = d.toLocaleDateString("de-DE", { day: "2-digit" });
  const month = d.toLocaleDateString("de-DE", { month: "short" }).replace(".", "");
  return { day, month };
}
