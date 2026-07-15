import { Link } from 'wouter';
import { Brain } from 'lucide-react';
import React from 'react';
import { useHealthCheck, getHealthCheckQueryKey } from '@workspace/api-client-react';

export function Layout({ children, secretLogo }: { children: React.ReactNode; secretLogo?: React.ReactNode }) {
  const { data: health } = useHealthCheck({
    query: { queryKey: getHealthCheckQueryKey() }
  });

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground selection:bg-primary/30">
      <header className="border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between max-w-5xl">
          <Link href="/" className="flex items-center gap-3 text-primary hover:text-primary/80 transition-colors">
            {secretLogo ?? <Brain className="w-7 h-7" />}
            <span className="font-display font-bold text-xl tracking-wide text-foreground">IQ-Test Pro</span>
          </Link>
          <div className="flex items-center gap-4">
            {health?.status === 'ok' && (
              <div className="flex items-center gap-1.5" title="System Online">
                <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse" />
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Online</span>
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col relative">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
        <div className="relative z-10 flex-1 flex flex-col">
          {children}
        </div>
      </main>
    </div>
  );
}
