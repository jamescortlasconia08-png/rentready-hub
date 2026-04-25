import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type Language = "en" | "tl" | "ceb";

type Dict = Record<string, string>;

const translations: Record<Language, Dict> = {
  en: {
    // Header / nav
    "nav.features": "Features",
    "nav.dashboard": "Dashboard",
    "nav.how": "How it works",
    "nav.signin": "Sign in",
    "nav.getstarted": "Get started",

    // Hero
    "hero.badge": "Smart property management",
    "hero.title1": "All your rentals.",
    "hero.title2": "One smart system.",
    "hero.subtitle":
      "RENT-READY replaces scattered paper logs and chat threads with a single transparent hub for payments, utilities, and tenant communication.",
    "hero.cta.trial": "Start free trial",
    "hero.cta.demo": "See live demo",
    "hero.bullet.nofees": "No setup fees",
    "hero.bullet.cancel": "Cancel anytime",
    "hero.bullet.gdpr": "GDPR compliant",

    // CTA section
    "cta.title": "Ready to make renting transparent?",
    "cta.subtitle": "Join landladies and tenants already simplifying their rental life.",
    "cta.button": "Get started free",

    // Dashboard common
    "dash.overview": "Overview",
    "dash.properties": "Properties",
    "dash.payments": "Payments",
    "dash.bills": "Bills",
    "dash.messages": "Messages",
    "dash.collected": "Collected",
    "dash.pending": "Pending",
    "dash.occupancy": "Occupancy",
    "dash.recentpayments": "Recent payments",
    "dash.viewall": "View all",
    "dash.paid": "Paid",
    "dash.send": "Send",
    "dash.typemessage": "Type a message…",

    // Language switcher
    "lang.label": "Language",
    "lang.en": "English",
    "lang.tl": "Tagalog",
    "lang.ceb": "Bisaya",
  },
  tl: {
    "nav.features": "Mga Tampok",
    "nav.dashboard": "Dashboard",
    "nav.how": "Paano gumagana",
    "nav.signin": "Mag-sign in",
    "nav.getstarted": "Magsimula",

    "hero.badge": "Matalinong pamamahala ng ari-arian",
    "hero.title1": "Lahat ng inyong paupahan.",
    "hero.title2": "Isang matalinong sistema.",
    "hero.subtitle":
      "Pinapalitan ng RENT-READY ang nakakalat na papel at chat sa isang malinaw na hub para sa bayad, utilities, at komunikasyon ng nangungupahan.",
    "hero.cta.trial": "Subukan nang libre",
    "hero.cta.demo": "Tingnan ang demo",
    "hero.bullet.nofees": "Walang setup fee",
    "hero.bullet.cancel": "Kanselahin anumang oras",
    "hero.bullet.gdpr": "GDPR compliant",

    "cta.title": "Handa na bang gawing malinaw ang pag-uupa?",
    "cta.subtitle": "Sumali sa mga landlady at nangungupahan na pinapadali na ang kanilang buhay-paupahan.",
    "cta.button": "Magsimula nang libre",

    "dash.overview": "Pangkalahatang-tanaw",
    "dash.properties": "Mga Ari-arian",
    "dash.payments": "Mga Bayad",
    "dash.bills": "Mga Bill",
    "dash.messages": "Mga Mensahe",
    "dash.collected": "Nakolekta",
    "dash.pending": "Nakabinbin",
    "dash.occupancy": "Okupasyon",
    "dash.recentpayments": "Kamakailang bayad",
    "dash.viewall": "Tingnan lahat",
    "dash.paid": "Bayad na",
    "dash.send": "Ipadala",
    "dash.typemessage": "Magtype ng mensahe…",

    "lang.label": "Wika",
    "lang.en": "Ingles",
    "lang.tl": "Tagalog",
    "lang.ceb": "Bisaya",
  },
  ceb: {
    "nav.features": "Mga Bahin",
    "nav.dashboard": "Dashboard",
    "nav.how": "Unsaon paggana",
    "nav.signin": "Mag-sign in",
    "nav.getstarted": "Magsugod",

    "hero.badge": "Maalamong pagdumala sa propyedad",
    "hero.title1": "Tanan nimong abangan.",
    "hero.title2": "Usa ka maalamong sistema.",
    "hero.subtitle":
      "Gipulihan sa RENT-READY ang nagkatag nga papel ug chat sa usa ka tin-aw nga hub para sa bayad, utilities, ug komunikasyon sa nangabang.",
    "hero.cta.trial": "Sulayi libre",
    "hero.cta.demo": "Tan-awa ang demo",
    "hero.bullet.nofees": "Walay setup fee",
    "hero.bullet.cancel": "Kanselaha bisan kanus-a",
    "hero.bullet.gdpr": "GDPR compliant",

    "cta.title": "Andam na ba ka himuon nga tin-aw ang pag-abang?",
    "cta.subtitle": "Apil sa mga landlady ug nangabang nga nagpasayon na sa ilang kinabuhi-abangan.",
    "cta.button": "Magsugod libre",

    "dash.overview": "Kinatibuk-ang panan-aw",
    "dash.properties": "Mga Propyedad",
    "dash.payments": "Mga Bayad",
    "dash.bills": "Mga Bill",
    "dash.messages": "Mga Mensahe",
    "dash.collected": "Nakolekta",
    "dash.pending": "Wala pa mabayad",
    "dash.occupancy": "Okupasyon",
    "dash.recentpayments": "Bag-ong bayad",
    "dash.viewall": "Tan-awa tanan",
    "dash.paid": "Bayad na",
    "dash.send": "Ipadala",
    "dash.typemessage": "Pagsulat og mensahe…",

    "lang.label": "Pinulongan",
    "lang.en": "Iningles",
    "lang.tl": "Tagalog",
    "lang.ceb": "Bisaya",
  },
};

const STORAGE_KEY = "rr_language";

type Ctx = {
  lang: Language;
  setLang: (l: Language) => void;
  t: (key: string) => string;
};

const LanguageContext = createContext<Ctx | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem(STORAGE_KEY) as Language | null;
    if (saved && ["en", "tl", "ceb"].includes(saved)) setLangState(saved);
  }, []);

  const setLang = (l: Language) => {
    setLangState(l);
    if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, l);
  };

  const t = (key: string) => translations[lang][key] ?? translations.en[key] ?? key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
