import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles, ShieldCheck, RefreshCw, Search, Zap, ArrowRight, FileText, Menu, X,
  Globe, BookOpen, Newspaper, FileSearch, Database, Quote, Play, Layers, Bot, Mail, Phone,
} from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { AGENTS } from '@/data/agents';
import { LiveAgentFeed } from '@/components/agents/LiveAgentFeed';
import { TryDemo } from '@/components/agents/TryDemo';
import { AgentHub } from '@/components/agents/AgentHub';
import { AgentPipeline } from '@/components/agents/AgentPipeline';

/** Contact details are shown (and made clickable) only when real values are filled in. */
const CONTACT: { email: string; phone: string } = { email: '', phone: '' };

const NAV = [
  { id: 'try', label: 'Try it', icon: Play },
  { id: 'features', label: 'Platform', icon: Layers },
  { id: 'agents', label: 'Agents', icon: Bot },
  { id: 'adaptive', label: 'Adaptive', icon: RefreshCw },
  { id: 'verification', label: 'Verify', icon: ShieldCheck },
];

function go(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function Dots({ items }: { items: string[] }) {
  return (
    <>
      {items.map((t, i) => (
        <span key={t}>
          {i > 0 && <i className="sep" aria-hidden />}
          {t}
        </span>
      ))}
    </>
  );
}

function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Heading({ n, eyebrow, title, subtitle, align = 'center' }: { n: string; eyebrow: string; title: ReactNode; subtitle: string; align?: 'center' | 'left' }) {
  return (
    <Reveal className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <p className="eyebrow"><span className="num">{n}</span> / <Sparkles size={12} className="sparkle" /> {eyebrow}</p>
      <h2 className="serif mt-3 text-4xl text-base-content sm:text-5xl">{title}</h2>
      <p className="mt-4 text-lg leading-relaxed text-muted-500">{subtitle}</p>
    </Reveal>
  );
}

export function LandingPage() {
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-40% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menu]);

  const jump = (id: string) => { setMenu(false); setTimeout(() => go(id), 50); };

  return (
    <div className="min-h-screen overflow-x-clip pb-28">
      {/* Header */}
      <header className="fixed left-0 right-0 top-0 z-[90] border-b border-base-300 bg-base-100/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 lg:px-8">
          <Logo size="md" to="/" />
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link to="/login" className="btn-ghost hidden sm:inline-flex">Login</Link>
            <Link to="/signup" className="btn-primary hidden sm:inline-flex">Sign Up</Link>
            <button
              type="button"
              className="rounded-lg p-2.5 text-base-content hover:bg-base-200 sm:hidden"
              aria-label={menu ? 'Close menu' : 'Open menu'}
              aria-expanded={menu}
              onClick={() => setMenu((v) => !v)}
            >
              {menu ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {menu && (
        <motion.div className="sheet sm:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {NAV.map((n) => (
            <button key={n.id} type="button" className="sheet-link" onClick={() => jump(n.id)}>
              {n.label} <ArrowRight size={20} />
            </button>
          ))}
          <Link to="/login" onClick={() => setMenu(false)}>Login <ArrowRight size={20} /></Link>
          <Link to="/signup" onClick={() => setMenu(false)}>Sign up <ArrowRight size={20} /></Link>
        </motion.div>
      )}

      {/* Hero */}
      <section className="relative flex min-h-screen items-center justify-center pb-16 pt-24">
        <div className="studio-light" />
        <div className="hero-glow" />
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="hero-orb hero-orb-a" />
        <div className="hero-orb hero-orb-b" />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 lg:grid-cols-2 lg:px-8">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }} className="z-10 text-center lg:text-left">
            <div className="mb-6 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              <span className="pill"><span className="live-dot" /> 6 agents online</span>
              <span className="pill"><Sparkles size={13} className="sparkle" /> <Dots items={['Plan', 'Search', 'Verify']} /></span>
            </div>
            <h1 className="serif text-6xl text-base-content sm:text-7xl lg:text-7xl">
              Many agents.
              <br />
              One <em>intelligence</em>.
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted-500 lg:mx-0">
              Real sources, real citations. CONVERA hands your question from agent to agent
              in one seamless run, then writes the report and shows you where every claim came from.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
              <Link to="/signup" className="btn-primary w-full sm:w-auto">Start researching</Link>
              <button type="button" onClick={() => go('try')} className="btn-ghost w-full sm:w-auto">Try it now</button>
            </div>
            <p className="mt-8 text-sm text-muted-500">
              <Dots items={['Six specialised agents', 'Adaptive re-planning', 'Evidence verification']} />
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2 }} className="relative flex justify-center">
            <AgentHub />
          </motion.div>
        </div>
      </section>

      {/* 01 Try */}
      <section id="try" className="relative scroll-mt-20 py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <Heading n="01" eyebrow="Try it now" title={<>Ask a question. <em>Watch</em> six agents work.</>} subtitle="No account needed. The agents plan, search, check and write a report on your question." />
          <Reveal className="mt-10"><TryDemo /></Reveal>
        </div>
      </section>

      {/* Sources marquee */}
      <section className="relative border-y border-base-300 bg-base-100/50 py-5 backdrop-blur">
        <div className="marquee">
          <div className="marquee-track">
            {[...SOURCES, ...SOURCES].map((x, i) => (
              <span key={i} className="flex items-center gap-2 whitespace-nowrap text-sm text-muted-500">
                <x.icon size={16} className="text-primary" /> {x.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Two words */}
      <section className="relative px-4 py-24 text-center">
        <Reveal>
          <p className="eyebrow"><Sparkles size={12} className="sparkle" /> How it feels</p>
        </Reveal>
        <div className="twoword serif mx-auto mt-5 max-w-4xl text-5xl text-base-content sm:text-7xl">
          {['Ask.', 'Watch.', 'Verify.', 'Decide.'].map((w, i) => (
            <motion.span
              key={w}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.22, duration: 0.6 }}
              className="mr-4"
            >
              {i === 2 ? <em>{w}</em> : w}
            </motion.span>
          ))}
        </div>
        <Reveal delay={0.3}>
          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-3 gap-3">
            {STATS.map((st, i) => (
              <div key={st.label} className={`glass-card lb lb-${[1, 2, 4][i]} p-4 text-left`}>
                <p className="eyebrow !text-[0.6rem]">{st.eyebrow}</p>
                <p className="serif mt-1 text-4xl text-base-content">{st.value}</p>
                <p className="mt-1 text-xs text-muted-500">{st.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* 02 Pipeline */}
      <section className="relative py-16">
        <div className="mx-auto max-w-6xl px-4 lg:px-8">
          <Heading n="02" eyebrow="Watch them work" title={<>Agents that <em>hand work</em> to each other</>} subtitle="Each agent finishes its part, passes what it found to the next, and asks the planner to start again when the evidence is thin." />
          <Reveal className="mt-10"><AgentPipeline /></Reveal>
          <div className="mt-6 flex justify-center"><LiveAgentFeed /></div>
        </div>
      </section>

      {/* 03 Features */}
      <section id="features" className="relative scroll-mt-20 py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <Heading n="03" eyebrow="Platform" title={<>One <em>seamless</em> research system</>} subtitle="From question to verified report, one coordinated run." />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 0.08}>
                <div className={`glass-card lb lb-${(i % 6) + 1} h-full p-6`}>
                  <p className="eyebrow mb-3"><span className="num">0{i + 1}</span> <i className="sep" /> {f.tag}</p>
                  <div className="mb-4 flex w-fit rounded-xl bg-primary/10 p-3 text-primary"><f.icon size={22} /></div>
                  <h3 className="text-lg font-bold text-base-content">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-500">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 04 Agents */}
      <section id="agents" className="relative scroll-mt-20 py-24">
        <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
          <Heading n="04" eyebrow="The network" title={<>Six agents, <em>one</em> coordinated mind</>} subtitle="Each agent has one job. They share evidence, claims and verification results through the CONVERA core." />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {AGENTS.map((agent, i) => (
              <Reveal key={agent.id} delay={(i % 3) * 0.07}>
                <div className={`glass-card lb lb-${(i % 6) + 1} h-full p-5`}>
                  <p className="eyebrow"><span className="num">0{i + 1}</span> <i className="sep" /> Agent</p>
                  <h3 className="serif mt-2 text-3xl text-base-content">{agent.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-500">{agent.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 05 Adaptive */}
      <section id="adaptive" className="relative scroll-mt-20 py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 lg:grid-cols-2 lg:px-8">
          <div>
            <Heading n="05" eyebrow="Adaptive reasoning" align="left" title={<>Research that <em>iterates</em> until the evidence is enough</>} subtitle="When the Verification agent finds a gap, CONVERA re-plans and runs another pass on its own." />
            <ol className="mt-8 space-y-3">
              {STEPS.map((step, i) => (
                <Reveal key={step} delay={i * 0.06}>
                  <li className="flex items-center gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/5 font-mono text-xs text-primary">{i + 1}</span>
                    <span className="min-w-0 text-sm text-base-content">{step}</span>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
          <Reveal className="flex justify-center">
            <div className="glass-card lb lb-3 relative flex min-h-72 w-full max-w-md flex-col items-center justify-center gap-5 p-8">
              <p className="eyebrow"><span className="live-dot" /> Iteration 2 · running</p>
              <RefreshCw size={44} className="animate-spin-slow text-primary" />
              <p className="serif text-center text-3xl text-base-content">Knowledge gap <em>found</em></p>
              <p className="text-center text-sm text-muted-500">A claim has too few sources. The planner starts another pass to fill it.</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 06 Verification: three icon cards */}
      <section id="verification" className="relative scroll-mt-20 py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <Heading n="06" eyebrow="Evidence verification" title={<>Every claim is <em>cross-checked</em></>} subtitle="Nothing reaches the final report without passing the Verification agent. Conflicts are shown, and citations are never invented." />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {CHECKS.map((c, i) => (
              <Reveal key={c.title} delay={i * 0.1}>
                <div className={`glass-card lb lb-${[4, 2, 1][i]} h-full p-6`}>
                  <p className="eyebrow mb-4">{c.tag}</p>
                  <c.icon size={28} className="mb-4 block text-primary" />
                  <h3 className="text-lg font-bold text-base-content">{c.title}</h3>
                  <p className="mt-2 text-sm text-muted-500">{c.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20">
        <div className="mx-auto max-w-4xl px-4 text-center lg:px-8">
          <Reveal>
            <div className="glass-card lb lb-1 relative overflow-hidden p-8 sm:p-12">
              <div className="absolute inset-0 bg-convera-radial opacity-60" />
              <div className="relative">
                <p className="eyebrow"><span className="live-dot" /> Ready when you are</p>
                <h2 className="serif mt-3 text-4xl text-base-content sm:text-6xl">Begin your <em>investigation</em></h2>
                <p className="mx-auto mt-4 max-w-xl text-muted-500">Put six agents to work on the question you have been putting off.</p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link to="/signup" className="btn-primary w-full sm:w-auto">Create free account</Link>
                  <Link to="/login" className="btn-ghost w-full sm:w-auto">I already have an account</Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-base-300 py-12">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div className="sm:col-span-2">
            <Logo size="sm" to="/" />
            <p className="serif mt-4 max-w-xs text-2xl text-base-content">Many agents. One <em>intelligence</em>.</p>
          </div>
          <div>
            <p className="eyebrow mb-3">Product</p>
            <ul className="space-y-2 text-sm text-muted-500">
              {NAV.map((n) => (
                <li key={n.id}><button type="button" onClick={() => go(n.id)} className="hover:text-base-content">{n.label}</button></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-3">Account</p>
            <ul className="space-y-2 text-sm text-muted-500">
              <li><Link to="/login" className="hover:text-base-content">Login</Link></li>
              <li><Link to="/signup" className="hover:text-base-content">Sign up</Link></li>
              <li><Link to="/forgot-password" className="hover:text-base-content">Reset password</Link></li>
              <li><Link to="/privacy" className="hover:text-base-content">Privacy</Link></li>
              <li><Link to="/terms" className="hover:text-base-content">Terms</Link></li>
              {CONTACT.email && (
                <li><a href={`mailto:${CONTACT.email}`} className="inline-flex items-center gap-1.5 break-all hover:text-base-content"><Mail size={14} /> {CONTACT.email}</a></li>
              )}
              {CONTACT.phone && (
                <li><a href={`tel:${CONTACT.phone.replace(/[^+\d]/g, '')}`} className="inline-flex items-center gap-1.5 hover:text-base-content"><Phone size={14} /> {CONTACT.phone}</a></li>
              )}
            </ul>
          </div>
        </div>
        <p className="mx-auto mt-10 max-w-7xl px-4 text-xs text-muted-500 lg:px-8">
          © {new Date().getFullYear()} CONVERA AI <i className="sep" /> All rights reserved
        </p>
      </footer>

      {/* Liquid glass dock */}
      <div className="cdock-wrap">
        <nav className="cdock" aria-label="Page sections">
          {NAV.map((n) => (
            <button key={n.id} type="button" className={`cdock-item ${active === n.id ? 'active' : ''}`} onClick={() => go(n.id)} aria-label={n.label}>
              <n.icon size={16} /> <span className="lbl">{n.label}</span>
            </button>
          ))}
          <i className="cdock-sep" />
          <Link to="/signup" className="cdock-item !opacity-100" aria-label="Sign up">
            <Zap size={16} /> <span className="lbl">Start</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}

const FEATURES = [
  { icon: Sparkles, tag: 'Coordination', title: 'Multi-agent coordination', desc: 'Six agents collaborate through a central core, each handling one phase of the research.' },
  { icon: RefreshCw, tag: 'Iteration', title: 'Adaptive iterations', desc: 'When the evidence is thin, CONVERA re-plans and runs another pass.' },
  { icon: ShieldCheck, tag: 'Trust', title: 'Evidence verification', desc: 'Claims are cross-checked against several sources. Conflicts are surfaced, not hidden.' },
  { icon: Search, tag: 'Sources', title: 'Multi-source research', desc: 'Web, academic papers, news, reports and your own documents, indexed with metadata.' },
  { icon: Zap, tag: 'Live', title: 'Real-time transparency', desc: 'Watch sources arrive, claims get extracted and checks run as it happens.' },
  { icon: FileText, tag: 'Output', title: 'Structured reports', desc: 'Summary, key findings, evidence map, limitations and open gaps in one report.' },
];

const CHECKS = [
  { icon: ShieldCheck, tag: 'Check', title: 'Multi-source verification', desc: 'A claim is marked verified only after independent sources agree.' },
  { icon: Search, tag: 'Conflict', title: 'Conflicts surfaced', desc: 'When sources disagree, CONVERA flags it instead of picking a side quietly.' },
  { icon: Zap, tag: 'Score', title: 'Confidence scoring', desc: 'Each finding carries a score based on evidence quality and coverage.' },
];

const SOURCES = [
  { icon: Globe, label: 'Open web' },
  { icon: BookOpen, label: 'Academic papers' },
  { icon: Newspaper, label: 'News' },
  { icon: FileSearch, label: 'Reports' },
  { icon: Database, label: 'Datasets' },
  { icon: Quote, label: 'Citations' },
  { icon: FileText, label: 'Your documents' },
];

/** Product facts only. These are what the system actually has. */
const STATS = [
  { eyebrow: 'Agents', value: '6', label: 'each with one job' },
  { eyebrow: 'Sources', value: '7', label: 'source types searched' },
  { eyebrow: 'Output', value: '1', label: 'cited report per question' },
];

const STEPS = [
  'Research agents gather sources',
  'Analysis agent extracts claims',
  'Verification agent checks the evidence',
  'Knowledge gaps are detected',
  'Planning agent re-plans with targeted goals',
  'Another pass fills the gaps',
];
