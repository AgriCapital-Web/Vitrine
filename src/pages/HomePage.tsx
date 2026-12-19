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
import { useLocation } from "react-router-dom";

const supportedLanguages: Language[] = ["fr", "en", "ar", "es", "de", "zh"];

const HomePage = () => {
  const location = useLocation();
  const { language, setLanguage } = useLanguage();

  useEffect(() => {
    const first = location.pathname.split("/").filter(Boolean)[0] as Language | undefined;
    if (first && supportedLanguages.includes(first) && language !== first) {
      setLanguage(first);
      localStorage.setItem("language", first);
    }
  }, [location.pathname, language, setLanguage]);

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
