/**
 * Zentrale Konfiguration für ADY Group.
 * Platzhalter/Annahmen sind mit TODO(ady) markiert und müssen vor Live-Gang
 * gegen verbindliche Quellen (Firmenbuch, echte Kontaktdaten) geprüft werden.
 */

export const site = {
  brand: "ADY.GROUP",
  legalName: "ADY Holding GmbH",
  claim: "Aus Struktur entsteht Wohlstand.",
  positioning: "Architects of Digital Intelligence",
  region: "Bregenz · Bodensee",

  contact: {
    email: "kontakt@ady.group",
    // TODO(ady): Telefonnummer verifizieren — Annahme, vor Live-Gang prüfen.
    phoneDisplay: "+43 699 1 7777 41",
    phoneHref: "tel:+436991777741",
    street: "Kornmarktstraße 6",
    city: "6900 Bregenz",
    country: "AT",
  },

  legal: {
    // TODO(ady): Felder gegen aktuellen Firmenbuchauszug prüfen (Annahmen).
    firmenbuchnummer: "FN 556244 g",
    uid: "ATU76915867",
    geschaeftsfuehrer: "Sascha Moc",
    firmenbuchgericht: "Landesgericht Feldkirch", // [ANNAHME]
  },

  founder: {
    name: "Sascha Moc",
    // TODO(ady): Echtes Portrait einsetzen — bis dahin Platzhalter sichtbar lassen.
    photo: null as string | null,
  },
} as const;

export type Site = typeof site;
