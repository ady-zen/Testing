export const site = {
  name: "Coffee Club",
  claim: "Gute Gespräche brauchen guten Kaffee.",
  subline:
    "Ein Vormittag, eine kleine Runde, eine Espressomaschine. " +
    "Coffee Club bringt Menschen zusammen, die sich austauschen wollen – " +
    "ehrlich, neugierig, ohne Networking-Phrasen.",
  nextEventTeaser: "Nächste Runde: siehe Termine",
  contactEmail: "hallo@coffeeclub.example",
  mailtoSubject: "Anmeldung Coffee Club",
  mailtoBody:
    "Hallo,%0D%0A%0D%0Aich möchte mich für den nächsten Coffee Club anmelden.%0D%0A%0D%0AName:%0D%0AWunschtermin:%0D%0A%0D%0ABis bald!",
  social: {
    instagram: "https://instagram.com/",
    linkedin: "https://linkedin.com/",
  },
  about: {
    headline: "Was ist Coffee Club?",
    paragraphs: [
      "Coffee Club ist ein wiederkehrendes, kleines Format für ehrliche Gespräche bei richtig gutem Kaffee. Keine Bühne, keine Pitches, keine Visitenkarten-Stapel.",
      "Wir treffen uns in wechselnden Cafés und Spaces, hören uns gegenseitig zu, und lassen Themen entstehen, statt sie zu inszenieren. Wer kommt, kommt aus Interesse – nicht aus Pflicht.",
    ],
    pillars: [
      { title: "Espresso", text: "Ein Handwerk, das wir feiern." },
      { title: "Gespräche", text: "Tief statt schnell. Zuhören zählt." },
      { title: "Ideen", text: "Was bleibt, wenn der Kaffee leer ist." },
    ],
  },
  signup: {
    headline: "Platz sichern",
    text: "Die Runden sind klein – meist 8 bis 12 Plätze. Schreib uns kurz eine Mail mit deinem Wunschtermin, und wir melden uns innerhalb von 48 Stunden zurück.",
    note: "Wir speichern deine Mail nur für die Antwort. Mehr dazu im Datenschutz.",
  },
} as const;
