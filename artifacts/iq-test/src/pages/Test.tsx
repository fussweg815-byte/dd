import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { questions } from '@/data/questions';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Layout } from '@/components/Layout';
import { setPendingResult } from '@/store';
import { trackPageVisit, markCompleted } from '@/lib/tracker';
import { Brain, Clock } from 'lucide-react';

export default function Test() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [timeTaken, setTimeTaken] = useState(0);
  const [name, setName] = useState('');
  const [, setLocation] = useLocation();

  useEffect(() => {
    trackPageVisit('/test');
  }, []);

  const isFinished = answers.length === questions.length;

  useEffect(() => {
    if (isFinished) return;
    const timer = setInterval(() => setTimeTaken(t => t + 1), 1000);
    return () => clearInterval(timer);
  }, [isFinished]);

  const handleAnswer = (optionIdx: number) => {
    const newAnswers = [...answers, optionIdx];
    setAnswers(newAnswers);
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) return;

    let correct = 0;
    answers.forEach((ans, idx) => {
      if (ans === questions[idx].correctAnswer) correct++;
    });

    const iqScore = Math.round(70 + (correct / questions.length) * 75);

    setPendingResult({
      name,
      score: correct,
      iqScore,
      correctAnswers: correct,
      totalQuestions: questions.length,
      timeTakenSeconds: timeTaken,
    });

    // Mark test completed in the session (pre-login tracking)
    markCompleted('completedTest').catch(() => {});

    setLocation('/login');
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const progressValue = (answers.length / questions.length) * 100;
  const currentQuestion = questions[currentIdx];

  return (
    <Layout>
      <div className="flex-1 container mx-auto px-4 py-8 md:py-16 max-w-3xl flex flex-col">

        <div className="mb-8 space-y-4">
          <div className="flex justify-between items-center text-sm font-medium text-muted-foreground">
            <span className="bg-card px-3 py-1 rounded-full border border-border">
              Frage {Math.min(currentIdx + 1, questions.length)} von {questions.length}
            </span>
            <div className="flex items-center gap-2 bg-card px-3 py-1 rounded-full border border-border">
              <Clock className="w-4 h-4" />
              <span className="font-mono">{formatTime(timeTaken)}</span>
            </div>
          </div>
          <Progress value={progressValue} className="h-2" />
        </div>

        <div className="flex-1 flex flex-col justify-center">
          {!isFinished ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIdx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-8"
              >
                <h2 className="text-2xl md:text-3xl font-display font-medium text-foreground leading-relaxed">
                  {currentQuestion.text}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentQuestion.options.map((option, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleAnswer(idx)}
                      className="text-left p-6 rounded-xl border border-border bg-card hover:border-primary hover:bg-primary/5 transition-all group flex items-center gap-4"
                    >
                      <div className="flex-shrink-0 w-8 h-8 rounded-full border-2 border-muted-foreground/30 flex items-center justify-center text-sm font-bold text-muted-foreground group-hover:border-primary group-hover:text-primary transition-colors">
                        {String.fromCharCode(65 + idx)}
                      </div>
                      <span className="text-lg font-medium">{option}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-md mx-auto w-full"
            >
              <Card className="border-primary/20 shadow-[0_0_30px_rgba(2,132,199,0.1)]">
                <CardContent className="p-8 text-center space-y-6">
                  <div className="w-16 h-16 bg-primary/20 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                    <Brain className="w-8 h-8" />
                  </div>
                  <h2 className="text-3xl font-display font-bold">Test abgeschlossen!</h2>
                  <p className="text-muted-foreground">
                    Geben Sie Ihren Namen ein, um Ihr Ergebnis einzusehen.
                  </p>
                  <div className="space-y-4 pt-4 text-left">
                    <label className="text-sm font-medium text-foreground block">Ihr Name</label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Max Mustermann"
                      className="h-12 text-lg bg-background"
                      onKeyDown={(e) => { if (e.key === 'Enter' && name.trim()) handleSubmit(); }}
                    />
                    <Button
                      onClick={handleSubmit}
                      disabled={!name.trim()}
                      className="w-full h-12 text-lg font-bold mt-2"
                    >
                      Weiter zur Anmeldung
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </Layout>
  );
}
