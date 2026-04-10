import { useEffect, useMemo, useRef, useState } from "react";

/**
 * EGA Mentorship International – Vercel-ready front end
 * React + Vite + Tailwind. No raw HTML pages; everything is component-driven.
 * Frontend lives here. Backend-ready patterns are baked in (auth, role gates, data models,
 * API adapters, and analytics hooks) so you can plug Vercel Serverless/Edge functions or Supabase later.
 *
 * Visual language taken from the existing site: deep navy + vibrant teal + gold accent.
 * Logo: inline EGA mark (use your /egalogo.jpg in production by swapping <Logo/> src).
 */

type Role = "guest" | "participant" | "mentor" | "admin";

type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  cohort?: string;
  country?: string;
  sdgInterest?: number[]; // 1-17
};

type Session = {
  id: string;
  title: string;
  mentor: string;
  date: string; // ISO
  attendees: number;
  sdg: number;
};

type Metric = { week: string; participants: number; mentors: number; completion: number };

const egaPalette = {
  navy: "#0B1F3A",
  navy2: "#0E2A4F",
  teal: "#00B6A7",
  tealDark: "#009485",
  gold: "#F5B841",
  ink: "#0F172A",
  mist: "#F6F8FB",
};

const sdgs: { id: number; title: string; color: string; blurb: string }[] = [
  { id: 1, title: "No Poverty", color: "#E5243B", blurb: "Break cycles through education-to-enterprise pathways." },
  { id: 2, title: "Zero Hunger", color: "#DDA63A", blurb: "Link agri-tech mentorship to sustainable food systems." },
  { id: 3, title: "Good Health & Well-being", color: "#4C9F38", blurb: "Youth wellness & psychosocial support in programs." },
  { id: 4, title: "Quality Education", color: "#C5192D", blurb: "Core to EGA: scholarships, tutoring, labs, portfolios." },
  { id: 5, title: "Gender Equality", color: "#FF3A21", blurb: "Girls in STEM, women-led ventures, inclusive curricula." },
  { id: 6, title: "Clean Water & Sanitation", color: "#26BDE2", blurb: "STEM projects for WASH innovation." },
  { id: 7, title: "Affordable & Clean Energy", color: "#FCC30B", blurb: "Green energy clubs & prototype builds." },
  { id: 8, title: "Decent Work & Economic Growth", color: "#A21942", blurb: "Internships, micro-incubation, career labs." },
  { id: 9, title: "Industry, Innovation & Infrastructure", color: "#FD6925", blurb: "Makerspaces, design sprints, product studios." },
  { id: 10, title: "Reduced Inequalities", color: "#DD1367", blurb: "Scholarships & accessibility-first learning." },
  { id: 11, title: "Sustainable Cities", color: "#FD9D24", blurb: "Urban design challenges with local councils." },
  { id: 12, title: "Responsible Consumption", color: "#BF8B2E", blurb: "Circular economy and product life-cycle literacy." },
  { id: 13, title: "Climate Action", color: "#3F7E44", blurb: "Climate labs, hackathons, advocacy campaigns." },
  { id: 14, title: "Life Below Water", color: "#0A97D9", blurb: "Coastal ecosystems & blue economy projects." },
  { id: 15, title: "Life on Land", color: "#56C02B", blurb: "Reforestation, biodiversity, and soil health." },
  { id: 16, title: "Peace, Justice & Strong Institutions", color: "#00689D", blurb: "Youth leadership, debate, civic tech." },
  { id: 17, title: "Partnerships for the Goals", color: "#19486A", blurb: "Universities, NGOs, and industry alliances." },
];

// --- Mock seed data (replace with API calls to Vercel functions later) ---
const seedMetrics: Metric[] = [
  { week: "W1", participants: 120, mentors: 24, completion: 62 },
  { week: "W2", participants: 165, mentors: 28, completion: 66 },
  { week: "W3", participants: 210, mentors: 31, completion: 71 },
  { week: "W4", participants: 242, mentors: 33, completion: 73 },
  { week: "W5", participants: 281, mentors: 36, completion: 76 },
  { week: "W6", participants: 330, mentors: 40, completion: 79 },
  { week: "W7", participants: 358, mentors: 43, completion: 81 },
  { week: "W8", participants: 394, mentors: 45, completion: 84 },
];

const seedSessions: Session[] = [
  { id: "s1", title: "Portfolio to Job Pipeline", mentor: "Dr. Aisha Bello", date: new Date(Date.now() + 864e5).toISOString(), attendees: 42, sdg: 8 },
  { id: "s2", title: "Climate Data Storytelling", mentor: "Prof. Kenji Tanaka", date: new Date(Date.now() + 2 * 864e5).toISOString(), attendees: 37, sdg: 13 },
  { id: "s3", title: "Girls in Robotics Lab", mentor: "Engr. Zara Okoro", date: new Date(Date.now() + 3 * 864e5).toISOString(), attendees: 55, sdg: 5 },
  { id: "s4", title: "Scholarship Strategy Sprint", mentor: "Ms. Lara Schmidt", date: new Date(Date.now() + 4 * 864e5).toISOString(), attendees: 63, sdg: 4 },
];

function useLocalStorage<T>(key: string, initial: T) {
  const [val, setVal] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }, [key, val]);
  return [val, setVal] as const;
}

function Logo({ size = 28 }: { size?: number }) {
  // Swap this inline mark with your real logo file (/egalogo.jpg) when deploying.
  return (
    <div className="flex items-center gap-2 select-none">
      <div
        className="grid place-items-center rounded-xl shadow-sm"
        style={{
          width: size + 10,
          height: size + 10,
          background: `linear-gradient(135deg, ${egaPalette.teal} 0%, ${egaPalette.navy} 120%)`,
        }}
        aria-hidden
      >
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <defs>
            <linearGradient id="g" x1="0" y1="0" x2="48" y2="48">
              <stop stopColor="white" stopOpacity="0.95" />
              <stop offset="1" stopColor="white" stopOpacity="0.75" />
            </linearGradient>
          </defs>
          <path d="M8 30c6-8 14-12 22-10-6 6-10 12-10 20-6-2-10-6-12-10Z" fill="url(#g)" />
          <path d="M32 8c4 6 6 12 4 20 4-2 8-6 9-12-3-4-8-7-13-8Z" fill="white" fillOpacity="0.9" />
          <circle cx="18" cy="18" r="3.2" fill="white" />
        </svg>
      </div>
      <div className="leading-tight">
        <div className="text-[11px] uppercase tracking-[0.2em] text-white/70">EGA</div>
        <div className="text-[15px] font-semibold text-white">Mentorship International</div>
      </div>
    </div>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] uppercase tracking-wide text-white/80 backdrop-blur">
      {children}
    </span>
  );
}

function Card(props: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={
        "group relative overflow-hidden rounded-2xl border border-slate-200/60 bg-white/70 p-5 shadow-[0_10px_30px_-12px_rgba(2,6,23,0.25)] backdrop-blur-xl transition hover:shadow-[0_20px_50px_-15px_rgba(2,6,23,0.35)] " +
        (props.className ?? "")
      }
    />
  );
}

function Button({
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "soft" }) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition active:scale-[0.98]";
  const styles = {
    primary: "bg-[var(--ega-teal)] text-white hover:brightness-110 shadow-[0_10px_20px_-10px_rgba(0,182,167,0.6)]",
    ghost: "bg-transparent text-slate-700 hover:bg-slate-100 border border-slate-200",
    soft: "bg-slate-900/5 text-slate-800 hover:bg-slate-900/10",
  } as const;
  return <button {...props} className={`${base} ${styles[variant]} ${props.className ?? ""}`} style={{ ["--ega-teal" as any]: egaPalette.teal }} />;
}

function SectionTitle({ kicker, title, right }: { kicker?: string; title: string; right?: React.ReactNode }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        {kicker && <div className="mb-1 text-[11px] uppercase tracking-[0.18em] text-slate-500">{kicker}</div>}
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">{title}</h2>
      </div>
      {right}
    </div>
  );
}

function Stat({ label, value, delta }: { label: string; value: string; delta?: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <div className="text-2xl font-semibold text-slate-900">{value}</div>
        {delta && <div className="text-xs text-emerald-600">{delta}</div>}
      </div>
    </div>
  );
}

// Tiny SVG sparkline (no external charts)
function Sparkline({ data, color = egaPalette.teal }: { data: number[]; color?: string }) {
  const w = 240, h = 60, pad = 6;
  const min = Math.min(...data), max = Math.max(...data);
  const norm = (v: number) => (max === min ? h / 2 : pad + ((v - min) / (max - min)) * (h - pad * 2));
  const step = (w - pad * 2) / (data.length - 1);
  const d = data.map((v, i) => `${i === 0 ? "M" : "L"} ${pad + i * step} ${h - norm(v)}`).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <path d={d} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
      <path d={`${d} L ${w - pad} ${h - pad} L ${pad} ${h - pad} Z`} fill={color} fillOpacity={0.08} />
    </svg>
  );
}

export default function App() {
  const [route, setRoute] = useLocalStorage<"home" | "programs" | "sdgs" | "consultancy" | "auth" | "dashboard">("ega_route", "home");
  const [user, setUser] = useLocalStorage<User | null>("ega_user", null);
  const [metrics] = useState<Metric[]>(seedMetrics);
  const [sessions] = useState<Session[]>(seedSessions);
  const [toast, setToast] = useState<string | null>(null);

  const isAuthed = !!user;
  const role: Role = user?.role ?? "guest";

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const growth = useMemo(() => {
    const p = metrics.map(m => m.participants);
    const m = metrics.map(m => m.mentors);
    const c = metrics.map(m => m.completion);
    const last = metrics[metrics.length - 1];
    const prev = metrics[metrics.length - 2];
    return {
      p, m, c,
      dp: Math.round(((last.participants - prev.participants) / prev.participants) * 100),
      dm: Math.round(((last.mentors - prev.mentors) / prev.mentors) * 100),
      dc: last.completion - prev.completion,
    };
  }, [metrics]);

  // Simulate API adapter you can point to Vercel functions later
  const api = useRef({
    async register(input: Partial<User> & { password?: string }) {
      const u: User = {
        id: crypto.randomUUID(),
        name: input.name || "New Participant",
        email: input.email || "user@ega.org",
        role: (input.role as Role) || "participant",
        country: input.country || "—",
        cohort: "2025A",
        sdgInterest: input.sdgInterest || [4, 8, 13],
      };
      setUser(u);
      setRoute("dashboard");
      setToast("Welcome to EGA!");
      return u;
    },
    async login(email: string) {
      const u: User = {
        id: "demo",
        name: email.includes("mentor") ? "Mentor Demo" : "Participant Demo",
        email,
        role: email.includes("mentor") ? "mentor" : "participant",
        country: "Global",
        cohort: "2025A",
        sdgInterest: [4, 5, 8, 13, 17],
      };
      setUser(u);
      setRoute("dashboard");
      setToast("Signed in");
      return u;
    },
    async logout() {
      setUser(null);
      setRoute("home");
      setToast("Signed out");
    },
  }).current;

  return (
    <div className="min-h-screen bg-[radial-gradient(1200px_600px_at_80%_-10%,rgba(0,182,167,0.18),transparent),radial-gradient(900px_500px_at_10%_0%,rgba(11,31,58,0.25),transparent)]">
      <style>{`
        :root { color-scheme: light; }
        ::selection { background: ${egaPalette.teal}33; }
      `}</style>

      {/* Top Nav */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[rgba(11,31,58,0.7)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-3">
          <button onClick={() => setRoute("home")} className="group flex items-center gap-3">
            <Logo />
          </button>
          <nav className="hidden items-center gap-1 md:flex">
            {[
              { k: "home", label: "Home" },
              { k: "programs", label: "Programs" },
              { k: "sdgs", label: "SDGs" },
              { k: "consultancy", label: "Educational Consultancy" },
            ].map(i => (
              <button
                key={i.k}
                onClick={() => setRoute(i.k as any)}
                className={`rounded-xl px-3 py-2 text-sm text-white/85 hover:bg-white/10 hover:text-white ${route === i.k ? "bg-white/10 text-white" : ""}`}
              >
                {i.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {isAuthed ? (
              <>
                <Pill>{user?.role}</Pill>
                <button onClick={() => setRoute("dashboard")} className="hidden rounded-xl bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/15 md:inline-flex">
                  Dashboard
                </button>
                <Button variant="soft" onClick={() => api.logout()} className="!bg-white/10 !text-white hover:!bg-white/15">Sign out</Button>
              </>
            ) : (
              <>
                <button onClick={() => setRoute("auth")} className="rounded-xl bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/15">Sign in</button>
                <Button onClick={() => setRoute("auth")}>Join EGA</Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      {route === "home" && (
        <section className="relative overflow-hidden">
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-4 py-12 md:grid-cols-2 md:py-20">
            <div>
              <div className="mb-3 flex flex-wrap gap-2">
                <Pill>Global Mentorship</Pill>
                <Pill>Scholarships</Pill>
                <Pill>17 SDGs Aligned</Pill>
              </div>
              <h1 className="text-[42px] font-semibold leading-[1.05] tracking-tight text-white md:text-6xl">
                Build future-ready talent through mentorship that travels.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80">
                EGA Mentorship International connects students, early-career professionals, and mentors across 40+ countries.
                We pair rigorous learning with real-world projects tied to the UN Sustainable Development Goals.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button onClick={() => setRoute("auth")}>Become a Participant</Button>
                <Button variant="ghost" onClick={() => setRoute("consultancy")} className="!border-white/20 !text-white hover:!bg-white/10">Book Educational Consultancy</Button>
              </div>
              <div className="mt-8 grid grid-cols-3 gap-3 max-w-md">
                <Stat label="Participants" value="3,940+" delta="+12% MoM" />
                <Stat label="Mentors" value="450+" delta="+8% MoM" />
                <Stat label="Completion" value="84%" delta="+3pp" />
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-[#00B6A7]/30 to-[#0B1F3A]/40 blur-2xl" />
              <Card className="bg-white/80">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs uppercase tracking-wide text-slate-500">Growth – last 8 weeks</div>
                    <div className="text-lg font-semibold text-slate-900">Participants & Mentors</div>
                  </div>
                  <Pill>Live</Pill>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 p-3">
                    <div className="text-xs text-slate-500">Participants</div>
                    <div className="mt-1 flex items-end justify-between">
                      <div className="text-xl font-semibold">{metrics.at(-1)?.participants}</div>
                      <Sparkline data={growth.p} />
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3">
                    <div className="text-xs text-slate-500">Mentors</div>
                    <div className="mt-1 flex items-end justify-between">
                      <div className="text-xl font-semibold">{metrics.at(-1)?.mentors}</div>
                      <Sparkline data={growth.m} color={egaPalette.navy2} />
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3">
                    <div className="text-xs text-slate-500">Completion %</div>
                    <div className="mt-1 flex items-end justify-between">
                      <div className="text-xl font-semibold">{metrics.at(-1)?.completion}%</div>
                      <Sparkline data={growth.c} color={egaPalette.gold} />
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-600">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">+{growth.dp}% participants</span>
                  <span className="rounded-full bg-sky-50 px-2.5 py-1 text-sky-700">+{growth.dm}% mentors</span>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-700">+{growth.dc}pp completion</span>
                </div>
              </Card>
            </div>
          </div>
        </section>
      )}

      {/* Programs */}
      {route === "programs" && (
        <main className="mx-auto max-w-[1200px] px-4 py-12">
          <SectionTitle kicker="Flagship" title="Mentorship Programs" right={<Button variant="ghost" onClick={() => setRoute("auth")}>Apply now</Button>} />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              { t: "Future Skills Accelerator", d: "8-week sprint: product thinking, data literacy, AI tooling, and portfolio building.", sdg: [4,8,9] },
              { t: "SDG Impact Labs", d: "Quarterly challenges tackling real community problems with mentor squads.", sdg: [11,13,17] },
              { t: "Scholarship Pathway", d: "End-to-end guidance: essays, interviews, test prep, and financial literacy.", sdg: [4,10] },
              { t: "Women in STEM", d: "Mentorship circles, labs, and internships for girls and women in tech.", sdg: [5,9] },
              { t: "Green Innovators", d: "Climate-tech prototyping with university and industry partners.", sdg: [7,13,15] },
              { t: "Global Exchange", d: "Virtual internships & cultural labs with partner schools worldwide.", sdg: [4,17] },
            ].map((p) => (
              <Card key={p.t} className="flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold text-slate-900">{p.t}</h3>
                  <div className="flex gap-1">
                    {p.sdg.map(id => {
                      const s = sdgs.find(x => x.id === id)!;
                      return <span key={id} title={s.title} className="grid h-6 w-6 place-items-center rounded-full text-[10px] font-bold text-white" style={{ background: s.color }}>{id}</span>;
                    })}
                  </div>
                </div>
                <p className="mt-2 grow text-sm leading-relaxed text-slate-600">{p.d}</p>
                <div className="mt-4 flex gap-2">
                  <Button onClick={() => setRoute("auth")}>Join</Button>
                  <Button variant="ghost" onClick={() => setRoute("sdgs")}>See SDG links</Button>
                </div>
              </Card>
            ))}
          </div>
        </main>
      )}

      {/* SDGs */}
      {route === "sdgs" && (
        <main className="mx-auto max-w-[1200px] px-4 py-12">
          <SectionTitle kicker="Framework" title="17 UN Sustainable Development Goals" right={<span className="text-sm text-slate-500">Tap a goal to see EGA alignment</span>} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {sdgs.map(s => (
              <button key={s.id} className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="h-1.5 w-full" style={{ background: s.color }} />
                <div className="p-3">
                  <div className="flex items-center gap-2">
                    <span className="grid h-7 w-7 place-items-center rounded-lg text-xs font-bold text-white" style={{ background: s.color }}>{s.id}</span>
                    <div className="text-[13px] font-semibold leading-snug text-slate-900">{s.title}</div>
                  </div>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">{s.blurb}</p>
                </div>
                <div className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100" style={{ background: `linear-gradient(to top, ${s.color}14, transparent)` }} />
              </button>
            ))}
          </div>

          <div className="mt-12">
            <SectionTitle kicker="In practice" title="How EGA maps programs to SDGs" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Card>
                <h4 className="font-semibold text-slate-900">Curriculum Integration</h4>
                <p className="mt-2 text-sm text-slate-600">Every project brief includes an SDG outcome, rubric, and impact metric. Mentors score impact alongside technical quality.</p>
                <ul className="mt-3 list-disc pl-5 text-sm text-slate-700">
                  <li>SDG tagging at ideation</li>
                  <li>Impact diary & reflection prompts</li>
                  <li>Community partner validation</li>
                </ul>
              </Card>
              <Card>
                <h4 className="font-semibold text-slate-900">Reporting & Transparency</h4>
                <p className="mt-2 text-sm text-slate-600">Quarterly impact reports publish participation by SDG, demographics, and completion, exportable for partners.</p>
                <div className="mt-3 flex gap-2">
                  <Button variant="ghost">Download sample report</Button>
                  <Button onClick={() => setRoute("consultancy")}>Request custom analytics</Button>
                </div>
              </Card>
            </div>
          </div>
        </main>
      )}

      {/* Educational Consultancy */}
      {route === "consultancy" && (
        <main className="mx-auto max-w-[1200px] px-4 py-12">
          <SectionTitle kicker="New Service" title="Educational Consultancy" right={<Pill>International Standard</Pill>} />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <Card className="md:col-span-2">
              <h3 className="text-xl font-semibold text-slate-900">For schools, universities, NGOs, and ministries</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                EGA designs and delivers mentorship ecosystems: curriculum, mentor training, safeguarding, analytics, and partnership brokering.
                Engagements are modular and aligned to the SDGs.
              </p>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  { t: "Program Design", d: "Cohort models, learning outcomes, SDG alignment, assessment." },
                  { t: "Mentor Academy", d: "Train-the-trainer, safeguarding, feedback, and coaching." },
                  { t: "Scholarship Systems", d: "Policy, rubrics, selection, and audit-ready reporting." },
                  { t: "Impact Analytics", d: "Dashboards, growth tracking, and longitudinal studies." },
                  { t: "Partnerships", d: "University, industry, and donor matchmaking." },
                  { t: "Quality Assurance", d: "Observations, moderation, and continuous improvement." },
                ].map(i => (
                  <div key={i.t} className="rounded-xl border border-slate-200 p-4">
                    <div className="text-sm font-semibold text-slate-900">{i.t}</div>
                    <div className="mt-1 text-sm text-slate-600">{i.d}</div>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <h4 className="font-semibold text-slate-900">Book a discovery call</h4>
              <form
                className="mt-3 space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  setToast("Request sent – we’ll reach out in 24h");
                }}
              >
                {[
                  { n: "org", p: "Organization" },
                  { n: "contact", p: "Contact name" },
                  { n: "email", p: "Work email", t: "email" },
                  { n: "country", p: "Country" },
                ].map(f => (
                  <input key={f.n} name={f.n} type={(f as any).t || "text"} placeholder={f.p} required className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none ring-0 placeholder:text-slate-400 focus:border-slate-300" />
                ))}
                <textarea name="brief" placeholder="What do you want to achieve?" rows={4} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-slate-300" />
                <Button type="submit" className="w-full">Request proposal</Button>
                <p className="text-center text-[11px] leading-relaxed text-slate-500">By submitting, you agree to our data processing for consultancy intake.</p>
              </form>
            </Card>
          </div>
        </main>
      )}

      {/* Auth */}
      {route === "auth" && (
        <main className="mx-auto grid max-w-[1100px] grid-cols-1 gap-8 px-4 py-12 md:grid-cols-2">
          <div>
            <SectionTitle kicker="Get started" title="Create your EGA account" />
            <Card>
              <form
                className="grid grid-cols-1 gap-3"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  await api.register({
                    name: String(fd.get("name") || ""),
                    email: String(fd.get("email") || ""),
                    role: String(fd.get("role") || "participant") as Role,
                    country: String(fd.get("country") || ""),
                    sdgInterest: Array.from(fd.getAll("sdg")).map(n => Number(n)),
                  });
                }}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input name="name" placeholder="Full name" required className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-300" />
                  <input name="email" type="email" placeholder="Email" required className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-300" />
                  <select name="role" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-300">
                    <option value="participant">Participant</option>
                    <option value="mentor">Mentor</option>
                  </select>
                  <input name="country" placeholder="Country" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-300" />
                </div>
                <div>
                  <div className="mb-1 text-xs uppercase tracking-wide text-slate-500">SDG interests (pick 3+)</div>
                  <div className="flex flex-wrap gap-1.5">
                    {sdgs.map(s => (
                      <label key={s.id} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-1 text-xs">
                        <input type="checkbox" name="sdg" value={s.id} className="accent-[var(--ega-teal)]" style={{ ["--ega-teal" as any]: egaPalette.teal }} />
                        <span className="grid h-4 w-4 place-items-center rounded text-[10px] font-bold text-white" style={{ background: s.color }}>{s.id}</span>
                        <span className="text-slate-700">{s.title}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <Button type="submit" className="mt-1 w-full">Create account</Button>
              </form>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs text-slate-500">Already have an account?</span>
                <form
                  className="flex items-center gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    api.login(String(fd.get("loginEmail") || "participant@ega.org"));
                  }}
                >
                  <input name="loginEmail" placeholder="email to demo login" className="w-48 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-slate-300" />
                  <Button variant="ghost" type="submit">Sign in</Button>
                </form>
              </div>
            </Card>
          </div>
          <div className="self-start">
            <SectionTitle kicker="Why EGA" title="International-standard mentorship" />
            <div className="grid grid-cols-1 gap-4">
              {[
                { t: "Safeguarding first", d: "Background-checked mentors, code of conduct, and secure comms." },
                { t: "Evidence-led", d: "Pre/post assessments, portfolios, and longitudinal tracking." },
                { t: "Career outcomes", d: "Internship pipelines and employer showcases each term." },
                { t: "Global cohorts", d: "Time-zone aware scheduling and multilingual resources." },
              ].map(i => (
                <Card key={i.t}>
                  <div className="text-sm font-semibold text-slate-900">{i.t}</div>
                  <div className="mt-1 text-sm text-slate-600">{i.d}</div>
                </Card>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* Dashboard */}
      {route === "dashboard" && (
        <main className="mx-auto max-w-[1200px] px-4 py-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Dashboard</div>
              <h2 className="text-2xl font-semibold text-slate-900">
                Welcome back, {user?.name?.split(" ")[0] || "there"}
              </h2>
            </div>
            <div className="flex gap-2">
              <Pill>Role: {role}</Pill>
              <Pill>Cohort: {user?.cohort || "—"}</Pill>
              <Pill>Country: {user?.country || "—"}</Pill>
            </div>
          </div>

          {/* Top metrics */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <Card>
              <div className="text-xs text-slate-500">Your SDG Focus</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(user?.sdgInterest || [4, 8, 13]).map(id => {
                  const s = sdgs.find(x => x.id === id)!;
                  return <span key={id} className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] text-white" style={{ background: s.color }}><b>{id}</b> {s.title}</span>;
                })}
              </div>
            </Card>
            <Card>
              <div className="text-xs text-slate-500">Upcoming Sessions</div>
              <div className="mt-1 text-2xl font-semibold">{sessions.length}</div>
              <div className="mt-2 text-xs text-slate-500">Next: {new Date(sessions[0].date).toLocaleString()}</div>
            </Card>
            <Card>
              <div className="text-xs text-slate-500">Completion Rate</div>
              <div className="mt-1 text-2xl font-semibold">{metrics.at(-1)?.completion}%</div>
              <div className="mt-2"><Sparkline data={growth.c} color={egaPalette.gold} /></div>
            </Card>
            <Card>
              <div className="text-xs text-slate-500">Community Growth</div>
              <div className="mt-1 text-2xl font-semibold">+{growth.dp}%</div>
              <div className="mt-2"><Sparkline data={growth.p} /></div>
            </Card>
          </div>

          {/* Role-based panels */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Participant panel */}
            <Card className="lg:col-span-2">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-900">Your Learning Path</h3>
                <Button variant="ghost" onClick={() => setRoute("programs")}>Browse programs</Button>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                {[
                  { t: "Portfolio Foundations", p: 78, next: "Case Study #2" },
                  { t: "Data for Impact", p: 54, next: "Mini project: SDG 13" },
                  { t: "Scholarship Writing", p: 41, next: "Personal statement draft" },
                ].map(c => (
                  <div key={c.t} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium text-slate-900">{c.t}</div>
                      <div className="text-xs text-slate-500">{c.p}%</div>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full" style={{ width: `${c.p}%`, background: egaPalette.teal }} />
                    </div>
                    <div className="mt-2 text-xs text-slate-600">Next: {c.next}</div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Mentor/Analytics panel */}
            <Card>
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-900">{role === "mentor" ? "Mentor Analytics" : "Program Analytics"}</h3>
                <Pill>Last 8 weeks</Pill>
              </div>
              <div className="mt-4 space-y-4">
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs text-slate-500"><span>Participants</span><span>{metrics.at(-1)?.participants}</span></div>
                  <Sparkline data={growth.p} />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs text-slate-500"><span>Mentors</span><span>{metrics.at(-1)?.mentors}</span></div>
                  <Sparkline data={growth.m} color={egaPalette.navy2} />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs text-slate-500"><span>Completion %</span><span>{metrics.at(-1)?.completion}%</span></div>
                  <Sparkline data={growth.c} color={egaPalette.gold} />
                </div>
                {role === "mentor" && (
                  <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                    Tip: invite 2 more mentees this week to keep your squad at optimal size (5–7).
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Sessions */}
          <div className="mt-6">
            <SectionTitle title="Upcoming Sessions" kicker="Calendar" right={<Button variant="ghost" onClick={() => setToast("ICS export coming soon")}>Export</Button>} />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {sessions.map(s => {
                const sdg = sdgs.find(x => x.id === s.sdg)!;
                return (
                  <Card key={s.id} className="flex flex-col">
                    <div className="flex items-center justify-between">
                      <div className="text-[11px] uppercase tracking-wide text-slate-500">{new Date(s.date).toLocaleDateString()}</div>
                      <span className="grid h-6 w-6 place-items-center rounded-full text-[10px] font-bold text-white" style={{ background: sdg.color }}>{sdg.id}</span>
                    </div>
                    <div className="mt-1 text-[15px] font-semibold text-slate-900">{s.title}</div>
                    <div className="text-xs text-slate-600">with {s.mentor}</div>
                    <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                      <span>{s.attendees} attending</span>
                      <button onClick={() => setToast("Added to your calendar")} className="rounded-lg border border-slate-200 px-2 py-1 hover:bg-slate-50">RSVP</button>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Admin quick actions */}
          {(role === "admin" || role === "mentor") && (
            <div className="mt-8">
              <SectionTitle title="Quick Actions" kicker="Operations" />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { t: "Create cohort", a: () => setToast("Cohort draft created") },
                  { t: "Invite mentors", a: () => setToast("Invites sent") },
                  { t: "Upload rubric", a: () => setToast("Rubric uploaded") },
                  { t: "Generate report", a: () => setToast("Report queued") },
                ].map(b => (
                  <button key={b.t} onClick={b.a} className="group rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                    <div className="text-sm font-medium text-slate-900">{b.t}</div>
                    <div className="mt-1 text-xs text-slate-500">One-click, Vercel-ready</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </main>
      )}

      {/* Global footer */}
      <footer className="border-t border-slate-200/70 bg-white/60 backdrop-blur">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 px-4 py-10 md:grid-cols-4">
          <div>
            <div className="mb-3"><Logo /></div>
            <p className="text-sm leading-relaxed text-slate-600">
              International mentorship for students and early-career professionals.
             Aligned to the UN SDGs and built for measurable outcomes.
            </p>
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">Programs</div>
            <ul className="mt-2 space-y-1 text-sm text-slate-600">
              <li><button onClick={() => setRoute("programs")} className="hover:underline">Future Skills Accelerator</button></li>
              <li><button onClick={() => setRoute("programs")} className="hover:underline">SDG Impact Labs</button></li>
              <li><button onClick={() => setRoute("programs")} className="hover:underline">Scholarship Pathway</button></li>
              <li><button onClick={() => setRoute("sdgs")} className="hover:underline">17 SDGs</button></li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">Services</div>
            <ul className="mt-2 space-y-1 text-sm text-slate-600">
              <li><button onClick={() => setRoute("consultancy")} className="hover:underline">Educational Consultancy</button></li>
              <li><span>Program Design</span></li>
              <li><span>Mentor Training</span></li>
              <li><span>Impact Analytics</span></li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">Get involved</div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button onClick={() => setRoute("auth")}>Join as Participant</Button>
              <Button variant="ghost" onClick={() => setRoute("auth")}>Become a Mentor</Button>
            </div>
            <div className="mt-4 text-xs text-slate-500">© {new Date().getFullYear()} EGA Mentorship International. All rights reserved.</div>
          </div>
        </div>
      </footer>

      {/* Toast */}
      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        <div className={`pointer-events-auto transform rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-xl transition ${toast ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}>
          <div className="flex items-center gap-2 text-sm text-slate-800">
            <span className="grid h-5 w-5 place-items-center rounded-full" style={{ background: egaPalette.teal }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"><path d="M20 6L9 17l-5-5"/></svg>
            </span>
            {toast}
          </div>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[rgba(11,31,58,0.85)] backdrop-blur-xl md:hidden">
        <div className="mx-auto grid max-w-[600px] grid-cols-5">
          {[
            { k: "home", label: "Home", icon: "M3 12l9-9 9 9-2 0v7a2 2 0 0 1-2 2h-3v-6H10v6H7a2 2 0 0 1-2-2v-7z" },
            { k: "programs", label: "Programs", icon: "M4 6h16M4 12h10M4 18h7" },
            { k: "sdgs", label: "SDGs", icon: "M12 2l3 7h7l-5.5 4 2 7-6.5-4.5-6.5 4.5 2-7L2 9h7z" },
            { k: "consultancy", label: "Consult", icon: "M21 15a4 4 0 0 1-4 4H7l-4 4V5a2 2 0 0 1 2-2h10a4 4 0 0 1 4 4z" },
            { k: "dashboard", label: "You", icon: "M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5zm-7 9v-1a7 7 0 0 1 14 0v1" },
          ].map(i => (
            <button key={i.k} onClick={() => setRoute(i.k as any)} className={`flex flex-col items-center gap-1 py-2.5 text-[11px] ${route === i.k ? "text-white" : "text-white/70"}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={i.icon} /></svg>
              {i.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}