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

type ActiveCelebration = Celebration & { year: number; dateKey: string };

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

function islamicCelebrations(year: number): ActiveCelebration[] {
  const found: ActiveCelebration[] = [];
  const wanted = [
    { month: 1, day: 1, id: "islamic-new-year", title: "Bonne année musulmane", message: "À l’occasion de la nouvelle année hégirienne, AgriCapital adresse ses meilleurs vœux de paix, de santé et de bénédictions à toute la communauté musulmane.", category: "religious" as const, offset: 0 },
    { month: 3, day: 12, id: "maouloud", title: "Bonne célébration du Maouloud", message: "En cette journée de commémoration du Maouloud, AgriCapital adresse ses pensées respectueuses et ses vœux de paix à toute la communauté musulmane.", category: "religious" as const, offset: 1 },
    { month: 9, day: 27, id: "laylat-al-qadr", title: "Bonne Nuit du Destin", message: "En cette période spirituelle de la Nuit du Destin, AgriCapital souhaite paix, recueillement et bénédictions à toute la communauté musulmane.", category: "religious" as const, offset: 1 },
    { month: 10, day: 1, id: "eid-al-fitr", title: "Bonne fête de l’Aïd el-Fitr", message: "À l’occasion de l’Aïd el-Fitr, AgriCapital souhaite une excellente fête à toute la communauté musulmane. Paix, partage et fraternité à toutes les familles.", category: "religious" as const, offset: 0 },
    { month: 12, day: 10, id: "eid-al-adha", title: "Bonne fête de la Tabaski", message: "À l’occasion de la Tabaski, AgriCapital adresse ses meilleurs vœux de paix, de partage et de solidarité à toute la communauté musulmane.", category: "religious" as const, offset: 0 },
  ];

  const start = utcDate(year, 1, 1);
  const end = utcDate(year, 12, 31);
  for (let cursor = start; cursor <= end; cursor = addDays(cursor, 1)) {
    const islamic = islamicDateForGregorian(cursor);
    if (!islamic) continue;
    for (const item of wanted) {
      if (islamic.month !== item.month || islamic.day !== item.day) continue;
      const actual = addDays(cursor, item.offset);
      found.push({
        id: item.id,
        title: item.title,
        message: item.message,
        category: item.category,
        month: actual.getUTCMonth() + 1,
        day: actual.getUTCDate(),
        year,
        dateKey: dateKey(actual),
      });
    }
  }
  return found;
}

function getCurrentAbidjanDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Abidjan",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return { year: Number(values.year), month: Number(values.month), day: Number(values.day) };
}

function getCelebrationForToday(): ActiveCelebration | null {
  const { year, month, day } = getCurrentAbidjanDate();
  const today = dateKey(utcDate(year, month, day));
  const celebrations: ActiveCelebration[] = fixedCelebrations.map((item) => ({
    ...item,
    year,
    dateKey: dateKey(utcDate(year, item.month, item.day)),
  }));

  const easter = easterSunday(year);
  const easterEvents = [
    { id: "good-friday", title: "Vendredi saint", message: "En cette journée de recueillement, AgriCapital adresse ses pensées respectueuses à toutes les personnes qui observent cette célébration.", offset: -2 },
    { id: "easter", title: "Joyeuses fêtes de Pâques", message: "Que Pâques soit pour chacun un temps d’espérance, de paix et de renouveau. Toute l’équipe AgriCapital vous souhaite de belles fêtes.", offset: 0 },
    { id: "easter-monday", title: "Bon lundi de Pâques", message: "Toute l’équipe AgriCapital vous souhaite un agréable lundi de Pâques, placé sous le signe de la paix, du partage et de l’espérance.", offset: 1 },
    { id: "ascension", title: "Bonne fête de l’Ascension", message: "AgriCapital souhaite une belle fête de l’Ascension à toutes celles et ceux qui la célèbrent.", offset: 39 },
    { id: "pentecost", title: "Bonne fête de Pentecôte", message: "Que cette fête soit un moment de paix, de fraternité et de renouveau. Bonne Pentecôte à toutes et à tous.", offset: 49 },
    { id: "whit-monday", title: "Bon lundi de Pentecôte", message: "AgriCapital vous souhaite un agréable lundi de Pentecôte, dans la paix et le partage.", offset: 50 },
  ];
  for (const event of easterEvents) {
    const date = addDays(easter, event.offset);
    celebrations.push({
      id: event.id, title: event.title, message: event.message, category: "religious",
      month: date.getUTCMonth() + 1, day: date.getUTCDate(), year, dateKey: dateKey(date),
    });
  }

  const mothersDay = lastSundayOfMay(year);
  celebrations.push({
    id: "mothers-day", title: "Bonne fête des Mères",
    message: "À toutes les mamans, celles qui donnent la vie, accompagnent, éduquent et transmettent : AgriCapital vous célèbre et vous souhaite une merveilleuse fête des Mères.",
    category: "family", month: 5, day: mothersDay.getUTCDate(), year, dateKey: dateKey(mothersDay),
  });
  const fathersDay = nthWeekdayOfMonth(year, 6, 0, 3);
  celebrations.push({
    id: "fathers-day", title: "Bonne fête des Pères",
    message: "À tous les papas, pour leur présence, leurs efforts et les valeurs qu’ils transmettent : AgriCapital vous souhaite une très belle fête des Pères.",
    category: "family", month: 6, day: fathersDay.getUTCDate(), year, dateKey: dateKey(fathersDay),
  });

  celebrations.push(...islamicCelebrations(year));
  return celebrations.find((item) => item.dateKey === today) ?? null;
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
    const active = getCelebrationForToday();
    if (!active) return;
    setCampaign(active);
    const key = "agricapital-seasonal-" + active.year + "-" + active.id + "-v4";
    if (wasShown(key)) return;
    setOpen(true);
    const timer = window.setTimeout(() => {
      markShown(key);
      setOpen(false);
    }, 8000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!campaign) return null;
  const key = "agricapital-seasonal-" + campaign.year + "-" + campaign.id + "-v4";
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
