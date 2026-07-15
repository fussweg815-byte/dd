import { useRef, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Layout } from '@/components/Layout';
import { motion } from 'framer-motion';
import { Brain, Clock, ShieldCheck, Target, Laugh } from 'lucide-react';

// ─── Brain logo — hidden click sequence (7× within 4 s) ──────────────────────
function SecretLogo() {
  const [, setLocation] = useLocation();
  const clicksRef = useRef(0);
  const timerRef  = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Subtle flash state — just a tiny opacity blip, barely perceptible
  const [flash, setFlash] = useState(false);

  const handleClick = () => {
    clicksRef.current += 1;
    if (timerRef.current) clearTimeout(timerRef.current);

    // Tiny blip every click so the admin knows it's working
    setFlash(true);
    setTimeout(() => setFlash(false), 80);

    if (clicksRef.current >= 7) {
      clicksRef.current = 0;
      setLocation('/admin');
      return;
    }
    timerRef.current = setTimeout(() => { clicksRef.current = 0; }, 4000);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="focus:outline-none select-none cursor-default"
      tabIndex={-1}
      aria-hidden="true"
      style={{ opacity: flash ? 0.7 : 1, transition: 'opacity 80ms' }}
    >
      <Brain className="w-8 h-8 md:w-10 md:h-10 text-primary" />
    </button>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function Home() {
  return (
    <Layout secretLogo={<SecretLogo />}>
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="max-w-3xl mx-auto space-y-12"
        >
          <div className="space-y-6">
            <h1 className="text-5xl md:text-7xl font-bold font-display tracking-tight text-foreground leading-tight">
              Entdecken Sie Ihr <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-cyan-300 drop-shadow-[0_0_15px_rgba(2,132,199,0.5)]">
                wahres Potenzial
              </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Ein wissenschaftlich fundiertes Assessment zur Messung kognitiver Fähigkeiten.
              Analysieren Sie Ihre Stärken in Logik, Mustererkennung und Mathematik.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 pb-8 max-w-2xl mx-auto text-left">
            <div className="flex flex-col gap-2 p-4 rounded-xl bg-card border border-card-border">
              <Target className="w-6 h-6 text-primary" />
              <h3 className="font-semibold font-display">20 Fragen</h3>
              <p className="text-sm text-muted-foreground">Präzise kalibrierte Aufgabenstellungen.</p>
            </div>
            <div className="flex flex-col gap-2 p-4 rounded-xl bg-card border border-card-border">
              <Clock className="w-6 h-6 text-primary" />
              <h3 className="font-semibold font-display">Zeiterfassung</h3>
              <p className="text-sm text-muted-foreground">Reaktionsgeschwindigkeit fließt in die Bewertung ein.</p>
            </div>
            <div className="flex flex-col gap-2 p-4 rounded-xl bg-card border border-card-border">
              <ShieldCheck className="w-6 h-6 text-primary" />
              <h3 className="font-semibold font-display">Sofortiges Ergebnis</h3>
              <p className="text-sm text-muted-foreground">Direkte Auswertung und Einordnung.</p>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-4 items-center justify-center">
            <Link href="/test">
              <Button
                size="lg"
                className="h-14 px-12 text-lg rounded-full font-bold shadow-[0_0_30px_8px_rgba(2,132,199,0.25)] hover:shadow-[0_0_50px_12px_rgba(2,132,199,0.4)] hover:-translate-y-1 transition-all duration-300"
              >
                IQ-Test starten
              </Button>
            </Link>
            <Link href="/idiotentest">
              <Button
                size="lg"
                variant="outline"
                className="h-14 px-10 text-lg rounded-full font-bold border-orange-400 text-orange-400 hover:bg-orange-400/10 hover:-translate-y-1 transition-all duration-300 flex items-center gap-2"
              >
                <Laugh className="w-5 h-5" />
                Idiotentest
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}
