import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Calendar, ArrowRight, Newspaper } from "lucide-react";
import { Link } from "react-router-dom";

const translations = {
  fr: { title: "Actualités", subtitle: "Ce qui se passe chez AgriCapital", more: "Toutes les actualités", read: "Lire le reportage", featured: "À la une", latest: "Dernières publications" },
  en: { title: "News", subtitle: "What is happening at AgriCapital", more: "All news", read: "Read the story", featured: "Featured", latest: "Latest publications" },
} as const;

function EditorialReveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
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
    }, { threshold: 0.12 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={"newsroom-reveal" + (visible ? " is-visible" : "")} style={{ transitionDelay: delay + "ms" }}>{children}</div>;
}

const NewsSection = () => {
  const { language } = useLanguage();
  const t = translations[language as keyof typeof translations] || translations.fr;
  const { data = [], isLoading } = useQuery({
    queryKey: ["news-section-v2"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("news")
        .select("*")
        .eq("is_published", true)
        .not("published_at", "is", null)
        .lte("published_at", new Date().toISOString())
        .order("published_at", { ascending: false })
        .limit(3);
      if (error) throw error;
      return data || [];
    },
    staleTime: 60000,
  });

  const title = (article: any) =>
    article?.["title_" + language] || article?.title_fr || article?.title || "";
  const excerpt = (article: any) =>
    article?.["excerpt_" + language] || article?.excerpt_fr ||
    String(article?.content_fr || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 190);
  const date = (value: string) =>
    new Date(value).toLocaleDateString(language === "fr" ? "fr-FR" : "en-US", { day: "numeric", month: "short", year: "numeric" });

  if (isLoading) return <section id="actualites" className="bg-background py-16 md:py-24"><div className="site-container grid gap-5 md:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-80 animate-pulse rounded-2xl bg-muted" />)}</div></section>;
  if (!data.length) return null;

  return (
    <section id="actualites" className="relative overflow-hidden bg-background py-16 md:py-24">
      <div className="site-container">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <Badge className="mb-3 border-0 bg-primary/10 text-primary"><Newspaper className="mr-2 h-4 w-4" />{t.title}</Badge>
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl">{t.subtitle}</h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">{t.latest}</p>
          </div>
          <Link to="/new" className="inline-flex items-center gap-2 text-sm font-bold text-primary transition-colors hover:text-accent">{t.more}<ArrowRight className="h-4 w-4" /></Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.map((article: any, index: number) => (
            <EditorialReveal key={article.id} delay={index * 100}>
              <Link to={"/new/" + article.slug} className="group block h-full overflow-hidden rounded-2xl border border-border/70 bg-card transition duration-700 hover:-translate-y-2 hover:border-primary/30 hover:shadow-[0_28px_70px_-35px_hsl(var(--primary)/.55)]">
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  <img
                    src={article.featured_image || (Array.isArray(article.images) && article.images[0]) || "/placeholder.jpeg"}
                    alt={title(article)}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-[1600ms] ease-out group-hover:scale-[1.09]"
                    onError={(event) => { event.currentTarget.src = "/placeholder.jpeg"; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
                  <span className="absolute bottom-4 left-4 rounded-full border border-white/25 bg-black/35 px-3 py-1 text-[10px] font-black uppercase tracking-[.15em] text-white backdrop-blur-md">{article.category || t.featured}</span>
                </div>
                <div className="p-6">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.12em] text-muted-foreground"><Calendar className="h-3.5 w-3.5" />{date(article.published_at || article.created_at)}</p>
                  <h3 className="mt-4 line-clamp-2 text-xl font-black leading-tight transition-colors group-hover:text-primary">{title(article)}</h3>
                  <p className="mt-3 line-clamp-3 text-sm leading-7 text-muted-foreground">{excerpt(article)}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-primary transition-all group-hover:gap-3">{t.read}<ArrowRight className="h-4 w-4" /></span>
                </div>
              </Link>
            </EditorialReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default NewsSection;
