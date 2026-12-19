import DynamicNavigation from "@/components/DynamicNavigation";
import Hero from "@/components/Hero";
import OffersSummary from "@/components/OffersSummary";
import NewsSection from "@/components/NewsSection";
import ClientPortalSection from "@/components/ClientPortalSection";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import SEOJsonLD from "@/components/SEOJsonLD";
import { useLanguage, Language } from "@/contexts/LanguageContext";
import { useEffect } from "react";
import { useParams } from "react-router-dom";

const supportedLanguages: Language[] = ["fr", "en", "ar", "es", "de", "zh"];

const HomePage = () => {
  const { lang } = useParams();
  const { language, setLanguage } = useLanguage();

  useEffect(() => {
    if (lang && supportedLanguages.includes(lang as Language) && language !== lang) {
      setLanguage(lang as Language);
      localStorage.setItem("language", lang);
    }
  }, [lang, language, setLanguage]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SEOHead />
      <SEOJsonLD />
      <DynamicNavigation />
      <main>
        <Hero />
        <OffersSummary />
        <NewsSection />
        <ClientPortalSection />
      </main>
      <Footer />
    </div>
  );
};

export default HomePage;
