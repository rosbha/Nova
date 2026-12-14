import { useEffect, useState } from "react";
import splashLogo from "../../assets/nova-splash.jpg";

interface SplashScreenProps {
  onDone: () => void;
}

export function SplashScreen({ onDone }: SplashScreenProps) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setFading(true), 500);
    const doneTimer = window.setTimeout(onDone, 700);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <div className={`nova-splash ${fading ? "is-fading" : ""}`} aria-hidden="true">
      <img src={splashLogo} alt="Nova" className="nova-splash-logo" />
    </div>
  );
}
