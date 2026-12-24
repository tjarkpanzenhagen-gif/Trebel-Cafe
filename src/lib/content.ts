export const SITE_URL = "https://dastrebelcafetribsees.de";

export const contact = {
  phone: "038320 649921",
  email: "trebelcafe@gmx.de",
  address: "Tribsees, Mecklenburg-Vorpommern",
  mapsUrl: "https://www.google.com/maps/place/Trebel+Caf%C3%A9/@54.0949137,12.7550876,643m/data=!3m2!1e3!4b1!4m6!3m5!1s0x47ac7dae9b7f237b:0xe944cc3786181c03!8m2!3d54.0949106!4d12.7576625!16s%2Fg%2F11kptknq_r?entry=ttu&g_ep=EgoyMDI2MDQxMi4wIKXMDSoASAFQAw%3D%3D",
  instagramUrl: "https://www.instagram.com/dastrebelcafe/",
};

export const hours = {
  open: "Donnerstag – Montag: 9:00 – 17:00 Uhr",
  closed: "Dienstag & Mittwoch: geschlossen",
};

export const closures2026 = [
  "14. – 23. Juli 2026",
  "13. – 28. Oktober 2026",
  "21. Dezember 2026 – 6. Januar 2027",
];

// Machine-readable version of closures2026 — keep both in sync
export const closurePeriods = [
  { from: "2026-07-14", to: "2026-07-23" },
  { from: "2026-10-13", to: "2026-10-28" },
  { from: "2026-12-21", to: "2027-01-06" },
];

export const buffetDates = [
  {
    date: "Dezember 2026",
    detail: "Datum auf Anfrage",
    note: "Reservierung erforderlich",
  },
];

export const partners = [
  { name: "Vorsicht Geschmack", product: "Wurstwaren", icon: "SausageIcon" as const },
  { name: "Alter Pfarrhof", product: "Milchprodukte und Brot", icon: "MilkBottleIcon" as const },
  { name: "Eis Engelchen", product: "Eis aus der Manufaktur", icon: "IceCream02Icon" as const },
  { name: "Gutes aus Neuenrost", product: "Marmelade, Aufstriche und Pesto", icon: "JarIcon" as const },
  { name: "Dilling's", product: "Eier und Kartoffeln", icon: "EggsIcon" as const },
];

export const promises = [
  {
    title: "Frisch vor Ort",
    text: "Unsere Kuchen, Torten und Eintöpfe werden täglich frisch in unserer eigenen Küche zubereitet.",
  },
  {
    title: "Familienbetrieb",
    text: "Das Trebel Café wird von Familie Wendel-Bigalke geführt. Do bis Mo von 9 bis 17 Uhr für euch geöffnet.",
  },
  {
    title: "Aus der Region",
    text: "Eis und Brot beziehen wir von regionalen Anbietern aus der Umgebung.",
  },
];
