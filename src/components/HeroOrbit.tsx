import { useEffect, useMemo, useState } from "react";
import "./hero-orbit.css";

type HeroOrbitProps = { images: string[] };

export default function HeroOrbit({ images }: HeroOrbitProps) {
  const orbitImages = useMemo(
    () => Array.from(new Set(images.filter((image) => /^(https?:\/\/|\/)/.test(image)))).slice(0, 6),
    [images],
  );
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (orbitImages.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((index) => (index + 1) % orbitImages.length), 4200);
    return () => window.clearInterval(timer);
  }, [orbitImages.length]);

  if (orbitImages.length < 2) return null;

  return (
    <div className="hero-orbit-wrap" aria-hidden="true">
      <div className="hero-orbit-track">
        {orbitImages.map((src, index) => (
          <div
            key={src}
            className={`hero-orbit-item ${active === index ? "is-active" : ""}`}
            style={{ "--orbit-angle": `${(360 / orbitImages.length) * index}deg`, "--orbit-angle-negative": `${-(360 / orbitImages.length) * index}deg` } as React.CSSProperties}
          >
            <img src={src} alt="" loading="lazy" />
          </div>
        ))}
      </div>
      <div className="hero-orbit-core" />
    </div>
  );
}
