import { useEffect, useRef, useState } from "react";
import { Gift, Move, Sparkles, X } from "lucide-react";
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
  { id: "new-year", title: "Bonne année", message: "Que cette nouvelle année ouvre la voie à de belles réalisations, à la santé et à la prospérité. Merci de suivre notre engagement pour une agriculture structurée et un développement durable.", category: "civil", month: 1, day: 1 },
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

function getScheduledCampaign(now = new Date()): ActiveCelebration | null {
 const p=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Abidjan",year:"numeric"}).formatToParts(now).map(x=>[x.type,x.value]));
 const y=Number(p.year),ms=now.getTime(),list:(ActiveCelebration&{priority:number})[]=[];
 const at=(d:Date,h:number,m=0,end=false)=>new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),h,m,end?59:0,end?999:0));
 const add=(id:string,title:string,message:string,start:Date,finish:Date,theme:string,priority:number)=>list.push({id,title,message,month:start.getUTCMonth()+1,day:start.getUTCDate(),year:start.getUTCFullYear(),dateKey:dateKey(start),startsAt:start.getTime(),endsAt:finish.getTime(),theme,priority} as ActiveCelebration&{priority:number});
 const day=(d:Date,id:string,title:string,message:string)=>add(id,title,message,at(d,1),at(d,23,59,true),"standard",10);
 const hijri=(yr:number,mo:number,dy:number)=>{for(let d=utcDate(yr,1,1);d<=utcDate(yr,12,31);d=addDays(d,1)){const h=islamicDateForGregorian(d);if(h?.month===mo&&h.day===dy)return d;}return null;};
 for(let yr=y-1;yr<=y+1;yr++){
  add("christmas","Joyeux Noël","Que cette fête apporte paix, joie et espérance à vos familles. Toute l’équipe AgriCapital vous souhaite un merveilleux Noël.",at(utcDate(yr,12,21),0),at(utcDate(yr,12,25),1),"christmas",110);
  add("new-year-announcement","Cap sur la nouvelle année","Une nouvelle année se prépare. AgriCapital adresse ses salutations à ses visiteurs, partenaires et acteurs du monde agricole. Que cette nouvelle année soit porteuse de coopération, de progrès et de réalisations durables.",at(utcDate(yr,12,26),1),at(utcDate(yr+1,1,1),1),"new-year",110);
  add("new-year-wishes","Bonne année","Toute l’équipe AgriCapital vous adresse ses meilleurs vœux. Que cette nouvelle année favorise les initiatives agricoles structurantes, les partenariats solides et les réalisations durables.",at(utcDate(yr,1,1),1),at(utcDate(yr,1,1),23,59,true),"new-year",115);
  for(const e of fixedCelebrations)if(e.id!=="christmas"&&e.id!=="new-year")day(utcDate(yr,e.month,e.day),e.id,e.title,e.message);
  const easter=easterSunday(yr);
  add("christian-lent","Bon temps de Carême","Que ce temps de Carême soit pour chacun un chemin de paix, de partage, de prière et de solidarité. AgriCapital adresse ses pensées à toutes celles et ceux qui l’observent.",at(addDays(easter,-46),1),at(addDays(easter,-2),23,59,true),"christian-lent",100);
  add("easter","Joyeuses fêtes de Pâques","Que Pâques soit pour chacun un temps d’espérance, de paix et de renouveau. Toute l’équipe AgriCapital vous souhaite de belles fêtes.",at(addDays(easter,-1),1),at(addDays(easter,1),23,59,true),"easter",105);
  const movable=[{id:"good-friday",title:"Vendredi saint",message:"En cette journée de recueillement, AgriCapital adresse ses pensées respectueuses à toutes les personnes qui observent cette célébration.",offset:-2},{id:"ascension",title:"Bonne fête de l’Ascension",message:"AgriCapital souhaite une belle fête de l’Ascension à toutes celles et ceux qui la célèbrent.",offset:39},{id:"pentecost",title:"Bonne fête de Pentecôte",message:"Que cette fête soit un moment de paix, de fraternité et de renouveau. Bonne Pentecôte à toutes et à tous.",offset:49},{id:"whit-monday",title:"Bon lundi de Pentecôte",message:"AgriCapital vous souhaite un agréable lundi de Pentecôte, dans la paix et le partage.",offset:50}];
  for(const e of movable)day(addDays(easter,e.offset),e.id,e.title,e.message);
  const md=lastSundayOfMay(yr);day(md,"mothers-day","Bonne fête des Mères","À toutes les mamans, celles qui donnent la vie, accompagnent, éduquent et transmettent : AgriCapital vous célèbre et vous souhaite une merveilleuse fête des Mères.");
  const fd=nthWeekdayOfMonth(yr,6,0,3);day(fd,"fathers-day","Bonne fête des Pères","À tous les papas, pour leur présence, leurs efforts et les valeurs qu’ils transmettent : AgriCapital vous souhaite une très belle fête des Pères.");
  const rs=hijri(yr,9,1),ss=hijri(yr,10,1);
  if(rs&&ss){
   add("ramadan","Ramadan Moubarak","En ce mois béni de Ramadan, AgriCapital souhaite à toute la communauté musulmane un temps de foi, de patience, de solidarité et de paix. Que ce mois de jeûne et de partage apporte bénédictions et sérénité à chaque famille.",at(rs,1),at(addDays(ss,-1),23,59,true),"ramadan",120);
   add("eid-al-fitr","Bonne fête de l’Aïd el-Fitr","À l’occasion de l’Aïd el-Fitr, AgriCapital souhaite une excellente fête à toute la communauté musulmane. Paix, partage et fraternité à toutes les familles.",at(addDays(ss,-1),1),at(addDays(ss,1),23,59,true),"eid",130);
  }
  const tab=hijri(yr,12,10);if(tab)add("eid-al-adha","Bonne fête de la Tabaski","À l’occasion de la Tabaski, AgriCapital adresse ses meilleurs vœux de paix, de partage et de solidarité à toute la communauté musulmane.",at(addDays(tab,-1),1),at(addDays(tab,1),23,59,true),"eid",130);
  const iy=hijri(yr,1,1);if(iy)day(iy,"islamic-new-year","Bonne année musulmane","À l’occasion de la nouvelle année hégirienne, AgriCapital adresse ses meilleurs vœux de paix, de santé et de bénédictions à toute la communauté musulmane.");
  const ma=hijri(yr,3,12);if(ma)day(addDays(ma,1),"maouloud","Bonne célébration du Maouloud","En cette journée de commémoration du Maouloud, AgriCapital adresse ses pensées respectueuses et ses vœux de paix à toute la communauté musulmane.");
 }
 return list.filter(e=>ms>=e.startsAt&&ms<=e.endsAt).sort((a,b)=>b.priority-a.priority)[0]??null;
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
  const [launcherVisible, setLauncherVisible] = useState(false);
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);
  const drag = useRef<{ id: number; x: number; y: number; left: number; top: number; moved: boolean } | null>(null);
  const suppress = useRef(false);

  useEffect(() => {
    let activeKey = "";
    let showTimer: number | undefined;
    const refresh = () => {
      const active = getScheduledCampaign();
      if (!active) {
        activeKey = "";
        setCampaign(null);
        setOpen(false);
        setLauncherVisible(false);
        setPosition(null);
        return;
      }
      const nextKey = "agricapital-seasonal-" + active.year + "-" + active.id + "-v6";
      setCampaign((current) => current?.year === active.year && current.id === active.id ? current : active);
      setLauncherVisible(true);
      if (activeKey !== nextKey) {
        activeKey = nextKey;
        setOpen(false);
        if (!wasShown(nextKey)) showTimer = window.setTimeout(() => setOpen(true), 1500);
      }
    };
    refresh();
    const interval = window.setInterval(refresh, 60_000);
    return () => {
      window.clearInterval(interval);
      if (showTimer !== undefined) window.clearTimeout(showTimer);
    };
  }, []);

  useEffect(() => {
    if (!campaign || !open) return;
    const key = "agricapital-seasonal-" + campaign.year + "-" + campaign.id + "-v6";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        markShown(key);
        setOpen(false);
      }
    };
    const timer = window.setTimeout(() => {
      markShown(key);
      setOpen(false);
    }, 15_000);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [campaign?.year, campaign?.id, open]);

  const key = campaign ? "agricapital-seasonal-" + campaign.year + "-" + campaign.id + "-v6" : "";
  const close = () => {
    if (key) markShown(key);
    setOpen(false);
  };
  const down = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 && event.pointerType !== "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, left: rect.left, top: rect.top, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move = (event: React.PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) current.moved = true;
    if (!current.moved) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setPosition({
      left: Math.max(8, Math.min(window.innerWidth - rect.width - 8, current.left + dx)),
      top: Math.max(8, Math.min(window.innerHeight - rect.height - 8, current.top + dy)),
    });
  };
  const up = (event: React.PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    if (current.moved) {
      suppress.current = true;
      window.setTimeout(() => { suppress.current = false; }, 0);
    }
    drag.current = null;
  };

  if (!campaign || !launcherVisible) return null;

  return (
    <>
      {!open && (
        <button
          type="button"
          className="seasonal-launcher"
          style={position ? { left: position.left, top: position.top, right: "auto", bottom: "auto" } : undefined}
          onClick={() => { if (!suppress.current) setOpen(true); }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          aria-label={"Déplacer ou afficher le message : " + campaign.title}
          title="Faire glisser pour déplacer · Toucher pour ouvrir"
        >
          <span className="seasonal-launcher-icon"><Gift size={17} /></span>
          <span>{campaign.title}</span>
          <Move size={13} className="seasonal-launcher-move" />
          <Sparkles size={14} className="seasonal-launcher-sparkle" />
        </button>
      )}
      {open && (
        <div className="seasonal-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
          <section className="seasonal-card" role="dialog" aria-modal="true" aria-labelledby="seasonal-title">
            <div className="seasonal-timeout" aria-hidden="true"><span /></div>
            <button type="button" className="seasonal-close" onClick={close} aria-label="Fermer"><X size={19} /></button>
            <video className="seasonal-video" autoPlay muted loop playsInline preload="metadata" aria-hidden="true">
              <source src="/media/834041078_1797933064409136.mp4" type="video/mp4" />
            </video>
            <div className="seasonal-video-shade" aria-hidden="true" />
            <div className="seasonal-decoration" aria-hidden="true">
              {Array.from({ length: 32 }, (_, index) => {
                const symbols = ["✿", "✦", "❀", "✧", "✺", "✽", "✹", "❋", "✻", "✼", "✷", "✸", "❈", "❉", "❊"];
                const style = {
                  "--particle-x": `${(index * 37) % 100}%`,
                  "--particle-y": `${(index * 29) % 100}%`,
                  "--particle-size": `${12 + (index % 5) * 4}px`,
                  "--particle-duration": `${7 + (index % 8)}s`,
                  "--particle-delay": `-${(index * 3) % 17}s`,
                  "--particle-drift": `${((index * 17) % 91) - 45}px`,
                  "--particle-spin": `${index % 2 ? 1 : -1}`,
                } as React.CSSProperties;
                return <span key={index} data-path={index % 5} style={style}>{symbols[index % symbols.length]}</span>;
              })}
            </div>
            <div className="seasonal-brand"><img src="/Logo_AgriCapital_-V2-4.png" alt="AgriCapital" /></div>
            <p className="seasonal-kicker">AGRICAPITAL · ENGAGÉS POUR L’AVENIR</p>
            <h2 id="seasonal-title">{campaign.title}</h2>
            <div className="seasonal-rule" />
            <p className="seasonal-message">{campaign.message}</p>
            <p className="seasonal-signature">Développer l’agriculture. Construire l’avenir.</p>
            <button type="button" className="seasonal-continue" onClick={close}>Continuer</button>
          </section>
        </div>
      )}
    </>
  );
};

export default SeasonalCelebration;
