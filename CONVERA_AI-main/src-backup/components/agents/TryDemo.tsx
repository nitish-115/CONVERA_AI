import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, ExternalLink, Network, Globe, GraduationCap, Microscope, ShieldCheck, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AgentWake } from '@/components/agents/AgentWake';
import { cn } from '@/lib/utils';

const STEPS = [
  { icon: Network, color: '#c79a52', name: 'Planner', text: 'Splitting the question into 4 sub-tasks' },
  { icon: Globe, color: '#d9702a', name: 'Web Search', text: 'Reading 14 web sources' },
  { icon: GraduationCap, color: '#CD1C18', name: 'Academic', text: 'Pulling 6 peer-reviewed papers' },
  { icon: Microscope, color: '#a0522d', name: 'Analyst', text: 'Extracting 23 claims, 3 of them conflict' },
  { icon: ShieldCheck, color: '#3f9d6a', name: 'Verifier', text: 'Checking each claim against 2+ sources' },
  { icon: FileText, color: '#8a1c4a', name: 'Writer', text: 'Writing the answer with citations' },
];

const ANSWER =
  'Not yet for mass-market cars. Lab cells reach about 400 Wh/kg [1], but cycle life drops after roughly 800 charges [2]. Two makers plan limited pilot production by 2028 [3]. The claim "ready by 2026" appeared in only one source, so it is marked unverified.';

const EXAMPLES = ['Is intermittent fasting backed by evidence?', 'How does RAG reduce hallucinations?'];

type Phase = 'idle' | 'wake' | 'run' | 'done' | 'error';
type Source = { n: number; title: string; url: string; kind: string };

const API = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '');

/** Tiny markdown renderer: ## headings, - bullets, **bold**, and [n] citations linked to sources. */
function Report({ text, sources }: { text: string; sources: Source[] }) {
  const inline = (t: string, key: string) =>
    t.split(/(\*\*[^*]+\*\*|\[\d+\])/g).map((part, i) => {
      if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={key + i}>{part.slice(2, -2)}</strong>;
      const m = part.match(/^\[(\d+)\]$/);
      if (m) {
        const src = sources.find((s) => s.n === Number(m[1]));
        return src ? (
          <a key={key + i} href={src.url} target="_blank" rel="noreferrer" title={src.title} className="align-super font-mono text-[10px] text-primary hover:underline">
            [{m[1]}]
          </a>
        ) : (
          <span key={key + i}>{part}</span>
        );
      }
      return <span key={key + i}>{part}</span>;
    });
  const lines = text.split('\n');
  return (
    <div className="space-y-2 text-sm leading-relaxed text-base-content">
      {lines.map((ln, i) => {
        if (/^#{1,3}\s/.test(ln)) return <h4 key={i} className="pt-2 font-display text-base font-semibold">{ln.replace(/^#{1,3}\s/, '')}</h4>;
        if (/^\s*[-*]\s/.test(ln)) return <p key={i} className="pl-4 -indent-3">• {inline(ln.replace(/^\s*[-*]\s/, ''), 'l' + i)}</p>;
        if (!ln.trim()) return null;
        return <p key={i}>{inline(ln, 'p' + i)}</p>;
      })}
    </div>
  );
}

/**
 * Try-it demo on the landing page. A scripted run: agents wake up, work through six steps,
 * then a cited answer types out. No real search happens, so it works without an account.
 */
export function TryDemo() {
  const [q, setQ] = useState('Are solid-state batteries ready for electric cars?');
  const [phase, setPhase] = useState<Phase>('idle');
  const [step, setStep] = useState(-1);
  const [typed, setTyped] = useState(0);
  const run = useRef(0);
  const [live, setLive] = useState(false);
  const [stepText, setStepText] = useState<string[]>(STEPS.map((x) => x.text));
  const [stepDone, setStepDone] = useState<boolean[]>(STEPS.map(() => false));
  const [stepActive, setStepActive] = useState<boolean[]>(STEPS.map(() => false));
  const [report, setReport] = useState('');
  const [sources, setSources] = useState<Source[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!API) return;
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 4000);
    fetch(`${API}/try/status`, { signal: ctl.signal })
      .then((r) => r.json())
      .then((j) => setLive(Boolean(j.live)))
      .catch(() => setLive(false))
      .finally(() => clearTimeout(t));
    return () => ctl.abort();
  }, []);

  const resetRun = () => {
    setTyped(0);
    setStep(-1);
    setReport('');
    setSources([]);
    setError('');
    setStepText(STEPS.map((x) => x.text));
    setStepDone(STEPS.map(() => false));
    setStepActive(STEPS.map(() => false));
  };

  const startLive = async (question: string) => {
    const my = ++run.current;
    const alive = () => my === run.current;
    resetRun();
    setQ(question);
    setPhase('wake');
    try {
      const res = await fetch(`${API}/try/research`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });
      if (!res.ok || !res.body) {
        let msg = 'The live demo is not available right now.';
        try { msg = (await res.json()).detail ?? msg; } catch { /* keep default */ }
        throw new Error(msg);
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      let first = true;
      let acc = '';
      while (alive()) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split('\n\n');
        buf = parts.pop() ?? '';
        for (const part of parts) {
          if (!part.startsWith('data: ')) continue;
          const ev = JSON.parse(part.slice(6));
          if (first) { first = false; setPhase('run'); }
          if (ev.type === 'step') {
            const i = ev.i as number;
            setStepActive((a) => a.map((v, k) => (k === i ? ev.state === 'start' : v)));
            if (ev.state === 'done') {
              setStepDone((a) => a.map((v, k) => (k === i ? true : v)));
              if (ev.text) setStepText((a) => a.map((v, k) => (k === i ? ev.text : v)));
              setStep(i + 1);
            }
          } else if (ev.type === 'sources') setSources(ev.sources);
          else if (ev.type === 'token') { acc += ev.text; setReport(acc); setPhase('done'); }
          else if (ev.type === 'error') throw new Error(ev.message);
        }
      }
      if (alive()) setPhase('done');
    } catch (e) {
      if (!alive()) return;
      setError(e instanceof Error ? e.message : 'Something went wrong.');
      setPhase('error');
    }
  };

  const start = async (question = q, forceSample = false) => {
    if (!question.trim()) return;
    if (live && !forceSample) return startLive(question);
    resetRun();
    setQ(question);
    const my = ++run.current;
    const alive = () => my === run.current;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    setPhase('wake');
    await wait(2900);
    if (!alive()) return;
    setPhase('run');
    for (let i = 0; i < STEPS.length; i++) {
      setStep(i);
      await wait(1000);
      if (!alive()) return;
    }
    setStep(STEPS.length);
    setPhase('done');
    for (let i = 0; i <= ANSWER.length; i += 3) {
      setTyped(i);
      await wait(14);
      if (!alive()) return;
    }
    setTyped(ANSWER.length);
  };

  useEffect(() => () => void run.current++, []);

  return (
    <div className="mx-auto max-w-5xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          start();
        }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Research question"
          className="input-field min-w-0 flex-1 !rounded-full px-5"
        />
        <button type="submit" className="btn-primary">
          Start researching <ArrowRight size={16} />
        </button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {EXAMPLES.map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => start(e)}
            className="rounded-full border border-dashed border-base-300 px-3 py-1 text-xs text-muted-500 transition-colors hover:border-primary hover:text-primary"
          >
            {e}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1.1fr]">
        <div className="grid content-start gap-2">
          {STEPS.map((s, i) => {
            const on = live ? stepActive[i] && !stepDone[i] : phase === 'run' && step === i;
            const done = live ? stepDone[i] : step > i;
            return (
              <div
                key={s.name}
                className="agent-node flex items-start gap-3 !rounded-2xl p-3.5"
                style={{
                  borderColor: on ? s.color : `${s.color}88`,
                  boxShadow: on ? `0 0 0 3px ${s.color}55, 0 10px 26px ${s.color}66` : `0 3px 12px ${s.color}26`,
                  opacity: on || done ? 1 : 0.92,
                }}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#ffffff] shadow-md" style={{ background: s.color }}>
                  <s.icon size={20} strokeWidth={2.4} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between text-[15px] font-bold text-base-content">
                    {s.name}
                    {done && <Check size={16} strokeWidth={3} className="text-success" />}
                  </span>
                  <span className="block text-xs font-semibold text-base-content/70">{stepText[i]}</span>
                  {on && (
                    <span className="mt-2 block h-1 overflow-hidden rounded-full bg-base-300">
                      <motion.span
                        key={step}
                        className="block h-full rounded-full"
                        style={{ background: s.color }}
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 1, ease: 'linear' }}
                      />
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>

        <div className="glass-card flex min-h-[320px] flex-col justify-center p-6">
          {phase === 'idle' && (
            <p className="text-center text-sm text-muted-500">
              Ask anything and watch the six agents work. The answer appears here.
            </p>
          )}
          {phase === 'wake' && <AgentWake size={230} />}
          {phase === 'run' && (
            <p className="text-center text-sm text-muted-500">Agents are working…</p>
          )}
          {phase === 'error' && (
            <div className="text-center">
              <p className="text-sm text-base-content">{error}</p>
              <button type="button" onClick={() => start(q, true)} className="btn-ghost mt-4">
                Show the sample run instead
              </button>
            </div>
          )}
          {phase === 'done' && live && (
            <div className="max-h-[560px] overflow-y-auto pr-1">
              <Report text={report} sources={sources} />
              {sources.length > 0 && (
                <div className="mt-4 border-t border-base-300 pt-3">
                  <p className="mb-2 font-mono text-[11px] uppercase text-muted-500">Sources</p>
                  <ul className="space-y-1">
                    {sources.map((s) => (
                      <li key={s.n} className="text-xs text-muted-500">
                        <span className="font-mono text-primary">[{s.n}]</span>{' '}
                        <a href={s.url} target="_blank" rel="noreferrer" className="hover:text-primary hover:underline">
                          {s.title} <ExternalLink size={10} className="inline" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <Link to="/signup" className="btn-primary mt-5 inline-flex">
                Run your own question <ArrowRight size={16} />
              </Link>
            </div>
          )}
          {phase === 'done' && !live && (
            <div>
              <span className="rounded-full border border-success/40 px-2.5 py-0.5 text-xs font-semibold text-success">
                confidence 0.86
              </span>
              <p className="mt-3 text-base leading-relaxed text-base-content">{ANSWER.slice(0, typed)}</p>
              {typed >= ANSWER.length && (
                <>
                  <p className="mt-4 font-mono text-xs text-muted-500">
                    [1] Nature Energy review · [2] Joule 2024 cycle-life study · [3] Industry report
                  </p>
                  <Link to="/signup" className="btn-primary mt-5 inline-flex">
                    Run your own question <ArrowRight size={16} />
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-muted-500">{live
          ? 'Live: real sources, written by an AI model. Answers can contain mistakes, so check the sources.'
          : 'Sample run for illustration. Sign in to research real questions.'}</p>
    </div>
  );
}
