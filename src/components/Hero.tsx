import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useLanguage, Language } from "@/contexts/LanguageContext";
import heroImage from "@/assets/nursery-pepiniere-daloa.jpg";

const copy: Record<Language, { eyebrow: string; title: string; description: string; acquire: string; contact: string }> = {
  fr: { eyebrow: "Notre savoir-faire", title: "Bâtissons votre patrimoine agricole durable", description: "AgriCapital accompagne les particuliers et les entreprises dans la création et la gestion de plantations professionnelles de palmier à huile en Côte d’Ivoire.", acquire: "Acquérir une plantation", contact: "Nous contacter" },
  en: { eyebrow: "Our expertise", title: "Build your sustainable agricultural assets", description: "AgriCapital supports individuals and businesses in developing and managing professional oil palm plantations in Côte d’Ivoire.", acquire: "Acquire a plantation", contact: "Contact us" },
  ar: { eyebrow: "خبرتنا", title: "نبني أصولكم الزراعية المستدامة", description: "ترافق AgriCapital الأفراد والشركات في إنشاء وإدارة مزارع نخيل الزيت في كوت ديفوار.", acquire: "اقتناء مزرعة", contact: "اتصل بنا" },
  es: { eyebrow: "Nuestra experiencia", title: "Construyamos su patrimonio agrícola sostenible", description: "AgriCapital acompaña a particulares y empresas en la creación y gestión de plantaciones profesionales de palma aceitera en Costa de Marfil.", acquire: "Adquirir una plantación", contact: "Contáctenos" },
  de: { eyebrow: "Unser Know-how", title: "Nachhaltige landwirtschaftliche Vermögenswerte aufbauen", description: "AgriCapital begleitet Privatpersonen und Unternehmen bei der Entwicklung und Verwaltung professioneller Ölpalmenplantagen in Côte d’Ivoire.", acquire: "Eine Plantage erwerben", contact: "Kontakt" },
  zh: { eyebrow: "我们的专长", title: "共建可持续农业资产", description: "AgriCapital 协助个人和企业在科特迪瓦开发和管理专业油棕种植园。", acquire: "获取种植园", contact: "联系我们" },
};

const Hero = () => {
  const { language } = useLanguage();
  const text = copy[language] || copy.fr;
  return (
    <section id="hero" className="pt-[72px] bg-background">
      <div className="hero-stage relative overflow-hidden bg-cinema text-cinema-foreground">
        <img src={heroImage} alt="Pépinière de palmier à huile AgriCapital" className="absolute inset-0 h-full w-full object-cover object-center" fetchPriority="high" />
        <div className="absolute inset-0 hero-shade" />
        <div className="site-container hero-stage-content relative flex flex-col justify-end py-10 sm:py-14 lg:py-16">
          <div className="max-w-3xl">
            <p className="mb-4 flex items-center gap-3 text-sm font-bold"><span className="h-0.5 w-8 bg-accent" />AgriCapital — {text.eyebrow}</p>
            <h1 className="hero-title">{text.title}</h1>
            <p className="hero-copy mt-4 text-cinema-foreground/90">{text.description}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90"><a href="https://app.agricapital.ci/client" target="_blank" rel="noopener noreferrer">{text.acquire}<ArrowRight /></a></Button>
              <Button asChild size="lg" variant="outline" className="article-film-button"><Link to="/contact">{text.contact}</Link></Button>
            </div>
          </div>
        </div>
      </div>
      <div className="site-container grid gap-0 sm:grid-cols-2 py-6 sm:py-8">
        {[
          { title: "Le trésor caché du foncier agricole", text: "Comprendre le potentiel d’un patrimoine productif et transmissible.", href: "/tresor-foncier" },
          { title: "Le trésor caché du palmier à huile", text: "Un arbre stratégique, au cœur du potentiel agricole ivoirien.", href: "/tresor-palmier" },
        ].map((item, i) => <Link key={item.href} to={item.href} className={`group py-4 ${i ? "sm:border-l sm:border-border sm:pl-8" : "sm:pr-8"}`}>
          <p className="text-xs font-bold text-primary mb-2">Bref investisseur</p>
          <h2 className="hero-brief-title font-bold flex items-start justify-between gap-4">{item.title}<ArrowRight className="h-5 w-5 shrink-0 text-accent transition-transform group-hover:translate-x-1" /></h2>
          <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
        </Link>)}
      </div>
    </section>
  );
};
export default Hero;
