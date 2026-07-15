import React, { useState } from 'react';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  useListLoginEntries, getListLoginEntriesQueryKey, useDeleteLoginEntry,
  useListIqResults, getListIqResultsQueryKey,
  useGetAdminStats, getGetAdminStatsQueryKey,
  useListVisitorSessions, getListVisitorSessionsQueryKey,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Lock, Activity, Trash2, KeyRound,
  ChevronDown, ChevronUp, Monitor, Globe, Cpu, Battery,
  Fingerprint, Eye, CheckCircle2, XCircle, Radio, Copy, Check,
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

// ─── Copy button ──────────────────────────────────────────────────────────────
function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }).catch(() => {});
  };
  return (
    <button
      type="button"
      onClick={handleCopy}
      className="ml-2 text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
      title="Kopieren"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

// ─── Source badge ─────────────────────────────────────────────────────────────
function SourceBadge({ source }: { source?: string | null }) {
  if (source === 'idiotentest')
    return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-500/15 text-orange-400 border border-orange-500/25">Idiotentest</span>;
  if (source === 'iq-test')
    return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-primary/15 text-primary border border-primary/25">IQ-Test</span>;
  return <span className="text-muted-foreground/40 text-xs">—</span>;
}

// ─── Info row ─────────────────────────────────────────────────────────────────
function Row({ label, value, mono = false }: { label: string; value?: string | number | null; mono?: boolean }) {
  if (value == null || value === '') return null;
  return (
    <div className="flex gap-3 text-xs py-0.5">
      <span className="text-muted-foreground w-40 flex-shrink-0">{label}</span>
      <span className={`${mono ? 'font-mono' : ''} text-foreground break-all`}>{String(value)}</span>
    </div>
  );
}

// ─── Section block ────────────────────────────────────────────────────────────
function InfoSection({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  const kids = React.Children.toArray(children).filter(Boolean);
  if (!kids.length) return null;
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest pb-0.5">
        <Icon className="w-3 h-3" />{title}
      </div>
      <div className="space-y-0.5 pl-4">{children}</div>
    </div>
  );
}

// ─── Login entry expanded detail ──────────────────────────────────────────────
function LoginDetail({ entry }: { entry: LoginEntry }) {
  return (
    <div className="border-t border-border/50 bg-muted/20 px-6 py-5 space-y-4">
      <InfoSection title="Netzwerk & Standort" icon={Globe}>
        <Row label="IP-Adresse" value={entry.ip} mono />
        <Row label="Lokale IPs (WebRTC)" value={entry.localIps} mono />
        <Row label="Timezone" value={entry.timezone} />
        <Row label="Sprache" value={entry.language} />
        <Row label="Verbindungstyp" value={entry.connectionType} />
        <Row label="Downloadspeed" value={entry.connectionSpeed} />
        <Row label="Referrer" value={entry.referrer || '(direkt)'} />
      </InfoSection>
      <InfoSection title="Gerät & Bildschirm" icon={Monitor}>
        <Row label="Plattform" value={entry.platform} />
        <Row label="Bildschirm" value={entry.screenResolution} />
        <Row label="Fenstergröße" value={entry.windowSize} />
        <Row label="Farbtiefe" value={entry.colorDepth ? entry.colorDepth + ' Bit' : null} />
        <Row label="Pixeldichte" value={entry.pixelRatio ? entry.pixelRatio + 'x' : null} />
        <Row label="Touch-Punkte" value={entry.touchPoints} />
      </InfoSection>
      <InfoSection title="Hardware" icon={Cpu}>
        <Row label="RAM" value={entry.deviceMemory} />
        <Row label="CPU-Kerne" value={entry.hardwareConcurrency} />
        <Row label="GPU Hersteller" value={entry.webglVendor} />
        <Row label="GPU Modell" value={entry.webglRenderer} />
      </InfoSection>
      <InfoSection title="Akku" icon={Battery}>
        <Row label="Ladestand" value={entry.batteryLevel} />
        <Row label="Lädt gerade" value={entry.batteryCharging} />
      </InfoSection>
      <InfoSection title="Browser" icon={Fingerprint}>
        <Row label="User-Agent" value={entry.userAgent} />
        <Row label="Cookies aktiv" value={entry.cookiesEnabled} />
        <Row label="Do Not Track" value={entry.doNotTrack} />
        <Row label="History-Länge" value={entry.historyLength} />
        <Row label="Canvas-Hash" value={entry.canvasFingerprint} mono />
        <Row label="Plugins" value={entry.installedPlugins} />
        <Row label="Session-ID" value={entry.sessionKey} mono />
      </InfoSection>
      {(entry.keystrokeTiming || entry.clipboardContent) && (
        <InfoSection title="Verhalten & Zwischenablage" icon={Eye}>
          {entry.keystrokeTiming && (() => {
            try {
              const kt = JSON.parse(entry.keystrokeTiming!);
              return <>
                <Row label="Tastenanschläge" value={kt.keyCount} />
                <Row label="∅ Intervall (ms)" value={kt.intervalAvgMs} />
                <Row label="Min–Max (ms)" value={`${kt.intervalMinMs}–${kt.intervalMaxMs}`} />
                <Row label="∅ Haltedauer" value={kt.holdAvgMs != null ? `${kt.holdAvgMs} ms` : null} />
              </>;
            } catch { return <Row label="Keystroke-Daten" value={entry.keystrokeTiming} />; }
          })()}
          <Row label="Zwischenablage" value={entry.clipboardContent} />
        </InfoSection>
      )}
    </div>
  );
}

// ─── Session expanded detail ──────────────────────────────────────────────────
function SessionDetail({ s }: { s: VisitorSession }) {
  let pages: Array<{ page: string; at: string }> = [];
  try { pages = JSON.parse(s.pagesVisited ?? '[]'); } catch { /* */ }
  let lsKeys: string[] = [];
  try { lsKeys = Object.keys(JSON.parse(s.localStorageData ?? '{}')); } catch { /* */ }

  return (
    <div className="border-t border-border/50 bg-muted/20 px-6 py-5 space-y-4">
      <InfoSection title="Netzwerk & Gerät" icon={Globe}>
        <Row label="IP-Adresse" value={s.ip} mono />
        <Row label="Lokale IPs (WebRTC)" value={s.localIps} mono />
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
      </InfoSection>
      <InfoSection title="Verhalten" icon={Eye}>
        <Row label="Zeit auf Seite" value={s.timeOnPageSeconds != null ? `${s.timeOnPageSeconds}s` : null} />
        <Row label="Tab-Wechsel" value={s.tabSwitchCount} />
        {pages.length > 0 && <Row label="Seiten besucht" value={pages.map(p => p.page).join(' → ')} />}
      </InfoSection>
      <InfoSection title="Gespeicherte Daten" icon={Fingerprint}>
        <Row label="localStorage-Keys" value={lsKeys.length ? lsKeys.join(', ') : '(leer)'} />
        <Row label="Cookies" value={s.cookieData} />
        <Row label="Zwischenablage" value={s.clipboardContent} />
      </InfoSection>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminPw, setAdminPw] = useState('');
  const [activeTab, setActiveTab] = useState<'sessions' | 'logins' | 'results'>('logins');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [sourceFilter, setSourceFilter] = useState<'all' | 'iq-test' | 'idiotentest'>('all');
  const queryClient = useQueryClient();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPw === 'admin123') setIsAuthenticated(true);
    else alert('Falsches Passwort');
  };

  const { data: stats }    = useGetAdminStats({ query: { enabled: isAuthenticated, queryKey: getGetAdminStatsQueryKey() } });
  const { data: logins }   = useListLoginEntries({ query: { enabled: isAuthenticated && activeTab === 'logins', queryKey: getListLoginEntriesQueryKey() } });
  const { data: results }  = useListIqResults({ query: { enabled: isAuthenticated && activeTab === 'results', queryKey: getListIqResultsQueryKey() } });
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
                  <Input type="password" value={adminPw} onChange={(e) => setAdminPw(e.target.value)} placeholder="••••••••" required />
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
    day: '2-digit', month: '2-digit', year: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });

  const filteredLogins = logins?.filter(e =>
    sourceFilter === 'all' || (e as LoginEntry).source === sourceFilter
  );

  const tabs = [
    { key: 'logins' as const, label: `Passwörter (${stats?.totalLoginEntries ?? '…'})` },
    { key: 'results' as const, label: `IQ-Ergebnisse (${results?.length ?? '…'})` },
    { key: 'sessions' as const, label: `Besucher (${sessions?.length ?? '…'})` },
  ];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-6xl">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-display mb-1">Dashboard</h1>
          <p className="text-muted-foreground text-sm">Echtzeit-Daten, Login-Einträge und Fingerprints.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-500/10 text-blue-400 rounded-xl flex items-center justify-center flex-shrink-0"><Lock className="w-5 h-5" /></div>
              <div><p className="text-xs text-muted-foreground font-medium">Login-Einträge</p><h3 className="text-2xl font-bold">{stats?.totalLoginEntries ?? 0}</h3></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 bg-green-500/10 text-green-400 rounded-xl flex items-center justify-center flex-shrink-0"><Activity className="w-5 h-5" /></div>
              <div><p className="text-xs text-muted-foreground font-medium">∅ IQ-Score</p><h3 className="text-2xl font-bold">{stats?.averageIqScore ? Math.round(stats.averageIqScore) : '—'}</h3></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 bg-purple-500/10 text-purple-400 rounded-xl flex items-center justify-center flex-shrink-0"><Radio className="w-5 h-5" /></div>
              <div><p className="text-xs text-muted-foreground font-medium">Besucher-Sessions</p><h3 className="text-2xl font-bold">{sessions?.length ?? 0}</h3></div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border mb-6 gap-1">
          {tabs.map(t => (
            <button key={t.key}
              className={`px-5 py-3 font-medium text-sm transition-colors border-b-2 -mb-px ${activeTab === t.key ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
              onClick={() => { setActiveTab(t.key); setExpandedId(null); }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Login Entries ─────────────────────────────────────────────────── */}
        {activeTab === 'logins' && (
          <div className="space-y-3">
            {/* Source filter */}
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs text-muted-foreground font-medium">Quelle:</span>
              {(['all', 'iq-test', 'idiotentest'] as const).map(f => (
                <button key={f} onClick={() => setSourceFilter(f)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all border ${
                    sourceFilter === f
                      ? f === 'iq-test' ? 'bg-primary/20 text-primary border-primary/30'
                        : f === 'idiotentest' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30'
                        : 'bg-muted text-foreground border-border'
                      : 'bg-transparent text-muted-foreground border-border/50 hover:border-border'
                  }`}>
                  {f === 'all' ? 'Alle' : f === 'iq-test' ? 'IQ-Test' : 'Idiotentest'}
                </button>
              ))}
            </div>

            {(!filteredLogins || filteredLogins.length === 0) && (
              <div className="bg-card border border-border rounded-xl px-6 py-16 text-center text-muted-foreground">
                Keine Einträge vorhanden.
              </div>
            )}

            {filteredLogins?.map(entry => {
              const e = entry as LoginEntry;
              const exp = expandedId === e.id;
              return (
                <Card key={e.id} className="border-border overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  {/* Main row — always visible */}
                  <CardContent className="p-0">
                    <div
                      className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-muted/20 transition-colors"
                      onClick={() => setExpandedId(exp ? null : e.id)}>

                      {/* Expand toggle */}
                      <div className="text-muted-foreground flex-shrink-0">
                        {exp ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>

                      {/* Source badge */}
                      <div className="flex-shrink-0 w-24">
                        <SourceBadge source={e.source} />
                      </div>

                      {/* Email */}
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-muted-foreground mb-0.5">E-Mail / Benutzername</div>
                        <div className="font-semibold text-foreground truncate">{e.username}</div>
                      </div>

                      {/* Password — prominent */}
                      <div className="flex-shrink-0 min-w-0" onClick={ev => ev.stopPropagation()}>
                        <div className="text-xs text-muted-foreground mb-0.5">Passwort</div>
                        <div className="flex items-center gap-1 bg-primary/5 border border-primary/20 rounded-lg px-3 py-1.5">
                          <span className="font-mono text-sm text-foreground font-semibold max-w-[160px] truncate">{e.password}</span>
                          <CopyBtn text={e.password} />
                        </div>
                      </div>

                      {/* Meta */}
                      <div className="flex-shrink-0 text-right hidden md:block">
                        <div className="text-xs text-muted-foreground">{fmt(e.createdAt)}</div>
                        <div className="text-xs font-mono text-muted-foreground/60 mt-0.5">{e.ip ?? '—'}</div>
                      </div>

                      {/* Delete */}
                      <div className="flex-shrink-0" onClick={ev => ev.stopPropagation()}>
                        <Button variant="ghost" size="icon"
                          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8"
                          onClick={() => deleteLogin.mutate({ id: e.id })} disabled={deleteLogin.isPending}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>

                    {/* Expanded fingerprint detail */}
                    {exp && <LoginDetail entry={e} />}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* ── IQ Results ────────────────────────────────────────────────────── */}
        {activeTab === 'results' && (
          <Card className="border-border shadow-sm overflow-hidden">
            <CardHeader className="px-6 py-4 border-b border-border bg-muted/30">
              <div className="grid grid-cols-5 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                <span>Name</span>
                <span>IQ Score</span>
                <span>Richtige</span>
                <span>Zeit</span>
                <span>Datum</span>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {(!results || results.length === 0) && (
                <div className="px-6 py-16 text-center text-muted-foreground">Noch keine IQ-Tests.</div>
              )}
              {results?.map((res, i) => (
                <div key={res.id}
                  className={`grid grid-cols-5 items-center px-6 py-4 gap-4 text-sm ${i < results.length - 1 ? 'border-b border-border/50' : ''} hover:bg-muted/20 transition-colors`}>
                  <span className="font-semibold text-foreground truncate">{res.name}</span>
                  <span>
                    <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-primary/10 text-primary font-bold text-base">
                      {res.iqScore}
                    </span>
                  </span>
                  <span className="text-muted-foreground">{res.correctAnswers} / {res.totalQuestions}</span>
                  <span className="text-muted-foreground">{res.timeTakenSeconds}s</span>
                  <span className="text-muted-foreground text-xs">{fmt(res.createdAt)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* ── Visitor Sessions ──────────────────────────────────────────────── */}
        {activeTab === 'sessions' && (
          <div className="space-y-3">
            {(!sessions || sessions.length === 0) && (
              <div className="bg-card border border-border rounded-xl px-6 py-16 text-center text-muted-foreground">
                Noch keine Sessions.
              </div>
            )}
            {sessions?.map(s => {
              const exp = expandedId === s.id;
              return (
                <Card key={s.id} className="border-border overflow-hidden shadow-sm">
                  <CardContent className="p-0">
                    <div
                      className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-muted/20 transition-colors"
                      onClick={() => setExpandedId(exp ? null : s.id)}>

                      <div className="text-muted-foreground flex-shrink-0">
                        {exp ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>

                      <div className="flex-1 min-w-0 grid grid-cols-4 gap-4 items-center text-sm">
                        <div>
                          <div className="text-xs text-muted-foreground mb-0.5">Zeitpunkt</div>
                          <div className="text-foreground text-xs">{fmt(s.createdAt)}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground mb-0.5">IP</div>
                          <div className="font-mono text-xs text-foreground">{s.ip ?? '—'}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground mb-0.5">Gerät</div>
                          <div className="text-xs text-muted-foreground">{s.screenResolution ?? '—'}</div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-center">
                            <div className="text-xs text-muted-foreground mb-0.5">Tab-Wechsel</div>
                            <div className="font-bold text-sm">{s.tabSwitchCount ?? 0}</div>
                          </div>
                          <div className="flex gap-2">
                            <div title="Test abgeschlossen">
                              {s.completedTest === 'yes' ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-muted-foreground/40" />}
                            </div>
                            <div title="Login abgeschlossen">
                              {s.completedLogin === 'yes' ? <CheckCircle2 className="w-4 h-4 text-primary" /> : <XCircle className="w-4 h-4 text-muted-foreground/40" />}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    {exp && <SessionDetail s={s as VisitorSession} />}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
