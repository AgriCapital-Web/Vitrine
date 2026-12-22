import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import DynamicNavigation from "@/components/DynamicNavigation";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import {
  ArrowRight, Search, Clock3, Newspaper, ChevronLeft, ChevronRight,
  Pause, Play, CalendarDays
} from "lucide-react";
import { Link } from "react-router-dom";

type MediaItem = { type: "image" | "video"; src: string; alt?: string };

const parseArray = (value: unknown): any[] => {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const articleMedia = (article: any): MediaItem[] => {
  if (!article) return [];
  const sequence = parseArray(article.media_sequence).filter(
    (item) => item && (item.type === "image" || item.type === "video") && typeof item.src === "string" && item.src.trim()
  ) as MediaItem[];
  if (sequence.length) return sequence;
  const images = parseArray(article.images).filter((src): src is string => typeof src === "string" && !!src.trim());
  const cover = typeof article.featured_image === "string" ? article.featured_image : "";
  if (cover && !images.includes(cover)) images.unshift(cover);
  const videos = parseArray(article.videos).filter((src): src is string => typeof src === "string" && !!src.trim());
  return [
    ...images.map((src) => ({ type: "image" as const, src, alt: article.title_fr || "" })),
    ...videos.map((src) => ({ type: "video" as const, src, alt: article.title_fr || "" })),
  ];
};

function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.unobserve(node);
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -7% 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={"newsroom-reveal" + (visible ? " is-visible" : "")} style={{ transitionDelay: delay + "ms" }}>{children}</div>;
}

const News = () => {
  const { language, t } = useLanguage();
  const fr = language === "fr";
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPlaying, setHeroPlaying] = useState(true);
  const [heroMediaIndex, setHeroMediaIndex] = useState(0);

  const labels = fr
    ? {
        kicker: "Le fil AgriCapital",
        title: "Actualités & terrain",
        intro: "Les étapes, décisions, opérations et perspectives qui racontent la construction d’AgriCapital, au plus près du terrain.",
        all: "Toutes",
        featured: "À la une",
        latest: "Dernières publications",
        read: "Lire le reportage",
        search: "Rechercher une actualité…",
        min: "min de lecture",
        noResult: t.news?.noNews || "Aucune publication ne correspond à votre recherche.",
        journal: "Le journal vivant d’AgriCapital",
        previous: "Actualité précédente",
        next: "Actualité suivante",
        pause: "Mettre le diaporama en pause",
        play: "Lire le diaporama",
      }
    : {
        kicker: "AgriCapital newsroom",
        title: "News & field",
        intro: "Operations, decisions, progress and perspectives from AgriCapital’s work on the ground.",
        all: "All",
        featured: "Featured",
        latest: "Latest publications",
        read: "Read the story",
        search: "Search the newsroom…",
        min: "min read",
        noResult: "No publication matches your search.",
        journal: "The living AgriCapital journal",
        previous: "Previous story",
        next: "Next story",
        pause: "Pause slideshow",
        play: "Play slideshow",
      };

  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["news-page-v5"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("news")
        .select("*")
        .eq("is_published", true)
        .not("published_at", "is", null)
        .lte("published_at", new Date().toISOString())
        .order("published_at", { ascending: false })
        .limit(80);
      if (error) throw error;
      return data || [];
    },
    staleTime: 60000,
  });

  const title = (article: any) =>
    article?.["title_" + language] || article?.title_fr || article?.title || "";
  const excerpt = (article: any) =>
    article?.["excerpt_" + language] ||
    article?.meta_description ||
    article?.excerpt_fr ||
    String(article?.content_fr || "").replace(/<[^>]*>/g, " ").replace(/#\S+/g, "").replace(/\s+/g, " ").trim().slice(0, 240);

  const readingTime = (article: any) => {
    const text = String(article?.content_fr || "").replace(/<[^>]+>/g, " ").trim();
    return Math.max(2, Math.round(text.split(/\s+/).filter(Boolean).length / 210));
  };
  const date = (value: string) =>
    new Date(value).toLocaleDateString(fr ? "fr-FR" : "en-US", { day: "numeric", month: "long", year: "numeric" });

  const categories = useMemo(
    () => ["all", ...Array.from(new Set((data as any[]).map((article) => article.category).filter(Boolean)))],
    [data]
  );
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return (data as any[]).filter((article) => {
      const haystack = [title(article), excerpt(article), article.category].join(" ").toLocaleLowerCase();
      return (category === "all" || article.category === category) && (!term || haystack.includes(term));
    });
  }, [data, category, query, language]);

  const heroArticles = filtered.length ? filtered : (data as any[]);
  const heroArticle = heroArticles.length ? heroArticles[heroIndex % heroArticles.length] : undefined;
  const heroMedia = useMemo(() => articleMedia(heroArticle), [heroArticle]);

  useEffect(() => { setHeroIndex(0); }, [category, query]);
  useEffect(() => { setHeroMediaIndex(0); }, [heroArticle?.id]);
  useEffect(() => {
    if (!heroPlaying || heroArticles.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setHeroIndex((index) => (index + 1) % heroArticles.length), 7200);
    return () => window.clearInterval(timer);
  }, [heroPlaying, heroArticles.length, category, query]);
  useEffect(() => {
    if (!heroPlaying || heroMedia.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setHeroMediaIndex((index) => (index + 1) % heroMedia.length), 5200);
    return () => window.clearInterval(timer);
  }, [heroPlaying, heroMedia.length, heroArticle?.id]);

  const moveHero = (direction: number) => {
    if (!heroArticles.length) return;
    setHeroIndex((index) => (index + direction + heroArticles.length) % heroArticles.length);
  };

  const activeMedia = heroMedia.length ? heroMedia[heroMediaIndex % heroMedia.length] : undefined;

  return (
    <>
      <SEOHead title={fr ? "Actualités AgriCapital" : "AgriCapital News"} description={labels.intro} />
      <DynamicNavigation />

      <main className="newsroom-page min-h-screen overflow-x-hidden pt-[72px]">
        {isLoading ? (
          <section className="newsroom-cinematic-hero">
            <div className="newsroom-hero-shade" />
            <div className="newsroom-hero-content"><div className="h-3 w-36 animate-pulse rounded bg-white/25" /><div className="mt-7 h-16 max-w-3xl animate-pulse rounded bg-white/20" /><div className="mt-5 h-5 max-w-xl animate-pulse rounded bg-white/15" /></div>
          </section>
        ) : isError ? (
          <section className="grid min-h-[55vh] place-items-center bg-cinema px-5 text-center text-cinema-foreground">
            <div><Newspaper className="mx-auto h-10 w-10 opacity-60" /><h1 className="mt-5 text-2xl font-black">{fr ? "Actualités momentanément indisponibles" : "News temporarily unavailable"}</h1></div>
          </section>
        ) : heroArticle ? (
          <section className="newsroom-cinematic-hero">
            {activeMedia && (
              <div key={heroArticle.id + "-" + heroMediaIndex} className="newsroom-hero-background">
                {activeMedia.type === "video" ? (
                  <video src={activeMedia.src} autoPlay muted loop playsInline preload="metadata" aria-label={activeMedia.alt || title(heroArticle)} />
                ) : (
                  <img src={activeMedia.src} alt={activeMedia.alt || title(heroArticle)} fetchPriority="high" onError={(event) => { event.currentTarget.src = "/placeholder.jpeg"; }} />
                )}
              </div>
            )}
            <div className="newsroom-hero-shade" />
            <div className="newsroom-hero-content">
              <div key={heroArticle.id} className="newsroom-hero-copy">
                <p className="newsroom-hero-kicker"><span />{labels.journal}</p>
                <p className="newsroom-hero-meta">{heroArticle.category || "Actualité"} <i /> {date(heroArticle.published_at || heroArticle.created_at)}</p>
                <h1>{title(heroArticle) || labels.title}</h1>
                <p className="newsroom-hero-excerpt">{excerpt(heroArticle)}</p>
                <div className="mt-7 flex flex-wrap items-center gap-3 text-sm text-white/75">
                  <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4" />{date(heroArticle.published_at || heroArticle.created_at)}</span>
                  <span className="inline-flex items-center gap-2"><Clock3 className="h-4 w-4" />{readingTime(heroArticle)} {labels.min}</span>
                </div>
                <Link to={"/new/" + heroArticle.slug} className="newsroom-hero-cta">
                  {labels.read}<ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
            <div className="newsroom-hero-progress-track">
              <div key={heroIndex + "-" + heroPlaying} className="newsroom-hero-progress" style={{ animationPlayState: heroPlaying ? "running" : "paused" }} />
            </div>
            {heroArticles.length > 1 && (
              <div className="newsroom-hero-controls">
                <span className="newsroom-hero-counter">{String(heroIndex + 1).padStart(2, "0")} / {String(heroArticles.length).padStart(2, "0")}</span>
                <button type="button" aria-label={labels.previous} onClick={() => moveHero(-1)}><ChevronLeft /></button>
                <button type="button" aria-label={heroPlaying ? labels.pause : labels.play} onClick={() => setHeroPlaying((playing) => !playing)}>{heroPlaying ? <Pause /> : <Play />}</button>
                <button type="button" aria-label={labels.next} onClick={() => moveHero(1)}><ChevronRight /></button>
              </div>
            )}
          </section>
        ) : (
          <section className="grid min-h-[48vh] place-items-center bg-cinema px-5 text-center text-cinema-foreground">
            <div><Newspaper className="mx-auto h-10 w-10 opacity-60" /><h1 className="mt-5 text-3xl font-black">{labels.title}</h1><p className="mt-3 text-white/70">{labels.noResult}</p></div>
          </section>
        )}

        <section className="site-container py-9 sm:py-12">
          <div className="newsroom-toolbar">
            <div className="flex min-w-0 gap-2 overflow-x-auto scrollbar-none">
              {categories.map((item) => (
                <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)} className={"newsroom-filter " + (category === item ? "is-active" : "")}>
                  {item === "all" ? labels.all : item}
                </button>
              ))}
            </div>
            <label className="newsroom-search">
              <Search className="h-4 w-4 shrink-0" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={labels.search} aria-label={labels.search} />
            </label>
          </div>
        </section>

        {!isLoading && !isError && (
          filtered.length ? (
            <section className="site-container pb-16 sm:pb-24">
              <div className="newsroom-section-heading">
                <div><p className="newsroom-kicker"><span />{labels.latest}</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">{fr ? "Les histoires qui font avancer le terrain" : "Stories from the field"}</h2></div>
                <span className="text-sm text-muted-foreground">{filtered.length} {fr ? "publication(s)" : "publication(s)"}</span>
              </div>
              <div className="newsroom-grid mt-7">
                {filtered.map((article: any, index: number) => {
                  const media = articleMedia(article);
                  const cover = media.find((item) => item.type === "image")?.src || article.featured_image || "/placeholder.jpeg";
                  return (
                    <Reveal key={article.id} delay={(index % 3) * 90}>
                      <Link to={"/new/" + article.slug} className="newsroom-card group">
                        <div className="newsroom-card-media">
                          <img src={cover} alt={title(article)} loading="lazy" onError={(event) => { event.currentTarget.src = "/placeholder.jpeg"; }} />
                          <span className="newsroom-card-category">{article.category || "Actualité"}</span>
                          <span className="newsroom-card-date">{date(article.published_at || article.created_at)}</span>
                        </div>
                        <div className="newsroom-card-body">
                          <div className="newsroom-meta"><span>{date(article.published_at || article.created_at)}</span><i /><span>{readingTime(article)} {labels.min}</span></div>
                          <h2>{title(article)}</h2>
                          <p>{excerpt(article)}</p>
                          <span className="newsroom-readmore">{labels.read}<ArrowRight className="h-4 w-4" /></span>
                        </div>
                      </Link>
                    </Reveal>
                  );
                })}
              </div>
            </section>
          ) : (
            <section className="site-container pb-20">
              <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground"><Newspaper className="mx-auto mb-3 h-8 w-8 opacity-50" />{labels.noResult}</div>
            </section>
          )
        )}
      </main>
      <Footer />
    </>
  );
};

export default News;
