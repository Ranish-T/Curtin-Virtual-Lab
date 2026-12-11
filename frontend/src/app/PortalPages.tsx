import React, { useEffect, useState } from 'react';
import curtinSingaporeLogo from '../../Pics/curtin-singapore-logo.svg';
import { NavLink, Navigate, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, ChevronDown, Clock3, FlaskConical, Grid2X2, Home, LifeBuoy, List, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Plus, RotateCcw, Search, Settings, UserCog, X } from 'lucide-react';
import { useLabLaunch } from './LabLaunchContext';
import { ExperimentIntroView } from '../experiment/intro/ExperimentIntroView';
import { SimulationWorkspace } from '../simulator/SimulationWorkspace';
import { StaffDashboard } from '../staff/StaffDashboard';
import { StaffExperimentForm } from '../staff/StaffExperimentForm';
import { apiClient } from '../services/api';
import type { ExperimentMetadata } from '../types';

const linkClass = ({ isActive }: { isActive: boolean }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-amber-400 text-slate-950 shadow' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`;

const formatDate = (value?: string) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

function ProfileMenu({ currentUser, logout, collapsed }: { currentUser: any; logout: () => Promise<void>; collapsed: boolean }) {
  const [open, setOpen] = useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    return () => document.removeEventListener('mousedown', closeOnOutsideClick);
  }, []);

  const initials = currentUser?.displayName
    ?.split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0])
    .join('')
    .toUpperCase() || 'ST';

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={`flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-2 text-left transition hover:border-amber-400/30 hover:bg-white/[0.07] ${collapsed ? 'justify-center' : ''}`}
        aria-expanded={open}
        title={collapsed ? currentUser?.displayName : undefined}
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sky-500/20 text-sm font-bold text-sky-200">{initials}</span>
        {!collapsed && (
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">{currentUser?.displayName}</span>
            <span className="mt-0.5 block truncate text-xs text-slate-400">{currentUser?.username} · Student</span>
          </span>
        )}
        {!collapsed && <ChevronDown size={15} className={`shrink-0 text-slate-500 transition ${open ? 'rotate-180' : ''}`} />}
      </button>
      {open && (
        <div className="absolute bottom-[calc(100%+8px)] left-0 z-50 w-56 overflow-hidden rounded-xl border border-white/10 bg-slate-900 p-1.5 shadow-2xl">
          <div className="border-b border-white/10 px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-white">{currentUser?.displayName}</p>
            <p className="mt-0.5 truncate text-xs text-slate-400">Student ID: {currentUser?.username}</p>
          </div>
          <button type="button" className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white"><UserCog size={16}/>My Profile</button>
          <button type="button" className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white"><Settings size={16}/>Account Settings</button>
          <button type="button" onClick={() => void logout()} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-rose-300 hover:bg-rose-950/40"><LogOut size={16}/>Sign Out</button>
        </div>
      )}
    </div>
  );
}

export function RequireUser({ role }: { role: 'student' | 'staff' }) {
  const { currentUser, isLoadingAuth } = useLabLaunch();
  const location = useLocation();
  if (isLoadingAuth) return <div className="grid min-h-screen place-items-center bg-slate-950 text-slate-300">Checking your session…</div>;
  if (!currentUser || currentUser.role !== role) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

export function LoginPage() {
  const { currentUser, login, isLoadingAuth } = useLabLaunch();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!isLoadingAuth && currentUser) navigate(currentUser.role === 'staff' ? '/staff/dashboard' : '/student/home', { replace: true }); }, [currentUser, isLoadingAuth, navigate]);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setError(''); setBusy(true);
    try { const user = await login(username, password); const requested = (location.state as { from?: string } | null)?.from; const allowed = user.role === 'staff' ? requested?.startsWith('/staff') : requested?.startsWith('/student') || requested?.startsWith('/experiments/'); navigate(allowed ? requested! : user.role === 'staff' ? '/staff/dashboard' : '/student/home', { replace: true }); }
    catch (e) { setError(e instanceof Error ? e.message : 'Sign in failed.'); }
    finally { setBusy(false); }
  };
  return <main className="relative grid min-h-screen place-items-center overflow-hidden bg-slate-950 px-4 py-10 text-white"><div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(124,16,52,.45),transparent_48%),radial-gradient(ellipse_at_bottom_right,rgba(213,160,33,.15),transparent_45%)]"/><section className="relative w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/90 p-8 shadow-2xl backdrop-blur"><div className="mb-8"><img src={curtinSingaporeLogo} alt="Curtin Singapore" className="mb-6 h-12 w-auto max-w-[220px] object-contain"/><p className="text-xs font-bold uppercase tracking-[.22em] text-amber-300">Curtin Virtual Lab</p><h1 className="mt-2 text-3xl font-bold">Welcome back</h1><p className="mt-2 text-sm text-slate-400">Sign in to continue to your learning workspace.</p></div><form onSubmit={submit} className="space-y-4"><label className="block text-sm text-slate-300">Username<input value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username" required className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-amber-400" placeholder="Enter your username"/></label><label className="block text-sm text-slate-300">Password<input value={password} onChange={e=>setPassword(e.target.value)} type="password" autoComplete="current-password" required className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-amber-400" placeholder="Enter your password"/></label>{error&&<p role="alert" className="rounded-lg border border-rose-800 bg-rose-950/60 p-3 text-sm text-rose-300">{error}</p>}<button disabled={busy} className="w-full rounded-xl bg-amber-400 px-4 py-3 font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-60">{busy?'Signing in…':'Sign in'}</button></form><p className="mt-6 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs leading-5 text-slate-400">Local demo accounts: <span className="text-slate-200">lecturer</span> and <span className="text-slate-200">student</span>. Curtin SSO can be added later.</p></section></main>;
}

export function StudentLayout() {
  const { currentUser, logout } = useLabLaunch();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = [[Home,'Home','/student/home'],[BookOpen,'Experiments','/student/experiments'],[FlaskConical,'My Simulations','/student/simulations'],[LifeBuoy,'Help','/student/help']] as const;
  return <div className="flex min-h-screen bg-slate-950 text-slate-100"><aside className={`${collapsed?'w-[76px]':'w-64'} hidden shrink-0 flex-col border-r border-white/10 bg-slate-900 p-4 transition-all md:flex`}><div className="mb-8 flex items-start justify-between"><div className={`${collapsed ? 'grid h-10 w-10 place-items-center' : 'flex w-full flex-col gap-2'} overflow-hidden`}><img src={curtinSingaporeLogo} alt="Curtin Singapore" className={`${collapsed ? 'h-8 w-8' : 'h-14 w-[220px]'} shrink-0 object-contain`}/> {!collapsed&&<div className="min-w-0"><div className="text-lg font-bold leading-tight text-white">Curtin Virtual Lab</div><div className="mt-1 text-[11px] leading-tight text-slate-400">Industrial Automation &amp; Robotics</div></div>}</div><button onClick={()=>setCollapsed(!collapsed)} className="text-slate-400 hover:text-white" aria-label="Toggle sidebar">{collapsed?<PanelLeftOpen size={17}/>:<PanelLeftClose size={17}/>}</button></div><nav className="space-y-1">{links.map(([Icon,label,to])=><NavLink key={to} to={to} className={linkClass} title={collapsed?label:undefined}><Icon size={18}/>{!collapsed&&label}</NavLink>)}</nav><div className="mt-auto border-t border-white/10 pt-4"><ProfileMenu currentUser={currentUser} logout={logout} collapsed={collapsed}/></div></aside><div className="min-w-0 flex-1"><header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/10 bg-slate-950/90 px-5 backdrop-blur"><div className="flex items-center gap-3 md:hidden"><button onClick={()=>setMobileOpen(!mobileOpen)} aria-label="Open navigation" className="rounded-lg p-2 text-slate-300 hover:bg-white/10">{mobileOpen?<X size={18}/>:<Menu size={18}/>}</button><img src={curtinSingaporeLogo} alt="Curtin Singapore" className="h-9 w-auto max-w-[150px] object-contain"/><span className="hidden font-bold sm:inline">Curtin Virtual Lab</span></div><div className="hidden text-sm text-slate-400 md:block">Industrial Automation & Robotics</div><div className="flex items-center gap-3"><span className="hidden text-sm text-slate-300 sm:block">{currentUser?.displayName}</span><button onClick={()=>void logout()} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white md:hidden" aria-label="Sign out"><LogOut size={18}/></button></div></header>{mobileOpen&&<nav className="space-y-1 border-b border-white/10 bg-slate-900 p-3 md:hidden">{links.map(([Icon,label,to])=><NavLink key={to} to={to} onClick={()=>setMobileOpen(false)} className={linkClass}><Icon size={18}/>{label}</NavLink>)}</nav>}<main className="min-h-[calc(100vh-4rem)] overflow-y-auto"><Outlet/></main></div></div>;
}

export function StudentHome() {
  const { experiments, currentUser } = useLabLaunch();
  const [projects, setProjects] = useState<Awaited<ReturnType<typeof apiClient.getStudentProjects>>>([]);

  useEffect(() => {
    void apiClient.getStudentProjects().then(setProjects);
  }, [currentUser]);

  const recentIds = (() => {
    try { return JSON.parse(localStorage.getItem(`curtin-recent-experiments:${currentUser?.id || 'guest'}`) || '[]') as string[]; }
    catch { return []; }
  })();
  const recentExperiments = recentIds.map((id) => experiments.find((experiment) => experiment.id === id)).filter((experiment): experiment is ExperimentMetadata => Boolean(experiment)).slice(0, 4);
  const recentlyUpdated = [...experiments].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-7 lg:p-10">
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(135deg,#7c1034_0%,#4b1028_55%,#172033_100%)] p-6 sm:p-8 lg:p-10">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-amber-300">ICTE5005 · Industrial Automation and Robotics</p>
        <h1 className="mt-3 max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl">Welcome back, {currentUser?.displayName || 'Student'}</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-200">Continue your practical engineering work, review laboratory instructions and return to your simulations.</p>
        <NavLink to="/student/experiments" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-3 font-bold text-slate-950 transition hover:bg-amber-300">Explore experiments<ArrowRight size={17}/></NavLink>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <article className="rounded-xl border border-white/10 bg-slate-900 p-5"><FlaskConical className="text-amber-400" size={20}/><p className="mt-4 text-2xl font-bold text-white">{experiments.length}</p><p className="mt-1 text-sm text-slate-400">Published experiments</p></article>
        <article className="rounded-xl border border-white/10 bg-slate-900 p-5"><Grid2X2 className="text-sky-400" size={20}/><p className="mt-4 text-2xl font-bold text-white">{projects.length}</p><p className="mt-1 text-sm text-slate-400">Saved simulations</p></article>
        <article className="rounded-xl border border-white/10 bg-slate-900 p-5"><Clock3 className="text-emerald-400" size={20}/><p className="mt-4 text-2xl font-bold text-white">{recentExperiments.length}</p><p className="mt-1 text-sm text-slate-400">Recently accessed</p></article>
      </section>

      {recentExperiments.length > 0 && (
        <section>
          <div className="mb-4 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-amber-300">Continue learning</p><h2 className="mt-1 text-2xl font-bold">Recently accessed</h2></div></div>
          <ExperimentCards items={recentExperiments}/>
        </section>
      )}

      <section>
        <div className="mb-4 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-amber-300">Available now</p><h2 className="mt-1 text-2xl font-bold">Published experiments</h2></div><NavLink to="/student/experiments" className="text-sm font-semibold text-amber-300 hover:text-amber-200">View all →</NavLink></div>
        {experiments.length ? <ExperimentCards items={experiments.slice(0, 3)}/> : <div className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">No published experiments are currently available.</div>}
      </section>

      {recentlyUpdated.length > 0 && (
        <section>
          <div className="mb-4"><p className="text-xs font-bold uppercase tracking-widest text-amber-300">Latest changes</p><h2 className="mt-1 text-2xl font-bold">Recently updated</h2></div>
          <div className="grid gap-3 md:grid-cols-3">{recentlyUpdated.map((experiment) => <NavLink key={experiment.id} to={`/experiments/${encodeURIComponent(experiment.id)}`} className="rounded-xl border border-white/10 bg-slate-900 p-4 transition hover:border-amber-400/40"><p className="truncate font-semibold text-white">{experiment.title}</p><p className="mt-2 text-xs text-slate-400">Updated {formatDate(experiment.updatedAt)}</p></NavLink>)}</div>
        </section>
      )}
    </div>
  );
}

function ExperimentCards({items}:{items:ExperimentMetadata[]}) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {items.map((experiment, index) => (
        <NavLink key={experiment.id} to={`/experiments/${encodeURIComponent(experiment.id)}`} className="group flex min-h-[250px] flex-col rounded-xl border border-white/10 bg-slate-900 p-5 transition hover:-translate-y-1 hover:border-amber-400/50 hover:shadow-xl">
          <div className="mb-5 flex items-center justify-between">
            <span className="grid h-11 w-11 place-items-center rounded-lg border border-amber-400/20 bg-amber-400/10 text-amber-300"><FlaskConical size={21}/></span>
            <span className="font-mono text-xs text-slate-500">LAB {String(index + 1).padStart(2, '0')}</span>
          </div>
          <h3 className="line-clamp-2 text-lg font-bold leading-snug text-white transition group-hover:text-amber-300">{experiment.title}</h3>
          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-400">{experiment.overview}</p>
          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4"><span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{experiment.referenceProject.providerId}</span><span className="flex items-center gap-1 text-sm font-bold text-amber-300">Open<ArrowRight size={15}/></span></div>
        </NavLink>
      ))}
    </div>
  );
}

export function StudentExperiments() {
  const { experiments, isLoadingExperiments, experimentsError, refreshExperiments } = useLabLaunch();
  const [query, setQuery] = useState('');
  const [provider, setProvider] = useState('all');
  const [sort, setSort] = useState<'alphabetical' | 'published' | 'updated'>('updated');
  const [view, setView] = useState<'cards' | 'list'>(() => localStorage.getItem('curtin-experiment-view') === 'list' ? 'list' : 'cards');

  useEffect(() => { localStorage.setItem('curtin-experiment-view', view); }, [view]);

  const providers = Array.from(new Set(experiments.map((experiment) => experiment.referenceProject.providerId))).sort();
  const visible = experiments
    .filter((experiment) => provider === 'all' || experiment.referenceProject.providerId === provider)
    .filter((experiment) => `${experiment.title} ${experiment.overview}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => sort === 'alphabetical' ? a.title.localeCompare(b.title) : sort === 'published' ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() : new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  const resetFilters = () => { setQuery(''); setProvider('all'); setSort('updated'); };

  return (
    <div className="mx-auto max-w-7xl p-5 sm:p-7 lg:p-10">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div><p className="text-xs font-bold uppercase tracking-widest text-amber-300">Learning catalogue</p><h1 className="mt-2 text-3xl font-extrabold">Experiments</h1></div>
        <div className="flex w-full gap-1 rounded-lg border border-white/10 bg-slate-900 p-1 lg:w-auto" aria-label="Experiment view"><button type="button" onClick={() => setView('cards')} className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-semibold lg:flex-none ${view === 'cards' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'}`}><Grid2X2 size={16}/>Card View</button><button type="button" onClick={() => setView('list')} className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-semibold lg:flex-none ${view === 'list' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'}`}><List size={16}/>List View</button></div>
      </div>

      <div className="mb-6 grid gap-3 md:grid-cols-[minmax(220px,1fr)_180px_180px]">
        <label className="relative"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search experiments" className="h-11 w-full rounded-lg border border-white/10 bg-slate-900 pl-10 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-amber-400"/></label>
        <select value={provider} onChange={(event) => setProvider(event.target.value)} className="h-11 rounded-lg border border-white/10 bg-slate-900 px-3 text-sm text-slate-200 outline-none focus:border-amber-400"><option value="all">All Providers</option>{providers.map((item) => <option key={item} value={item}>{item}</option>)}</select>
        <select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)} className="h-11 rounded-lg border border-white/10 bg-slate-900 px-3 text-sm text-slate-200 outline-none focus:border-amber-400"><option value="updated">Recently updated</option><option value="published">Recently published</option><option value="alphabetical">Alphabetical</option></select>
      </div>

      {isLoadingExperiments ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{[0,1,2].map((item) => <div key={item} className="h-64 animate-pulse rounded-xl border border-white/10 bg-slate-900/70"/>)} </div>
      ) : experimentsError ? (
        <div className="rounded-xl border border-rose-800/60 bg-rose-950/20 p-8 text-center"><p className="text-sm text-rose-300">{experimentsError}</p><button type="button" onClick={() => void refreshExperiments()} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white"><RotateCcw size={15}/>Retry</button></div>
      ) : visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center"><FlaskConical className="mx-auto text-slate-500" size={28}/><h2 className="mt-3 font-bold text-white">No experiments found</h2><p className="mt-1 text-sm text-slate-400">Try a different search or reset the filters.</p><button type="button" onClick={resetFilters} className="mt-4 rounded-lg border border-white/10 bg-slate-800 px-4 py-2 text-sm font-semibold text-white">Reset filters</button></div>
      ) : view === 'cards' ? (
        <ExperimentCards items={visible}/>
      ) : (
        <div className="overflow-hidden rounded-xl border border-white/10 bg-slate-900">{visible.map((experiment) => <NavLink key={experiment.id} to={`/experiments/${encodeURIComponent(experiment.id)}`} className="group flex flex-col gap-4 border-b border-white/10 p-4 transition last:border-b-0 hover:bg-white/[0.04] sm:flex-row sm:items-center"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-amber-400/20 bg-amber-400/10 text-amber-300"><FlaskConical size={20}/></span><div className="min-w-0 flex-1"><h2 className="truncate font-bold text-white group-hover:text-amber-300">{experiment.title}</h2><p className="mt-1 line-clamp-1 text-sm text-slate-400">{experiment.overview}</p><p className="mt-2 text-xs uppercase tracking-wider text-slate-500">{experiment.referenceProject.providerId} · Updated {formatDate(experiment.updatedAt)}</p></div><span className="inline-flex items-center gap-1 text-sm font-bold text-amber-300">Open<ArrowRight size={15}/></span></NavLink>)}</div>
      )}
    </div>
  );
}

export function StudentSimulations() { const {experiments}=useLabLaunch(); const {currentUser}=useLabLaunch(); const [projects,setProjects]=useState<Awaited<ReturnType<typeof apiClient.getStudentProjects>>>([]); useEffect(()=>{void apiClient.getStudentProjects().then(setProjects);},[currentUser]); return <div className="mx-auto max-w-7xl p-6 lg:p-10"><p className="text-xs font-bold uppercase tracking-widest text-amber-300">Your work</p><h1 className="mb-6 mt-2 text-3xl font-extrabold">My Simulations</h1>{projects.length?<div className="grid gap-4 md:grid-cols-2">{projects.map(p=>{const e=experiments.find(x=>x.id===p.experimentId);return <article key={p.experimentId} className="rounded-2xl border border-white/10 bg-slate-900 p-5"><h2 className="font-bold">{e?.title||p.experimentId}</h2><a className="mt-3 inline-block text-sm text-amber-300" href={p.projectUrl} target="_blank" rel="noreferrer">Open Wokwi project ↗</a></article>})}</div>:<div className="rounded-2xl border border-dashed border-slate-700 p-10 text-center text-slate-400">No saved simulations yet. Open an experiment and save your Wokwi practice project.</div>}</div>; }

export function StudentHelp() { return <div className="mx-auto max-w-3xl p-6 lg:p-10"><p className="text-xs font-bold uppercase tracking-widest text-amber-300">Support</p><h1 className="mt-2 text-3xl font-extrabold">Help</h1><div className="mt-6 space-y-4">{[['How do I start?','Choose an experiment, review its guide, then open the reference or practice simulation.'],['How do I save my work?','Create or remix the Wokwi project, then paste its project URL into the experiment workspace.'],['Where are my projects?','Saved practice links appear in My Simulations.']].map(([q,a])=><article key={q} className="rounded-2xl border border-white/10 bg-slate-900 p-5"><h2 className="font-bold">{q}</h2><p className="mt-2 text-sm text-slate-400">{a}</p></article>)}</div></div>; }

export function ExperimentRoute() {
  const { id = '' } = useParams();
  const { experiments, previewExperiment, setViewMode, setWorkspaceTab, viewMode, currentUser } = useLabLaunch();
  const [experiment, setExperiment] = useState<ExperimentMetadata | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    const existing = experiments.find((item) => item.id === id);
    if (existing) {
      setExperiment(existing);
      previewExperiment(existing);
    } else {
      void apiClient.getExperiment(id).then((item) => {
        if (live) { setExperiment(item); previewExperiment(item); }
      }).catch((reason) => live && setError(reason instanceof Error ? reason.message : 'Experiment not found'));
    }

    if (existing || id) {
      const key = `curtin-recent-experiments:${currentUser?.id || 'guest'}`;
      try {
        const stored = JSON.parse(localStorage.getItem(key) || '[]') as string[];
        localStorage.setItem(key, JSON.stringify([id, ...stored.filter((item) => item !== id)].slice(0, 8)));
      } catch {
        localStorage.setItem(key, JSON.stringify([id]));
      }
    }
    return () => { live = false; };
  }, [id, experiments, previewExperiment, currentUser?.id]);

  if (error) return <div className="p-10"><p className="text-rose-300">{error}</p><NavLink to="/student/experiments" className="mt-4 inline-flex rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white">Back to Experiments</NavLink></div>;
  if (!experiment) return <div className="p-10 text-slate-400">Loading experiment…</div>;

  return (
    <div>
      <div className="border-b border-white/10 px-4 py-3 sm:px-6">
        <nav className="flex flex-wrap items-center gap-2 text-xs text-slate-400" aria-label="Breadcrumb">
          <NavLink to="/student/home" className="hover:text-white">Home</NavLink><span>/</span><NavLink to="/student/experiments" className="hover:text-white">Experiments</NavLink><span>/</span><span className="max-w-[220px] truncate font-semibold text-slate-200 sm:max-w-none">{experiment.title}</span>
        </nav>
        {viewMode !== 'simulator' && (
          <div className="mt-3 flex flex-wrap gap-2">
            <NavLink to="/student/experiments" className="rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-sm text-slate-200 hover:border-amber-400/40">Back to Experiments</NavLink>
            <button onClick={() => setViewMode('intro')} className="rounded-lg bg-slate-800 px-3 py-2 text-sm">Experiment guide</button>
            <button onClick={() => { setWorkspaceTab('reference'); setViewMode('simulator'); }} className="rounded-lg bg-amber-400 px-3 py-2 text-sm font-bold text-slate-950">Open simulation</button>
          </div>
        )}
      </div>
      {viewMode === 'simulator' ? <SimulationWorkspace/> : <ExperimentIntroView/>}
    </div>
  );
}

export function StaffLayout() { const {currentUser,logout}=useLabLaunch(); const [collapsed,setCollapsed]=useState(false); return <div className="min-h-screen bg-[#0b0b12] text-white"><header className="flex h-16 items-center justify-between border-b border-white/10 bg-[#11111a] px-5"><div className="flex items-center gap-3"><img src={curtinSingaporeLogo} alt="Curtin Singapore" className="h-10 w-auto max-w-[180px] object-contain"/><div><p className="font-bold">Curtin Virtual Lab</p><p className="text-[10px] uppercase tracking-widest text-purple-300">Staff workspace</p></div></div><div className="flex items-center gap-3 text-sm text-slate-300">{currentUser?.displayName}<button onClick={()=>void logout()} aria-label="Sign out" className="rounded-lg bg-white/5 p-2 hover:bg-white/10"><LogOut size={17}/></button></div></header><div className="flex min-h-[calc(100vh-4rem)]"><aside className={`${collapsed?'w-16':'w-60'} shrink-0 border-r border-white/10 bg-[#11111a] p-3 transition-all`}><button onClick={()=>setCollapsed(!collapsed)} className="mb-5 rounded-lg p-2 text-slate-400 hover:bg-white/10">{collapsed?<Menu size={18}/>:<X size={18}/>}</button><NavLink to="/staff/dashboard" className={linkClass}><Home size={18}/>{!collapsed&&'Overview'}</NavLink><NavLink to="/staff/experiments" className={linkClass}><BookOpen size={18}/>{!collapsed&&'Experiments'}</NavLink><NavLink to="/staff/experiments/new" className={linkClass}><Plus size={18}/>{!collapsed&&'Create experiment'}</NavLink></aside><main className="min-w-0 flex-1 overflow-y-auto"><Outlet/></main></div></div>; }

export function StaffOverview(){return <div className="p-6 lg:p-10"><p className="text-xs font-bold uppercase tracking-widest text-purple-300">Management</p><h1 className="mt-2 text-3xl font-extrabold">Staff dashboard</h1><div className="mt-6"><StaffDashboard/></div></div>;}
export function StaffExperiments(){return <div className="p-6 lg:p-10"><StaffDashboard/></div>;}
export function StaffSimulationRoute(){const {id=''}=useParams(); const {experiments,previewExperiment,setWorkspaceTab,setViewMode}=useLabLaunch(); const [ready,setReady]=useState(false); useEffect(()=>{let live=true; const found=experiments.find(e=>e.id===id); if(found){previewExperiment(found);setWorkspaceTab('reference');setViewMode('simulator');setReady(true);} else void apiClient.getExperiment(id).then(e=>{if(live){previewExperiment(e);setWorkspaceTab('reference');setViewMode('simulator');setReady(true);}}).catch(()=>setReady(false)); return()=>{live=false;};},[id,experiments,previewExperiment,setViewMode,setWorkspaceTab]); return ready?<SimulationWorkspace/>:<div className="p-10 text-slate-400">Loading simulation…</div>;}

export function StaffFormRoute(){const {id}=useParams(); const {experiments,setEditingExperiment}=useLabLaunch(); const [ready,setReady]=useState(!id); useEffect(()=>{let live=true;if(!id){setEditingExperiment(null);setReady(true);return()=>{live=false;};} const found=experiments.find(e=>e.id===id); if(found){setEditingExperiment(found);setReady(true);} else {setReady(false);void apiClient.getStaffExperiments().then(list=>{if(live){setEditingExperiment(list.find(e=>e.id===id)||null);setReady(true);}}).catch(()=>setReady(true));}return()=>{live=false;};},[id,experiments,setEditingExperiment]);return ready?<StaffExperimentForm/>:<div className="p-10 text-slate-400">Loading experiment…</div>;}
export function StaffPreviewRoute(){const {id=''}=useParams(); const {experiments,previewExperiment,setViewMode}=useLabLaunch(); const [ready,setReady]=useState(false); useEffect(()=>{let live=true; const show=(item:ExperimentMetadata)=>{previewExperiment(item);setViewMode('intro');setReady(true);}; const found=experiments.find(e=>e.id===id); if(found)show(found);else void apiClient.getStaffExperiments().then(list=>{const item=list.find(e=>e.id===id);if(live&&item)show(item);});return()=>{live=false;};},[id,experiments,previewExperiment,setViewMode]);return ready?<div><NavLink className="m-4 inline-flex rounded-lg bg-slate-800 px-3 py-2 text-sm" to="/staff/experiments">← Back to management</NavLink><ExperimentIntroView/></div>:<div className="p-10 text-slate-400">Loading preview…</div>;}
