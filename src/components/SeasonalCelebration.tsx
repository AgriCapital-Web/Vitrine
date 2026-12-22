import { useEffect, useState } from "react";
import { Gift, Sparkles, X } from "lucide-react";
import "./seasonal-celebration.css";

type Campaign = { year: number; phase: "christmas" | "new-year" };

function abidjanCampaign(): Campaign | null {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Abidjan",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const year = Number(values.year);
  const month = Number(values.month);
  const day = Number(values.day);
  if (month === 12 && day >= 22) return { year, phase: "christmas" };
  if (month === 1) return { year, phase: "new-year" };
  return null;
}

function wasShown(key: string) {
  try { return window.sessionStorage.getItem(key) === "1"; } catch { return false; }
}
function markShown(key: string) {
  try { window.sessionStorage.setItem(key, "1"); } catch { /* Private browsing may block storage. */ }
}

const SeasonalCelebration = () => {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const active = abidjanCampaign();
    if (!active) return;
    setCampaign(active);

    const key = `agricapital-seasonal-${active.year}-${active.phase}-v3`;
    if (wasShown(key)) return;

    // Show immediately on first visit, then fold into the floating launcher.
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
  const theme = campaign.year % 4;
  const christmas = campaign.phase === "christmas";
  const title = christmas ? "Joyeux Noël" : `Bonne année ${campaign.year}`;
  const message = christmas
    ? "Que cette fête apporte paix, joie et espérance à vos familles. Toute l’équipe AgriCapital vous souhaite un merveilleux Noël."
    : "Que cette nouvelle année ouvre la voie à de belles réalisations, à la santé et à la prospérité. Merci de faire grandir l’avenir avec AgriCapital.";
  const ornaments = christmas ? ["✦", "❄", "✧", "❅", "✦", "❄"] : ["✦", "✧", "✺", "✧", "✦", "✺"];

  const collapse = () => {
    markShown(`agricapital-seasonal-${campaign.year}-${campaign.phase}-v3`);
    setOpen(false);
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          className="seasonal-launcher"
          onClick={() => setOpen(true)}
          aria-label={`Afficher le message : ${title}`}
        >
          <span className="seasonal-launcher-icon"><Gift size={17} /></span>
          <span>{title}</span>
          <Sparkles size={14} className="seasonal-launcher-sparkle" />
        </button>
      )}

      {open && (
        <div
          className="seasonal-overlay"
          role="presentation"
          onMouseDown={(event) => { if (event.target === event.currentTarget) collapse(); }}
        >
          <section className={`seasonal-card ${christmas ? "is-christmas" : "is-new-year"} seasonal-theme-${theme}`} role="dialog" aria-modal="true" aria-labelledby="seasonal-title">
            <button type="button" className="seasonal-close" onClick={collapse} aria-label="Fermer"><X size={19} /></button>
            <div className="seasonal-decoration" aria-hidden="true">
              {ornaments.map((symbol, index) => <span key={index} style={{ "--ornament-index": index } as React.CSSProperties}>{symbol}</span>)}
            </div>
            <div className="seasonal-emblem" aria-hidden="true"><Sparkles size={29} strokeWidth={1.5} /></div>
            <p className="seasonal-kicker">AGRICAPITAL</p>
            <h2 id="seasonal-title">{title}</h2>
            <div className="seasonal-rule" />
            <p className="seasonal-message">{message}</p>
            <p className="seasonal-signature">Investir la terre. Cultiver l’avenir.</p>
            <button type="button" className="seasonal-continue" onClick={collapse}>Continuer la visite</button>
          </section>
        </div>
      )}
    </>
  );
};

export default SeasonalCelebration;
