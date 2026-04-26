export type Status =
  | "new"
  | "focus"
  | "clarifying"
  | "offer_to_make"
  | "offer_sent"
  | "follow_up"
  | "won"
  | "lost_paused";

export type Category =
  | "website"
  | "webshop"
  | "marketing"
  | "ai_automation"
  | "consulting"
  | "other";

export type Priority = "low" | "medium" | "high";

export const STATUS_LABEL: Record<Status, string> = {
  new: "Neu",
  focus: "Fokus",
  clarifying: "Klärung",
  offer_to_make: "Angebot offen",
  offer_sent: "Angebot raus",
  follow_up: "Nachfassen",
  won: "Gewonnen",
  lost_paused: "Pausiert",
};

export const CATEGORY_LABEL: Record<Category, string> = {
  website: "Website",
  webshop: "Webshop",
  marketing: "Marketing",
  ai_automation: "KI / Automatisierung",
  consulting: "Beratung",
  other: "Sonstiges",
};

export type TimelineEntry = {
  date: string;
  kind: "Erstkontakt" | "Gespräch" | "Update" | "Angebot" | "Notiz";
  text: string;
};

export type Opportunity = {
  id: string;
  title: string;
  company: string;
  contact?: { name: string; role?: string };
  category: Category;
  status: Status;
  priority: Priority;
  next_step?: string;
  next_step_date?: string;
  current_state: string;
  current_state_updated_at: string;
  potential_value?: number;
  source?: string;
  timeline: TimelineEntry[];
  last_touched: string;
};

export const OPPS: Opportunity[] = [
  {
    id: "mueller-website",
    title: "Müller GmbH – Website Relaunch",
    company: "Müller GmbH",
    contact: { name: "Hr. Müller", role: "Geschäftsführer" },
    category: "website",
    status: "offer_to_make",
    priority: "high",
    next_step: "Angebot nachfassen",
    next_step_date: "2026-04-24",
    current_state:
      "Müller will einen Relaunch der Firmenseite, Budget rund 15 k €. Entscheidung intern bis KW 19. Wichtig: SEO-Migration, Mehrsprachigkeit DE/EN. Kontakt heiß, war schon bei Wettbewerber im Pitch.",
    current_state_updated_at: "2026-04-24",
    potential_value: 15000,
    source: "Website-Formular",
    last_touched: "2026-04-24",
    timeline: [
      {
        date: "2026-04-24",
        kind: "Update",
        text: "Angebot versendet, Antwort bis Freitag erwartet.",
      },
      {
        date: "2026-04-22",
        kind: "Gespräch",
        text: "Telefonat mit Hr. Müller. Will Pitch nächste Woche, Budget ca. 15k.",
      },
      {
        date: "2026-04-19",
        kind: "Erstkontakt",
        text: "Anfrage über Website-Formular.",
      },
    ],
  },
  {
    id: "schmidt-beratung",
    title: "Schmidt KG – Beratung E-Commerce-Strategie",
    company: "Schmidt KG",
    contact: { name: "Fr. Schmidt", role: "Inhaberin" },
    category: "consulting",
    status: "follow_up",
    priority: "medium",
    next_step: "Termin bestätigen",
    next_step_date: "2026-04-25",
    current_state:
      "Strategie-Workshop für Shop-Neuausrichtung. Termin vorgeschlagen, Bestätigung steht aus.",
    current_state_updated_at: "2026-04-23",
    potential_value: 4500,
    source: "Empfehlung",
    last_touched: "2026-04-23",
    timeline: [
      {
        date: "2026-04-23",
        kind: "Notiz",
        text: "Terminvorschlag rausgeschickt, keine Rückmeldung.",
      },
      {
        date: "2026-04-18",
        kind: "Gespräch",
        text: "Erstgespräch, Bedarf Strategie-Workshop.",
      },
    ],
  },
  {
    id: "bauer-seo",
    title: "Bauer AG – SEO Audit & Setup",
    company: "Bauer AG",
    contact: { name: "Hr. Krug", role: "Marketing-Leitung" },
    category: "marketing",
    status: "focus",
    priority: "high",
    next_step: "Erstangebot rausschicken",
    next_step_date: "2026-04-26",
    current_state:
      "Bauer will SEO-Audit + initiales Setup. Internationale Domains. Budget noch offen, erwartet Vorschlag.",
    current_state_updated_at: "2026-04-22",
    potential_value: 9000,
    source: "LinkedIn",
    last_touched: "2026-04-22",
    timeline: [
      {
        date: "2026-04-22",
        kind: "Gespräch",
        text: "Discovery-Call, Bauer will SEO-Audit + Setup.",
      },
      {
        date: "2026-04-20",
        kind: "Erstkontakt",
        text: "Anfrage via LinkedIn, vorab kurz gemailt.",
      },
    ],
  },
  {
    id: "lange-co",
    title: "Lange & Co. – Discovery",
    company: "Lange & Co.",
    category: "consulting",
    status: "clarifying",
    priority: "medium",
    next_step: "Discovery-Call vorbereiten",
    next_step_date: "2026-04-26",
    current_state:
      "Anfrage für Beratungsmandat, Thema noch unscharf. Discovery-Call angesetzt.",
    current_state_updated_at: "2026-04-21",
    last_touched: "2026-04-21",
    timeline: [
      {
        date: "2026-04-21",
        kind: "Notiz",
        text: "Call-Termin gefunden, Agenda offen.",
      },
    ],
  },
  {
    id: "petersen-website",
    title: "Petersen GmbH – Website",
    company: "Petersen GmbH",
    contact: { name: "Hr. Petersen" },
    category: "website",
    status: "offer_to_make",
    priority: "medium",
    next_step: "Angebot fertigstellen",
    next_step_date: "2026-04-30",
    current_state:
      "Klassischer Website-Relaunch, Petersen hat Briefing geschickt. Angebot in Arbeit.",
    current_state_updated_at: "2026-04-20",
    potential_value: 8500,
    last_touched: "2026-04-20",
    timeline: [
      {
        date: "2026-04-20",
        kind: "Notiz",
        text: "Briefing gelesen, Eckpunkte für Angebot skizziert.",
      },
      {
        date: "2026-04-17",
        kind: "Erstkontakt",
        text: "Anfrage per Mail.",
      },
    ],
  },
  {
    id: "lange-ki",
    title: "Lange GmbH – KI-Projekt",
    company: "Lange GmbH",
    category: "ai_automation",
    status: "focus",
    priority: "high",
    current_state:
      "Sehr heißes Erstgespräch zu Automatisierung im Service. Nächster Schritt fehlt.",
    current_state_updated_at: "2026-04-23",
    potential_value: 22000,
    source: "Empfehlung",
    last_touched: "2026-04-23",
    timeline: [
      {
        date: "2026-04-23",
        kind: "Gespräch",
        text: "Erstgespräch, Lange will KI-Service-Bot, sehr interessiert.",
      },
    ],
  },
  {
    id: "fischer-shop",
    title: "Fischer Manufaktur – Webshop",
    company: "Fischer Manufaktur",
    contact: { name: "Fr. Fischer" },
    category: "webshop",
    status: "offer_sent",
    priority: "medium",
    next_step: "Nachfassen",
    next_step_date: "2026-04-29",
    current_state:
      "Shopify-Migration, Angebot raus, wartet auf Rückmeldung.",
    current_state_updated_at: "2026-04-21",
    potential_value: 12000,
    last_touched: "2026-04-21",
    timeline: [
      {
        date: "2026-04-21",
        kind: "Angebot",
        text: "Angebot per Mail rausgeschickt.",
      },
      {
        date: "2026-04-15",
        kind: "Gespräch",
        text: "Anforderungen geklärt: Shopify, ~150 Produkte.",
      },
    ],
  },
  {
    id: "becker-marketing",
    title: "Becker & Partner – Social Media",
    company: "Becker & Partner",
    category: "marketing",
    status: "new",
    priority: "low",
    current_state: "Kurze Anfrage über Kontaktformular, noch nichts Konkretes.",
    current_state_updated_at: "2026-04-25",
    last_touched: "2026-04-25",
    timeline: [
      {
        date: "2026-04-25",
        kind: "Erstkontakt",
        text: "Formular-Eingang, Themenwunsch Social Ads.",
      },
    ],
  },
  {
    id: "weber-pause",
    title: "Weber GmbH – Webshop-Erweiterung",
    company: "Weber GmbH",
    category: "webshop",
    status: "lost_paused",
    priority: "low",
    current_state: "Budget aktuell nicht da, Wiedervorlage Q3.",
    current_state_updated_at: "2026-03-10",
    last_touched: "2026-03-10",
    timeline: [
      {
        date: "2026-03-10",
        kind: "Notiz",
        text: "Weber pausiert, Wiedervorlage in Q3.",
      },
    ],
  },
  {
    id: "huber-won",
    title: "Huber Bau – Website",
    company: "Huber Bau",
    category: "website",
    status: "won",
    priority: "medium",
    current_state: "Auftrag bestätigt, Kickoff terminiert.",
    current_state_updated_at: "2026-04-15",
    potential_value: 11500,
    last_touched: "2026-04-15",
    timeline: [
      {
        date: "2026-04-15",
        kind: "Notiz",
        text: "Auftrag bestätigt.",
      },
    ],
  },
];

export function getOpp(id: string): Opportunity | undefined {
  return OPPS.find((o) => o.id === id);
}

export const TODAY = "2026-04-26";

export function isOverdue(opp: Opportunity): boolean {
  return !!opp.next_step_date && opp.next_step_date < TODAY;
}

export function isToday(opp: Opportunity): boolean {
  return opp.next_step_date === TODAY;
}

export function isHotWithoutStep(opp: Opportunity): boolean {
  return (
    opp.priority === "high" &&
    !opp.next_step_date &&
    opp.status !== "won" &&
    opp.status !== "lost_paused"
  );
}

export function daysSince(dateStr: string): number {
  const d1 = new Date(dateStr).getTime();
  const d2 = new Date(TODAY).getTime();
  return Math.floor((d2 - d1) / (1000 * 60 * 60 * 24));
}

export function formatDateShort(dateStr?: string): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  const days = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
  const months = [
    "Jan",
    "Feb",
    "Mär",
    "Apr",
    "Mai",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Okt",
    "Nov",
    "Dez",
  ];
  return `${days[d.getDay()]}, ${d.getDate()}. ${months[d.getMonth()]}`;
}

export function formatRelative(dateStr: string): string {
  const days = daysSince(dateStr);
  if (days === 0) return "heute";
  if (days === 1) return "gestern";
  if (days < 0) return `in ${-days} T.`;
  if (days < 14) return `vor ${days} T.`;
  if (days < 60) return `vor ${Math.floor(days / 7)} W.`;
  return `vor ${Math.floor(days / 30)} M.`;
}
