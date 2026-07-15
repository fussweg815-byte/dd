import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { latestResult } from '@/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Layout } from '@/components/Layout';
import { Brain, CheckCircle2, Clock, RotateCcw } from 'lucide-react';

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(70);
  
  useEffect(() => {
    let start = 70;
    const end = value;
    if (start === end) {
      setDisplay(end);
      return;
    }
    const duration = 2000; // ms
    const stepTime = Math.max(20, Math.floor(duration / (end - start)));
    
    const timer = setInterval(() => {
      start += 1;
      setDisplay(start);
      if (start >= end) {
        clearInterval(timer);
        setDisplay(end);
      }
    }, stepTime);
    
    return () => clearInterval(timer);
  }, [value]);
  
  return <>{display}</>;
}

export default function Result() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!latestResult) {
      setLocation('/');
    }
  }, [latestResult, setLocation]);

  if (!latestResult) return null;

  const getCategory = (iq: number) => {
    if (iq >= 130) return { label: "Hochbegabt", color: "text-purple-400", bg: "bg-purple-400/10" };
    if (iq >= 115) return { label: "Überdurchschnittlich", color: "text-blue-400", bg: "bg-blue-400/10" };
    if (iq >= 85) return { label: "Durchschnittlich", color: "text-green-400", bg: "bg-green-400/10" };
    return { label: "Unterdurchschnittlich", color: "text-amber-400", bg: "bg-amber-400/10" };
  };

  const cat = getCategory(latestResult.iqScore);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  return (
    <Layout>
      <div className="flex-1 container mx-auto px-4 py-12 max-w-2xl flex flex-col items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="w-full text-center space-y-8"
        >
          <div className="space-y-2">
            <h1 className="text-3xl font-display text-muted-foreground">Auswertung für</h1>
            <p className="text-4xl font-bold font-display text-foreground">{latestResult.name}</p>
          </div>

          <Card className="relative overflow-hidden border-primary/30 shadow-[0_0_50px_rgba(2,132,199,0.15)] bg-card/80 backdrop-blur">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
            <CardContent className="p-10 flex flex-col items-center">
              <div className="text-sm font-semibold tracking-widest uppercase text-muted-foreground mb-4">
                Ihr IQ-Wert
              </div>
              
              <div className="text-[140px] leading-none font-bold font-display tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white to-primary/80 drop-shadow-sm mb-6">
                <AnimatedNumber value={latestResult.iqScore} />
              </div>
              
              <div className={`px-6 py-2 rounded-full font-semibold tracking-wide border ${cat.color} ${cat.bg} border-current/20`}>
                {cat.label}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-card/50">
              <CardContent className="p-6 flex flex-col items-center text-center gap-2">
                <CheckCircle2 className="w-8 h-8 text-green-500 mb-2" />
                <div className="text-3xl font-bold font-display">{latestResult.correctAnswers} / {latestResult.totalQuestions}</div>
                <div className="text-sm text-muted-foreground">Richtige Antworten</div>
              </CardContent>
            </Card>
            
            <Card className="bg-card/50">
              <CardContent className="p-6 flex flex-col items-center text-center gap-2">
                <Clock className="w-8 h-8 text-primary mb-2" />
                <div className="text-3xl font-bold font-display">{formatTime(latestResult.timeTakenSeconds)}</div>
                <div className="text-sm text-muted-foreground">Benötigte Zeit</div>
              </CardContent>
            </Card>
          </div>

          <div className="pt-8">
            <Button 
              variant="outline" 
              size="lg" 
              className="h-14 px-8 rounded-full border-primary/50 hover:bg-primary hover:text-primary-foreground font-semibold transition-all group"
              onClick={() => setLocation('/test')}
            >
              <RotateCcw className="w-5 h-5 mr-2 group-hover:-rotate-180 transition-transform duration-500" />
              Nochmal versuchen
            </Button>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}
