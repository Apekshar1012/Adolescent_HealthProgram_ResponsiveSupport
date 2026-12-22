import { useEffect, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Check,
  ChevronDown,
  CircleHelp,
  HeartHandshake,
  LayoutDashboard,
  LifeBuoy,
  LockKeyhole,
  Menu,
  MessageCircleHeart,
  MoreHorizontal,
  Printer,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Period = "30d" | "90d" | "180d";

type DashboardData = {
  demo: boolean;
  period_label: string;
  kpis: {
    touchpoints: number;
    sessions: number;
    referrals: number;
    completed_referrals: number;
    completion_rate: number;
    open_follow_ups: number;
    latest_month_touchpoint_change: number;
    latest_month_session_change: number;
    latest_month_completion_change: number;
  };
  trend: Array<{ month: string; touchpoints: number; sessions: number }>;
  referral_pathway: {
    completed: number;
    in_progress: number;
    awaiting_contact: number;
    total: number;
  };
  focus_areas: Array<{ title: string; description: string }>;
};

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

const navItems = [
  { label: "Overview", icon: LayoutDashboard, active: true },
  { label: "Outreach", icon: UsersRound, active: false },
  { label: "Counseling & referrals", icon: HeartHandshake, active: false },
  { label: "Program guidance", icon: BookOpenCheck, active: false },
];

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN").format(value);
}

function StatCard({
  title,
  value,
  detail,
  icon: Icon,
  change,
  positive = true,
}: {
  title: string;
  value: string;
  detail: string;
  icon: typeof Activity;
  change?: string;
  positive?: boolean;
}) {
  return (
    <Card className="stat-card">
      <CardContent className="stat-card-content">
        <div className="stat-topline">
          <div className="stat-icon"><Icon size={18} strokeWidth={1.8} /></div>
          <Button variant="ghost" size="icon" aria-label={`More information about ${title}`} className="more-button">
            <MoreHorizontal size={19} />
          </Button>
        </div>
        <p className="stat-label">{title}</p>
        <div className="stat-value-row">
          <p className="stat-value">{value}</p>
          {change && (
            <Badge variant={positive ? "success" : "warning"} className="change-badge">
              {positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{change}
            </Badge>
          )}
        </div>
        <p className="stat-detail">{detail}</p>
      </CardContent>
    </Card>
  );
}

export default function App() {
  const [period, setPeriod] = useState<Period>("90d");
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetch(`${API_URL}/api/dashboard?period=${period}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("The dashboard service could not be reached.");
        return response.json() as Promise<DashboardData>;
      })
      .then(setData)
      .catch((requestError: unknown) => {
        if (requestError instanceof DOMException && requestError.name === "AbortError") return;
        setError(requestError instanceof Error ? requestError.message : "Unable to load dashboard data.");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [period]);

  const completedPercent = data?.referral_pathway.total
    ? Math.round((data.referral_pathway.completed / data.referral_pathway.total) * 100)
    : 0;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true"><span>m</span></div>
          <div className="brand-name"><strong>MSD for</strong><span>Mothers</span></div>
          <Button variant="ghost" size="icon" className="mobile-close" aria-label="Close menu" onClick={() => setMobileNavOpen(false)}>×</Button>
        </div>
        <div className="workspace-picker">
          <div className="workspace-avatar">P</div>
          <div className="workspace-copy"><span>Workspace</span><strong>Program operations</strong></div>
          <ChevronDown size={15} className="workspace-chevron" />
        </div>
        <p className="nav-caption">PROGRAM</p>
        <nav className="primary-nav" aria-label="Main navigation">
          {navItems.map(({ label, icon: Icon, active }) => (
            <button key={label} className={`nav-link ${active ? "nav-link-active" : ""}`} type="button" aria-current={active ? "page" : undefined}>
              <Icon size={17} strokeWidth={1.8} /> <span>{label}</span>
              {label === "Counseling & referrals" && <span className="nav-count">3</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="support-card">
            <div className="support-icon"><LifeBuoy size={17} /></div>
            <div><strong>Need support?</strong><p>See program resources</p></div>
            <ArrowRight size={15} />
          </div>
          <div className="profile-row">
            <div className="profile-avatar">AM</div>
            <div className="profile-copy"><strong>Program manager</strong><span>Operations team</span></div>
            <MoreHorizontal size={17} />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <Button variant="ghost" size="icon" className="mobile-menu" aria-label="Open menu" onClick={() => setMobileNavOpen(true)}><Menu size={20} /></Button>
          <div className="breadcrumb"><span>Program</span><span className="breadcrumb-slash">/</span><strong>Overview</strong></div>
          <div className="topbar-actions">
            <div className="status-pill"><span className="status-dot" /> Demo workspace</div>
            <Button variant="ghost" size="icon" aria-label="Help" className="help-button"><CircleHelp size={19} /></Button>
            <div className="topbar-avatar">AM</div>
          </div>
        </header>

        <div className="page-wrap">
          <section className="page-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> PROGRAM HEALTH</div>
              <h1>Program overview</h1>
              <p className="page-subtitle">A clear view of outreach, counseling, and referral support.</p>
            </div>
            <div className="heading-actions">
              <label className="period-select-wrap">
                <span className="sr-only">Reporting period</span>
                <select value={period} onChange={(event) => setPeriod(event.target.value as Period)} className="period-select">
                  <option value="30d">Latest demo month</option>
                  <option value="90d">Latest 3 demo months</option>
                  <option value="180d">All 6 demo months</option>
                </select>
                <ChevronDown size={15} />
              </label>
              <Button className="share-button" onClick={() => window.print()}><Printer size={15} /> Print / save</Button>
            </div>
          </section>

          <div className="demo-banner">
            <div className="demo-banner-icon"><ShieldCheck size={17} /></div>
            <p><strong>Demo data:</strong> fictional, aggregate figures for illustration. No individual health records are shown.</p>
            <Badge variant="outline" className="demo-tag">SAMPLE</Badge>
          </div>

          {error && <div className="error-banner" role="alert">{error} Start the Python API and refresh this page to load the dashboard.</div>}
          {loading && !data && <div className="loading-state" role="status">Loading program overview…</div>}

          {data && (
            <>
              <section className="metrics-grid" aria-label="Program metrics">
                <StatCard title="Outreach touchpoints" value={formatNumber(data.kpis.touchpoints)} detail={`${data.period_label} · aggregate contacts`} icon={UsersRound} change={`${data.kpis.latest_month_touchpoint_change}%`} />
                <StatCard title="Information sessions" value={formatNumber(data.kpis.sessions)} detail="Consent, pregnancy prevention & support" icon={BookOpenCheck} change={`${data.kpis.latest_month_session_change}%`} />
                <StatCard title="Completed referrals" value={formatNumber(data.kpis.completed_referrals)} detail={`${data.kpis.completion_rate}% of ${formatNumber(data.kpis.referrals)} handoffs`} icon={HeartHandshake} />
                <StatCard title="Open follow-ups" value={formatNumber(data.kpis.open_follow_ups)} detail="In progress or awaiting contact" icon={MessageCircleHeart} />
              </section>

              <section className="dashboard-grid">
                <Card className="trend-card">
                  <CardHeader className="panel-header trend-header">
                    <div>
                      <div className="panel-title-row"><CardTitle>Outreach & sessions</CardTitle><Badge variant="secondary" className="period-badge">{data.period_label}</Badge></div>
                      <CardDescription>Program touchpoints alongside group information sessions</CardDescription>
                    </div>
                    <Button variant="ghost" size="icon" aria-label="More chart options" className="more-button"><MoreHorizontal size={19} /></Button>
                  </CardHeader>
                  <CardContent className="chart-content">
                    <div className="chart-legend"><span><i className="legend-dot touchpoints-dot" /> Touchpoints</span><span><i className="legend-dot sessions-dot" /> Sessions</span></div>
                    <div className="chart-wrap">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data.trend} margin={{ top: 12, right: 8, left: -22, bottom: 0 }}>
                          <defs>
                            <linearGradient id="touchpointFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#45947d" stopOpacity={0.17} /><stop offset="95%" stopColor="#45947d" stopOpacity={0.01} /></linearGradient>
                            <linearGradient id="sessionFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e8aa61" stopOpacity={0.18} /><stop offset="95%" stopColor="#e8aa61" stopOpacity={0.01} /></linearGradient>
                          </defs>
                          <CartesianGrid stroke="#edf0ed" vertical={false} />
                          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#929a95", fontSize: 12 }} dy={10} />
                          <YAxis yAxisId="touchpoints" axisLine={false} tickLine={false} tick={{ fill: "#929a95", fontSize: 11 }} />
                          <YAxis yAxisId="sessions" orientation="right" axisLine={false} tickLine={false} tick={{ fill: "#929a95", fontSize: 11 }} />
                          <Tooltip contentStyle={{ borderRadius: 12, borderColor: "#e7ebe7", boxShadow: "0 8px 24px #1d34260d" }} />
                          <Area yAxisId="touchpoints" type="monotone" dataKey="touchpoints" name="Touchpoints" stroke="#408b75" strokeWidth={2.5} fill="url(#touchpointFill)" activeDot={{ r: 5, strokeWidth: 0 }} />
                          <Area yAxisId="sessions" type="monotone" dataKey="sessions" name="Sessions" stroke="#d99b50" strokeWidth={2.5} fill="url(#sessionFill)" activeDot={{ r: 5, strokeWidth: 0 }} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="chart-footnote"><span><span className="chart-footnote-dot" /> Separate scales: touchpoints left, sessions right</span><span>{loading ? "Updating…" : "Fictional demo aggregates"}</span></div>
                  </CardContent>
                </Card>

                <Card className="pathway-card">
                  <CardHeader className="panel-header pathway-header">
                    <div>
                      <div className="panel-title-row"><CardTitle>Referral pathway</CardTitle><span className="round-icon"><LockKeyhole size={15} /></span></div>
                      <CardDescription>Aggregate service linkage status</CardDescription>
                    </div>
                    <Button variant="ghost" size="icon" aria-label="More referral details" className="more-button"><MoreHorizontal size={19} /></Button>
                  </CardHeader>
                  <CardContent className="pathway-content">
                    <div className="completion-block">
                      <div className="completion-copy"><strong>{completedPercent}%</strong><span>of handoffs completed</span></div>
                      <Badge variant="success" className="completion-chip"><Check size={12} /> {data.referral_pathway.completed} completed</Badge>
                    </div>
                    <div className="stacked-progress" role="img" aria-label={`${completedPercent}% of referral handoffs completed`}>
                      <span className="progress-completed" style={{ width: `${completedPercent}%` }} />
                      <span className="progress-progress" style={{ width: `${data.referral_pathway.total ? (data.referral_pathway.in_progress / data.referral_pathway.total) * 100 : 0}%` }} />
                    </div>
                    <div className="pathway-legend">
                      <div><span className="path-dot dot-completed" /><span>Completed</span><strong>{data.referral_pathway.completed}</strong></div>
                      <div><span className="path-dot dot-progress" /><span>In progress</span><strong>{data.referral_pathway.in_progress}</strong></div>
                      <div><span className="path-dot dot-awaiting" /><span>Awaiting contact</span><strong>{data.referral_pathway.awaiting_contact}</strong></div>
                    </div>
                    <div className="confidential-note"><LockKeyhole size={14} /><span>Confidential counseling and referral services should remain in approved systems.</span></div>
                  </CardContent>
                </Card>
              </section>

              <section className="bottom-grid">
                <Card className="focus-card">
                  <CardHeader className="panel-header lower-card-header">
                    <div><CardTitle>Program focus</CardTitle><CardDescription>Support reflected in the project clause</CardDescription></div>
                    <Badge variant="outline" className="focus-label">3 focus areas</Badge>
                  </CardHeader>
                  <CardContent className="focus-list">
                    {data.focus_areas.map((focus, index) => (
                      <div className="focus-item" key={focus.title}>
                        <div className={`focus-number focus-number-${index + 1}`}>{String(index + 1).padStart(2, "0")}</div>
                        <div><strong>{focus.title}</strong><p>{focus.description}</p></div>
                        <ArrowRight size={16} className="focus-arrow" />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="safeguards-card">
                  <CardHeader className="panel-header lower-card-header">
                    <div><CardTitle>Service principles</CardTitle><CardDescription>Guidance for program delivery</CardDescription></div>
                    <span className="safeguard-seal"><ShieldCheck size={17} /></span>
                  </CardHeader>
                  <CardContent className="safeguard-list">
                    <div className="safeguard-item"><span className="safeguard-check"><Check size={13} /></span><div><strong>Confidential and age-appropriate</strong><p>Provide information in a way young people can use safely.</p></div></div>
                    <div className="safeguard-item"><span className="safeguard-check"><Check size={13} /></span><div><strong>Nonjudgmental and without stigma</strong><p>Keep care accessible and respectful.</p></div></div>
                    <div className="safeguard-item"><span className="safeguard-check"><Check size={13} /></span><div><strong>Timely referral when needed</strong><p>Connect to reproductive-health and substance-use support.</p></div></div>
                  </CardContent>
                </Card>
              </section>
            </>
          )}

          <footer className="page-footer"><span>MSD for Mothers · Program operations prototype</span><span><ShieldCheck size={13} /> Aggregate demo data only</span></footer>
        </div>
      </main>
    </div>
  );
}
