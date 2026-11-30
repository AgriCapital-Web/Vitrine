import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, Tag, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const PROMO_START = "2026-11-30";
const PROMO_END = "2027-01-01";

const copy = {
  fr: {
    label: "Offre spéciale",
    title: "Votre plantation à prix réduit",
    intro: "Profitez de notre offre spéciale de fin d’année pour concrétiser votre ambition agricole.",
    standard: "sur le coût global, quelle que soit la superficie",
    large: "dès 10 hectares",
    period: "Du 1er au 31 décembre 2026",
    cta: "Découvrir nos offres",
    close: "Fermer l’offre promotionnelle",
    open: "Découvrir la promotion de fin d’année AgriCapital",
    referralTitle: "Vous êtes déjà client AgriCapital ?",
    referral: "Parrainez un proche et bénéficiez de 50 % de réduction à l’hectare.",
    note: "Offre valable du 1er au 31 décembre 2026 à 23h59.",
  },
  en: {
    label: "Special offer",
    title: "Your plantation at a reduced price",
    intro: "Take advantage of our year-end offer and make your agricultural plans a reality.",
    standard: "off the total cost, whatever the area",
    large: "from 10 hectares",
    period: "December 1–31, 2026",
    cta: "Explore our offers",
    close: "Close promotional offer",
    open: "Discover AgriCapital’s year-end promotion",
    referralTitle: "Already an AgriCapital client?",
    referral: "Refer a friend and get 50% off per hectare.",
    note: "Offer valid from December 1 to December 31, 2026 at 11:59 p.m.",
  },
  ar: {
    label: "عرض خاص",
    title: "مزرعتك بسعر مخفض",
    intro: "استفد من عرض نهاية العام لتحويل طموحك الزراعي إلى واقع.",
    standard: "خصم من التكلفة الإجمالية مهما كانت المساحة",
    large: "ابتداءً من 10 هكتارات",
    period: "من 1 إلى 31 ديسمبر 2026",
    cta: "اكتشف عروضنا",
    close: "إغلاق العرض الترويجي",
    open: "اكتشف عرض نهاية العام من AgriCapital",
    referralTitle: "هل أنت بالفعل من عملاء AgriCapital؟",
    referral: "أحِل شخصًا تعرفه واستفد من تخفيض بنسبة 50٪ لكل هكتار.",
    note: "العرض ساري من 1 إلى 31 ديسمبر 2026 الساعة 11:59 مساءً.",
  },
  es: {
    label: "Oferta especial",
    title: "Su plantación a precio reducido",
    intro: "Aproveche nuestra oferta de fin de año para hacer realidad su objetivo agrícola.",
    standard: "de descuento sobre el coste total, sin importar la superficie",
    large: "desde 10 hectáreas",
    period: "Del 1 al 31 de diciembre de 2026",
    cta: "Descubrir nuestras ofertas",
    close: "Cerrar la oferta promocional",
    open: "Descubrir la promoción de fin de año de AgriCapital",
    referralTitle: "¿Ya es cliente de AgriCapital?",
    referral: "Recomiende a un allegado y obtenga un 50 % de descuento por hectárea.",
    note: "Oferta válida del 1 al 31 de diciembre de 2026 a las 23:59.",
  },
  de: {
    label: "Sonderangebot",
    title: "Ihre Plantage zum reduzierten Preis",
    intro: "Nutzen Sie unser Jahresendangebot und verwirklichen Sie Ihre landwirtschaftlichen Ziele.",
    standard: "Rabatt auf die Gesamtkosten, unabhängig von der Fläche",
    large: "ab 10 Hektar",
    period: "Vom 1. bis 31. Dezember 2026",
    cta: "Angebote entdecken",
    close: "Angebot schließen",
    open: "Jahresendangebot von AgriCapital entdecken",
    referralTitle: "Sind Sie bereits AgriCapital-Kunde?",
    referral: "Empfehlen Sie eine nahestehende Person und erhalten Sie 50 % Rabatt pro Hektar.",
    note: "Angebot gültig vom 1. bis 31. Dezember 2026 um 23:59 Uhr.",
  },
  zh: {
    label: "特别优惠",
    title: "以优惠价格拥有您的种植园",
    intro: "把握年终优惠，让您的农业目标成为现实。",
    standard: "所有面积均可享总费用折扣",
    large: "10公顷起",
    period: "2026年12月1日至12月31日",
    cta: "查看优惠",
    close: "关闭优惠信息",
    open: "了解 AgriCapital 年终优惠",
    referralTitle: "您已经是 AgriCapital 的客户吗？",
    referral: "推荐一位亲友，每公顷可享受 50% 优惠。",
    note: "优惠有效期为2026年12月1日至12月31日23:59。",
  },
} as const;

function getAbidjanDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Abidjan",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function isPromotionActive() {
  const date = getAbidjanDate();
  return date >= PROMO_START && date < PROMO_END;
}

export default function AnniversaryFloat() {
  const { language } = useLanguage();
  const [active, setActive] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const t = copy[language] ?? copy.fr;
  const isRTL = language === "ar";

  useEffect(() => {
    const refresh = () => setActive(isPromotionActive());
    refresh();

    // Recheck periodically and when a tab becomes visible so the offer
    // disappears automatically at midnight in Côte d’Ivoire.
    const interval = window.setInterval(refresh, 30_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  if (!active || dismissed) return null;

  return (
    <>
      <style>{`
        @keyframes ac-promo-pulse {
          0%, 100% { box-shadow: 0 8px 26px rgba(6, 78, 59, .22); }
          50% { box-shadow: 0 10px 32px rgba(217, 160, 48, .34); }
        }
        .ac-promo-trigger { animation: ac-promo-pulse 3.2s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .ac-promo-trigger { animation: none !important; }
        }
      `}</style>

      <aside
        aria-label={t.label}
        dir={isRTL ? "rtl" : "ltr"}
        className="fixed bottom-[max(6.25rem,calc(env(safe-area-inset-bottom)+5.75rem))] right-3 z-[70] sm:right-6"
      >
        {expanded && (
          <section
            id="agricapital-year-end-promo"
            role="dialog"
            aria-labelledby="ac-promo-title"
            aria-modal="false"
            className="mb-3 w-[min(21rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-amber-300/70 bg-white shadow-2xl shadow-emerald-950/20 dark:border-amber-700/50 dark:bg-slate-950"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-800 to-emerald-700 p-4 text-white">
              <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full border-[18px] border-white/5" />
              <div className="relative flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white p-1">
                    <img src="/Logo_AgriCapital_-V2-4.png" alt="AgriCapital" className="h-full w-full object-contain" />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-[.16em] text-amber-200">{t.label}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  aria-label={t.close}
                  className="rounded-full p-1.5 text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <X size={17} />
                </button>
              </div>
              <h2 id="ac-promo-title" className="relative mt-4 max-w-[17rem] text-xl font-extrabold leading-tight sm:text-2xl">{t.title}</h2>
              <p className="relative mt-2 text-sm leading-relaxed text-emerald-50/90">{t.intro}</p>
            </div>

            <div className="space-y-3 p-4">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 dark:border-emerald-900 dark:bg-emerald-950/60">
                  <p className="text-3xl font-black leading-none tracking-tight text-emerald-800 dark:text-emerald-300">−10%</p>
                  <p className="mt-2 text-[11px] font-medium leading-snug text-emerald-950 dark:text-emerald-100">{t.standard}</p>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/50">
                  <p className="text-3xl font-black leading-none tracking-tight text-amber-700 dark:text-amber-300">−15%</p>
                  <p className="mt-2 text-[11px] font-semibold leading-snug text-amber-950 dark:text-amber-100">{t.large}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <CalendarDays size={15} className="shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>{t.period}</span>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3 dark:border-amber-900/70 dark:bg-amber-950/30">
                <p className="text-xs font-extrabold text-emerald-950 dark:text-amber-100">{t.referralTitle}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">{t.referral}</p>
              </div>

              <a
                href="/solutions"
                onClick={() => setExpanded(false)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              >
                {t.cta}
                <ArrowRight size={16} className={isRTL ? "rotate-180" : ""} />
              </a>
              <p className="text-center text-[10px] leading-relaxed text-slate-400">{t.note}</p>
            </div>
          </section>
        )}

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            aria-controls="agricapital-year-end-promo"
            aria-label={t.open}
            className="ac-promo-trigger group flex items-center gap-2 rounded-full border border-amber-300/80 bg-emerald-800 px-3 py-2.5 text-white transition hover:-translate-y-0.5 hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 sm:gap-3 sm:px-4"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-400 text-emerald-950">
              <Tag size={18} strokeWidth={2.5} />
            </span>
            <span className="text-left leading-tight">
              <span className="block text-[10px] font-bold uppercase tracking-[.15em] text-amber-200">{t.label}</span>
              <span className="block text-sm font-extrabold sm:text-base">10% / 15%</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label={t.close}
            className="rounded-full border border-slate-200 bg-white/95 p-1.5 text-slate-500 shadow transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <X size={14} />
          </button>
        </div>
      </aside>
    </>
  );
}
