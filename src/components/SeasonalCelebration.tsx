import { useEffect, useState } from "react";
import { Gift, Sparkles, X } from "lucide-react";
import "./seasonal-celebration.css";

type Celebration = {
  id: string;
  title: string;
  message: string;
  category: "civil" | "religious" | "family" | "international" | "commercial";
  month: number;
  day: number;
};

type ActiveCelebration = Celebration & { year: number; dateKey: string; startsAt: number; endsAt: number; theme: string };

const fixedCelebrations: Celebration[] = [
  { id: "new-year", title: "Bonne année", message: "Que cette nouvelle année ouvre la voie à de belles réalisations, à la santé et à la prospérité. Merci de faire grandir l’avenir avec AgriCapital.", category: "civil", month: 1, day: 1 },
  { id: "valentines-day", title: "Bonne Saint-Valentin", message: "En cette journée dédiée à l’amour et à l’affection, AgriCapital vous souhaite de beaux moments de partage avec ceux qui comptent.", category: "commercial", month: 2, day: 14 },
  { id: "womens-day", title: "Bonne Journée internationale des droits des femmes", message: "À toutes les femmes qui entreprennent, construisent, transmettent et font avancer nos communautés : honneur à votre courage et à votre contribution.", category: "international", month: 3, day: 8 },
  { id: "labour-day", title: "Bonne fête du Travail", message: "Nous célébrons le travail, le savoir-faire et l’engagement de toutes celles et ceux qui bâtissent l’avenir chaque jour. Bonne fête du Travail !", category: "civil", month: 5, day: 1 },
  { id: "africa-day", title: "Bonne Journée de l’Afrique", message: "Célébrons la richesse de notre continent, ses talents, ses cultures et son immense potentiel. Ensemble, cultivons l’avenir de l’Afrique.", category: "international", month: 5, day: 25 },
  { id: "childrens-day", title: "Bonne Journée de l’enfant africain", message: "Chaque enfant mérite de grandir, d’apprendre et de rêver dans un environnement sûr et plein d’opportunités. Pensons à leur avenir.", category: "international", month: 6, day: 16 },
  { id: "environment-day", title: "Bonne Journée mondiale de l’environnement", message: "Protéger la terre, préserver les ressources et transmettre un environnement durable : chaque geste compte pour les générations futures.", category: "international", month: 6, day: 5 },
  { id: "music-day", title: "Bonne fête de la Musique", message: "La musique rassemble, inspire et fait vivre nos cultures. AgriCapital souhaite une belle fête de la Musique à tous les artistes et mélomanes.", category: "international", month: 6, day: 21 },
  { id: "independence-day", title: "Bonne fête de l’Indépendance", message: "En ce 7 août, célébrons la Côte d’Ivoire, son histoire, son unité et son avenir. Bonne fête nationale à toutes et à tous !", category: "civil", month: 8, day: 7 },
  { id: "assumption", title: "Bonne fête de l’Assomption", message: "AgriCapital souhaite une belle fête de l’Assomption à toutes celles et ceux qui la célèbrent.", category: "religious", month: 8, day: 15 },
  { id: "peace-day", title: "Journée nationale de la Paix", message: "La paix se construit chaque jour par le respect, le dialogue et la solidarité. Cultivons ensemble un avenir de paix en Côte d’Ivoire.", category: "civil", month: 11, day: 15 },
  { id: "all-saints", title: "Bonne fête de la Toussaint", message: "En cette journée de la Toussaint, AgriCapital adresse ses pensées respectueuses à toutes les familles qui se recueillent et honorent la mémoire de leurs proches.", category: "religious", month: 11, day: 1 },
  { id: "halloween", title: "Bonne fête d’Halloween", message: "Une petite pensée festive pour cette journée pleine de créativité, de partage et de sourires. Belle célébration à tous !", category: "commercial", month: 10, day: 31 },
  { id: "christmas", title: "Joyeux Noël", message: "Que cette fête apporte paix, joie et espérance à vos familles. Toute l’équipe AgriCapital vous souhaite un merveilleux Noël.", category: "religious", month: 12, day: 25 },
];

function utcDate(year: number, month: number, day: number) {
  return new Date(Date.UTC(year, month - 1, day));
}

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return utcDate(year, month, day);
}

function addDays(date: Date, amount: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + amount);
  return result;
}

function nthWeekdayOfMonth(year: number, month: number, weekday: number, occurrence: number) {
  const first = utcDate(year, month, 1);
  const offset = (weekday - first.getUTCDay() + 7) % 7;
  return utcDate(year, month, 1 + offset + (occurrence - 1) * 7);
}

function lastSundayOfMay(year: number) {
  const last = utcDate(year, 6, 0);
  return utcDate(year, 5, last.getUTCDay() === 0 ? last.getUTCDate() : last.getUTCDate() - last.getUTCDay());
}

function islamicDateForGregorian(date: Date): { month: number; day: number } | null {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      timeZone: "Africa/Abidjan",
      month: "numeric",
      day: "numeric",
    }).formatToParts(date);
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return { month: Number(values.month), day: Number(values.day) };
  } catch {
    return null;
  }
}

nd((item) => item.dateKey === today) ?? null;
}

function wasShown(key: string) {
  try { return window.sessionStorage.getItem(key) === "1"; } catch { return false; }
}
function markShown(key: string) {
  try { window.sessionStorage.setItem(key, "1"); } catch { /* Storage may be unavailable. */ }
}

const SeasonalCelebration = () => {
  const [campaign, setCampaign] = useState<ActiveCelebration | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const refresh = () => {
      const active = getScheduledCampaign();
      setCampaign(active);
      if (!active) {
        setOpen(false);
        return;
      }
      const key = "agricapital-seasonal-" + active.year + "-" + active.id + "-v5";
      if (!wasShown(key)) setOpen(true);
    };
    refresh();
    const interval = window.setInterval(refresh, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!campaign || !open) return;
    const key = "agricapital-seasonal-" + campaign.year + "-" + campaign.id + "-v5";
    const timer = window.setTimeout(() => {
      markShown(key);
      setOpen(false);
    }, 15_000);
    return () => window.clearTimeout(timer);
  }, [campaign?.year, campaign?.id, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!campaign) return null;
  const key = "agricapital-seasonal-" + campaign.year + "-" + campaign.id + "-v5";
  const theme = campaign.month % 4;
  const collapse = () => {
    markShown(key);
    setOpen(false);
  };

  return (
    <>
      {!open && (
        <button type="button" className="seasonal-launcher" onClick={() => setOpen(true)} aria-label={"Afficher le message : " + campaign.title}>
          <span className="seasonal-launcher-icon"><Gift size={17} /></span>
          <span>{campaign.title}</span>
          <Sparkles size={14} className="seasonal-launcher-sparkle" />
        </button>
      )}
      {open && (
        <div className="seasonal-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) collapse(); }}>
          <section className={"seasonal-card seasonal-theme-" + theme} role="dialog" aria-modal="true" aria-labelledby="seasonal-title">
            <button type="button" className="seasonal-close" onClick={collapse} aria-label="Fermer"><X size={19} /></button>
            <video className="seasonal-video" autoPlay muted loop playsInline preload="metadata" aria-hidden="true">
              <source src="/media/834041078_1797933064409136.mp4" type="video/mp4" />
            </video>
            <div className="seasonal-video-shade" aria-hidden="true" />
            <div className="seasonal-decoration" aria-hidden="true">
              {["✦", "✧", "✦", "✧"].map((symbol, index) => <span key={index} style={{ "--ornament-index": index } as React.CSSProperties}>{symbol}</span>)}
            </div>
            <div className="seasonal-brand"><img src="/Logo_AgriCapital_-V2-4.png" alt="AgriCapital" /></div>
            <p className="seasonal-kicker">AGRICAPITAL · CÉLÉBRONS ENSEMBLE</p>
            <h2 id="seasonal-title">{campaign.title}</h2>
            <div className="seasonal-rule" />
            <p className="seasonal-message">{campaign.message}</p>
            <p className="seasonal-signature">Investir la terre. Cultiver l’avenir.</p>
            <button type="button" className="seasonal-continue" onClick={collapse}>Continuer la visite</button>
          </section>
        </div>
      )}
    </>
  );
};

export default SeasonalCelebration;
