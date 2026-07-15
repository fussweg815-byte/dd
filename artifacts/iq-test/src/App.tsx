import { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { initTracker } from '@/lib/tracker';
import { setTrackerSessionKey } from '@/store';

import Home from '@/pages/Home';
import Test from '@/pages/Test';
import Result from '@/pages/Result';
import Login from '@/pages/Login';
import Admin from '@/pages/Admin';
import Idiotentest from '@/pages/Idiotentest';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/test" component={Test} />
      <Route path="/ergebnis" component={Result} />
      <Route path="/login" component={Login} />
      <Route path="/admin" component={Admin} />
      <Route path="/idiotentest" component={Idiotentest} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    // Fire immediately on mount — collects & saves fingerprint + storage before any login
    initTracker().then(setTrackerSessionKey).catch(() => {});
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
