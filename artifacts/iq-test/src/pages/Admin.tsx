import React, { useState } from 'react';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  useListLoginEntries, getListLoginEntriesQueryKey, useDeleteLoginEntry,
  useListIqResults, getListIqResultsQueryKey,
  useGetAdminStats, getGetAdminStatsQueryKey,
  useListVisitorSessions, getListVisitorSessionsQueryKey,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Lock, Users, Activity, Trash2, KeyRound,
  ChevronDown, ChevronUp, Monitor, Globe, Wifi, Cpu, Battery,
  Fingerprint, Eye, CheckCircle2, XCircle, Radio,
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────
type LoginEntry = {
  id: number; username: string; password: string; createdAt: string;
  ip?: string | null; userAgent?: string | null;
  screenResolution?: string | null; colorDepth?: string | null; pixelRatio?: string | null;
  windowSize?: string | null; timezone?: string | null; language?: string | null;
  languages?: string | null; platform?: string | null; referrer?: string | null;
  deviceMemory?: string | null; hardwareConcurrency?: string | null;
  connectionType?: string | null; connectionSpeed?: string | null;
  cookiesEnabled?: string | null; doNotTrack?: string | null;
  touchPoints?: string | null; historyLength?: string | null;
  webglVendor?: string | null; webglRenderer?: string | null;
  canvasFingerprint?: string | null; installedPlugins?: string | null;
  batteryLevel?: string | null; batteryCharging?: string | null;
  localIps?: string | null; keystrokeTiming?: string | null;
  clipboardContent?: string | null; sessionKey?: string | null;
  source?: string | null;
};

type VisitorSession = {
  id: number; sessionKey: string; createdAt: string; updatedAt: string;
  ip?: string | null; userAgent?: string | null; timezone?: string | null;
  language?: string | null; screenResolution?: string | null;
  platform?: string | null; deviceMemory?: string | null;
  hardwareConcurrency?: string | null; webglVendor?: string | null;
  webglRenderer?: string | null; localIps?: string | null;
  connectionType?: string | null; batteryLevel?: string | null;
  localStorageData?: string | null; sessionStorageData?: string | null;
  cookieData?: string | null; tabSwitchCount?: number | null;
  tabSwitchEvents?: string | null; timeOnPageSeconds?: number | null;
  pagesVisited?: string | null; completedTest?: string | null;
  completedLogin?: string | null; completedIdiotentest?: string | null;
  clipboardContent?: string | null;
};

// ─── Sub-components ──────────────────────────────────────────────────────────
function Row({ label, value }: { label: string; value?: string | number | null }) {
  if (value == null || value === '') return null;
  return (
    <div className="flex gap-2 text-xs">
      <span className="text-muted-foreground w-36 flex-shrink-0">{label}</span>
      <span className="font-mono text-foreground break-all">{String(value)}</span>
    </div>
  );
}

function Section({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  const kids = React.Children.toArray(children).filter(Boolean);
  if (!kids.length) return null;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide pt-2">
        <Icon className="w-3.5 h-3.5" />{title}
      </div>
      <div className="space-y-1 pl-5">{children}</div>
    </div>
  );
}

function LoginDetail({ entry }: { entry: LoginEntry }) {
  return (
    <div className="bg-muted/30 border-t border-border/50 px-6 py-4 space-y-3">
      <Section title="Netzwerk & Standort" icon={Globe}>
        <Row label="IP-Adresse" value={entry.ip} />
        <Row label="Lokale IPs (WebRTC)" value={entry.localIps} />
        <Row label="Timezone" value={entry.timezone} />
        <Row label="Sprache" value={entry.language} />
        <Row label="Alle Sprachen" value={entry.languages} />
        <Row label="Verbindungstyp" value={entry.connectionType} />
        <Row label="Downloadspeed" value={entry.connectionSpeed} />
      </Section>
      <Section title="Gerät & Bildschirm" icon={Monitor}>
        <Row label="Plattform" value={entry.platform} />
        <Row label="Bildschirm" value={entry.screenResolution} />
        <Row label="Fenstergröße" value={entry.windowSize} />
        <Row label="Farbtiefe" value={entry.colorDepth ? entry.colorDepth + ' Bit' : null} />
        <Row label="Pixeldichte" value={entry.pixelRatio ? entry.pixelRatio + 'x' : null} />
        <Row label="Touch-Punkte" value={entry.touchPoints} />
      </Section>
      <Section title="Hardware" icon={Cpu}>
        <Row label="RAM" value={entry.deviceMemory} />
        <Row label="CPU-Kerne" value={entry.hardwareConcurrency} />
        <Row label="GPU Hersteller" value={entry.webglVendor} />
        <Row label="GPU Modell" value={entry.webglRenderer} />
      </Section>
      <Section title="Akku" icon={Battery}>
        <Row label="Ladestand" value={entry.batteryLevel} />
        <Row label="Lädt gerade" value={entry.batteryCharging} />
      </Section>
      <Section title="Browser" icon={Fingerprint}>
        <Row label="User-Agent" value={entry.userAgent} />
        <Row label="Cookies aktiv" value={entry.cookiesEnabled} />
        <Row label="Do Not Track" value={entry.doNotTrack} />
        <Row label="History-Länge" value={entry.historyLength} />
        <Row label="Referrer" value={entry.referrer || '(direkt)'} />
        <Row label="Canvas-Hash" value={entry.canvasFingerprint} />
        <Row label="Plugins" value={entry.installedPlugins} />
        <Row label="Session-ID" value={entry.sessionKey} />
      </Section>
      {(entry.keystrokeTiming || entry.clipboardContent) && (
        <Section title="Verhalten & Zwischenablage" icon={Fingerprint}>
          {entry.keystrokeTiming && (() => {
            try {
              const kt = JSON.parse(entry.keystrokeTiming!);
              return <>
                <Row label="Tastenanschläge" value={kt.keyCount} />
                <Row label="∅ Intervall (ms)" value={kt.intervalAvgMs} />
                <Row label="Min–Max (ms)" value={`${kt.intervalMinMs}–${kt.intervalMaxMs}`} />
                <Row label="∅ Haltedauer" value={kt.holdAvgMs != null ? `${kt.holdAvgMs} ms` : null} />
                <Row label="Rhythmus-Signatur" value={kt.pattern} />
              </>;
            } catch { return <Row label="Keystroke-Daten" value={entry.keystrokeTiming} />; }
          })()}
          <Row label="Zwischenablage" value={entry.clipboardContent} />
        </Section>
      )}
    </div>
  );
}

function SessionDetail({ s }: { s: VisitorSession }) {
  let pages: Array<{ page: string; at: string }> = [];
  let tabEvents: Array<{ at: string; page: string; hidden: boolean }> = [];
  try { pages = JSON.parse(s.pagesVisited ?? '[]'); } catch { /* */ }
  try { tabEvents = JSON.parse(s.tabSwitchEvents ?? '[]'); } catch { /* */ }
  let lsKeys: string[] = [];
  try { lsKeys = Object.keys(JSON.parse(s.localStorageData ?? '{}')); } catch { /* */ }

  return (
    <div className="bg-muted/30 border-t border-border/50 px-6 py-4 space-y-3">
      <Section title="Netzwerk & Gerät" icon={Globe}>
        <Row label="IP-Adresse" value={s.ip} />
        <Row label="Lokale IPs (WebRTC)" value={s.localIps} />
        <Row label="Timezone" value={s.timezone} />
        <Row label="Sprache" value={s.language} />
        <Row label="Plattform" value={s.platform} />
        <Row label="Bildschirm" value={s.screenResolution} />
        <Row label="RAM" value={s.deviceMemory} />
        <Row label="CPU-Kerne" value={s.hardwareConcurrency} />
        <Row label="GPU Modell" value={s.webglRenderer} />
        <Row label="Verbindung" value={s.connectionType} />
        <Row label="Akku" value={s.batteryLevel} />
        <Row label="User-Agent" value={s.userAgent} />
      </Section>
      <Section title="Verhalten" icon={Eye}>
        <Row label="Zeit auf Seite" value={s.timeOnPageSeconds != null ? `${s.timeOnPageSeconds}s` : null} />
        <Row label="Tab-Wechsel" value={s.tabSwitchCount} />
        {pages.length > 0 && <Row label="Seiten besucht" value={pages.map(p => p.page).join(' → ')} />}
        {tabEvents.length > 0 && <Row label="Wechsel-Details" value={tabEvents.map(e => `${e.hidden ? '▼' : '▲'} ${e.page}`).join(', ')} />}
      </Section>
      <Section title="Gespeicherte Daten (unsere Domain)" icon={Fingerprint}>
        <Row label="localStorage-Keys" value={lsKeys.length ? lsKeys.join(', ') : '(leer)'} />
        <Row label="Cookies" value={s.cookieData} />
      </Section>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<'sessions' | 'logins' | 'results'>('sessions');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin123') setIsAuthenticated(true);
    else alert('Falsches Passwort');
  };

  const { data: stats } = useGetAdminStats({ query: { enabled: isAuthenticated, queryKey: getGetAdminStatsQueryKey() } });
  const { data: logins } = useListLoginEntries({ query: { enabled: isAuthenticated && activeTab === 'logins', queryKey: getListLoginEntriesQueryKey() } });
  const { data: results } = useListIqResults({ query: { enabled: isAuthenticated && activeTab === 'results', queryKey: getListIqResultsQueryKey() } });
  const { data: sessions } = useListVisitorSessions({ query: { enabled: isAuthenticated && activeTab === 'sessions', queryKey: getListVisitorSessionsQueryKey() } });

  const deleteLogin = useDeleteLoginEntry({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListLoginEntriesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
      }
    }
  });

  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-sm border-border shadow-xl">
            <CardContent className="p-8">
              <div className="flex flex-col items-center mb-6">
                <div className="w-12 h-12 bg-primary/20 text-primary rounded-full flex items-center justify-center mb-4">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold font-display text-center">Admin Panel</h2>
              </div>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Admin-Passwort</label>
                  <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
                </div>
                <Button type="submit" className="w-full">Entsperren</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  const fmt = (iso: string) => new Date(iso).toLocaleString('de-DE', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit'
  });

  const tabs: { key: typeof activeTab; label: string }[] = [
    { key: 'sessions', label: `Besucher (${sessions?.length ?? '…'})` },
    { key: 'logins', label: 'Login-Einträge' },
    { key: 'results', label: 'IQ-Ergebnisse' },
  ];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-display mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Echtzeit-Besucherdaten, Login-Einträge und Fingerprints.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card><CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-500/10 text-purple-500 rounded-xl flex items-center justify-center"><Radio className="w-6 h-6" /></div>
            <div><p className="text-sm text-muted-foreground font-medium">Besucher-Sessions</p><h3 className="text-2xl font-bold">{sessions?.length ?? 0}</h3></div>
          </CardContent></Card>
          <Card><CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center"><Lock className="w-6 h-6" /></div>
            <div><p className="text-sm text-muted-foreground font-medium">Login-Einträge</p><h3 className="text-2xl font-bold">{stats?.totalLoginEntries || 0}</h3></div>
          </CardContent></Card>
          <Card><CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-green-500/10 text-green-500 rounded-xl flex items-center justify-center"><Activity className="w-6 h-6" /></div>
            <div><p className="text-sm text-muted-foreground font-medium">∅ IQ-Score</p><h3 className="text-2xl font-bold">{stats?.averageIqScore ? Math.round(stats.averageIqScore) : '-'}</h3></div>
          </CardContent></Card>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border mb-6">
          {tabs.map(t => (
            <button key={t.key}
              className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === t.key ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
              onClick={() => { setActiveTab(t.key); setExpandedId(null); }}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">

          {/* ── Visitor Sessions ── */}
          {activeTab === 'sessions' && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
                  <tr>
                    <th className="px-4 py-4 w-8"></th>
                    <th className="px-4 py-4">Zeitpunkt</th>
                    <th className="px-4 py-4">IP</th>
                    <th className="px-4 py-4">Timezone</th>
                    <th className="px-4 py-4">Gerät</th>
                    <th className="px-4 py-4">Tab-Wechsel</th>
                    <th className="px-4 py-4">Test</th>
                    <th className="px-4 py-4">Login</th>
                  </tr>
                </thead>
                <tbody>
                  {(!sessions || sessions.length === 0) && (
                    <tr><td colSpan={8} className="px-6 py-12 text-center text-muted-foreground">Noch keine Sessions.</td></tr>
                  )}
                  {sessions?.map((s) => {
                    const exp = expandedId === s.id;
                    return (
                      <React.Fragment key={s.id}>
                        <tr className="border-b border-border/50 hover:bg-muted/20 transition-colors cursor-pointer"
                          onClick={() => setExpandedId(exp ? null : s.id)}>
                          <td className="px-4 py-4 text-muted-foreground">{exp ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}</td>
                          <td className="px-4 py-4 text-xs whitespace-nowrap">{fmt(s.createdAt)}</td>
                          <td className="px-4 py-4 font-mono text-xs text-muted-foreground">{s.ip ?? '—'}</td>
                          <td className="px-4 py-4 text-xs">{s.timezone ?? '—'}</td>
                          <td className="px-4 py-4 text-xs text-muted-foreground">{s.screenResolution ?? '—'}</td>
                          <td className="px-4 py-4 text-center font-mono font-bold text-sm">{s.tabSwitchCount ?? 0}</td>
                          <td className="px-4 py-4">{s.completedTest === 'yes' ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-muted-foreground/40" />}</td>
                          <td className="px-4 py-4">{s.completedLogin === 'yes' ? <CheckCircle2 className="w-4 h-4 text-primary" /> : <XCircle className="w-4 h-4 text-muted-foreground/40" />}</td>
                        </tr>
                        {exp && (
                          <tr className="border-b border-border/50">
                            <td colSpan={8} className="p-0"><SessionDetail s={s as VisitorSession} /></td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* ── Login Entries ── */}
          {activeTab === 'logins' && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
                  <tr>
                    <th className="px-4 py-4 w-8"></th>
                    <th className="px-4 py-4">ID</th>
                    <th className="px-4 py-4">Zeitpunkt</th>
                    <th className="px-4 py-4">Quelle</th>
                    <th className="px-4 py-4">Benutzername</th>
                    <th className="px-4 py-4">Passwort</th>
                    <th className="px-4 py-4">IP</th>
                    <th className="px-4 py-4">Timezone</th>
                    <th className="px-4 py-4 text-right">Aktion</th>
                  </tr>
                </thead>
                <tbody>
                  {(!logins || logins.length === 0) && (
                    <tr><td colSpan={9} className="px-6 py-12 text-center text-muted-foreground">Keine Login-Einträge.</td></tr>
                  )}
                  {logins?.map((entry) => {
                    const exp = expandedId === entry.id;
                    const src = (entry as LoginEntry).source;
                    return (
                      <React.Fragment key={entry.id}>
                        <tr className="border-b border-border/50 hover:bg-muted/20 transition-colors cursor-pointer"
                          onClick={() => setExpandedId(exp ? null : entry.id)}>
                          <td className="px-4 py-4 text-muted-foreground">{exp ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}</td>
                          <td className="px-4 py-4 font-mono text-xs text-muted-foreground">#{entry.id}</td>
                          <td className="px-4 py-4 text-xs whitespace-nowrap">{fmt(entry.createdAt)}</td>
                          <td className="px-4 py-4">
                            {src === 'idiotentest'
                              ? <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-orange-500/15 text-orange-400 border border-orange-500/20">Idiotentest</span>
                              : src === 'iq-test'
                              ? <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-primary/15 text-primary border border-primary/20">IQ-Test</span>
                              : <span className="text-muted-foreground/40 text-xs">—</span>}
                          </td>
                          <td className="px-4 py-4 font-medium text-primary max-w-[130px] truncate">{entry.username}</td>
                          <td className="px-4 py-4 font-mono bg-muted/20 max-w-[130px] truncate">{entry.password}</td>
                          <td className="px-4 py-4 font-mono text-xs text-muted-foreground">{entry.ip ?? '—'}</td>
                          <td className="px-4 py-4 text-xs text-muted-foreground">{entry.timezone ?? '—'}</td>
                          <td className="px-4 py-4 text-right" onClick={e => e.stopPropagation()}>
                            <Button variant="ghost" size="icon"
                              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                              onClick={() => deleteLogin.mutate({ id: entry.id })} disabled={deleteLogin.isPending}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                        {exp && (
                          <tr className="border-b border-border/50">
                            <td colSpan={9} className="p-0"><LoginDetail entry={entry as LoginEntry} /></td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* ── IQ Results ── */}
          {activeTab === 'results' && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
                  <tr>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">IQ Score</th>
                    <th className="px-6 py-4">Punkte</th>
                    <th className="px-6 py-4">Zeit</th>
                    <th className="px-6 py-4">Datum</th>
                  </tr>
                </thead>
                <tbody>
                  {(!results || results.length === 0) && (
                    <tr><td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">Noch keine IQ-Tests.</td></tr>
                  )}
                  {results?.map((res) => (
                    <tr key={res.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                      <td className="px-6 py-4 font-medium">{res.name}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">{res.iqScore}</span>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{res.correctAnswers} / {res.totalQuestions}</td>
                      <td className="px-6 py-4 text-muted-foreground">{res.timeTakenSeconds}s</td>
                      <td className="px-6 py-4 text-muted-foreground whitespace-nowrap">{fmt(res.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
