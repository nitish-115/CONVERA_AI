import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Globe,
  GraduationCap,
  Newspaper,
  FileText,
  Upload,
  Loader2,
  Target,
  Calendar,
  Hash,
  Repeat,
  Quote,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { RESEARCH_MODES } from '@/data/agents';
import { createResearch } from '@/services/researchApi';
import { cn } from '@/lib/utils';
import type { ResearchMode, SourceType } from '@/types';

const SOURCE_OPTIONS: { id: SourceType; label: string; icon: typeof Globe }[] = [
  { id: 'web', label: 'Web', icon: Globe },
  { id: 'academic', label: 'Academic', icon: GraduationCap },
  { id: 'news', label: 'News', icon: Newspaper },
  { id: 'report', label: 'Reports', icon: FileText },
  { id: 'document', label: 'Uploaded Documents', icon: Upload },
];

export function NewResearchPage() {
  const navigate = useNavigate();

  const [question, setQuestion] = useState('');
  const [mode, setMode] = useState<ResearchMode>('standard');
  const [objectives, setObjectives] = useState<string[]>(['']);
  const [sources, setSources] = useState<SourceType[]>(['web', 'academic']);
  const [maxSources, setMaxSources] = useState(30);
  const [maxIterations, setMaxIterations] = useState(2);
  const [dateRange, setDateRange] = useState('any');
  const [depth, setDepth] = useState(50);
  const [citationStyle, setCitationStyle] = useState('apa');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleSource = (id: SourceType) => {
    setSources((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  };

  const updateObjective = (i: number, value: string) => {
    setObjectives((prev) => prev.map((o, idx) => (idx === i ? value : o)));
  };

  const addObjective = () => setObjectives((prev) => [...prev, '']);
  const removeObjective = (i: number) =>
    setObjectives((prev) => prev.filter((_, idx) => idx !== i));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (question.trim().length < 10) {
      setError('Please enter a research question of at least 10 characters.');
      return;
    }
    if (sources.length === 0) {
      setError('Select at least one source type.');
      return;
    }
    setLoading(true);
    try {
      const project = await createResearch({
        question: question.trim(),
        mode,
        objectives,
        sources,
        maxIterations,
      });
      setLoading(false);
      navigate(`/app/research/${project.id}`);
    } catch (err) {
      setLoading(false);
      setError(err instanceof Error ? err.message : 'Failed to create research project.');
    }
  };

  const selectedMode = RESEARCH_MODES.find((m) => m.id === mode)!;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-base-content">New Research Investigation</h1>
        <p className="mt-1 text-sm text-muted-500">
          Configure your research parameters. CONVERA's agents will coordinate to deliver
          a verified, evidence-backed report.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Research Question */}
        <GlassCard>
          <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-base-content">
            <Sparkles size={16} className="text-purple-300" /> Research Question
          </label>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={3}
            placeholder="What are the major effects of generative AI on software engineering jobs?"
            className="input-field resize-none text-base"
            required
          />
          <p className="mt-2 text-xs text-muted-500">
            Be specific. A clear question helps the Planning Agent decompose it effectively.
          </p>
        </GlassCard>

        {/* Research Mode */}
        <GlassCard>
          <h3 className="mb-4 text-sm font-semibold text-base-content">Research Mode</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            {RESEARCH_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  setMaxSources(m.maxSources);
                  setMaxIterations(m.maxIterations);
                }}
                className={cn(
                  'rounded-xl border p-4 text-left transition-all',
                  mode === m.id
                    ? 'border-purple-500/25 bg-purple-500/10 shadow-glow'
                    : 'border-white/60 bg-white/30 hover:border-white/80',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display font-semibold text-base-content">{m.name}</span>
                  <span className="text-xs text-muted-500">{m.estimate}</span>
                </div>
                <p className="mt-2 text-xs text-muted-500">{m.description}</p>
              </button>
            ))}
          </div>
        </GlassCard>

        {/* Objectives */}
        <GlassCard>
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-base-content">
            <Target size={16} className="text-violet-400" /> Research Objectives
          </h3>
          <div className="space-y-3">
            {objectives.map((obj, i) => (
              <div key={i} className="flex gap-2">
                <input
                  type="text"
                  value={obj}
                  onChange={(e) => updateObjective(i, e.target.value)}
                  placeholder={`Objective ${i + 1}`}
                  className="input-field"
                />
                {objectives.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeObjective(i)}
                    className="shrink-0 rounded-xl border border-white/60 px-3 text-muted-500 hover:border-error/30 hover:text-error"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addObjective}
            className="mt-3 text-sm text-purple-500 hover:text-purple-600"
          >
            + Add objective
          </button>
        </GlassCard>

        {/* Sources */}
        <GlassCard>
          <h3 className="mb-4 text-sm font-semibold text-base-content">Source Types</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {SOURCE_OPTIONS.map((opt) => {
              const active = sources.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleSource(opt.id)}
                  className={cn(
                    'flex flex-col items-center gap-2 rounded-xl border p-4 transition-all',
                    active
                      ? 'border-purple-500/25 bg-purple-500/10 text-purple-300'
                      : 'border-white/60 bg-white/30 text-muted-500 hover:border-white/80',
                  )}
                >
                  <opt.icon size={22} />
                  <span className="text-xs font-medium">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </GlassCard>

        {/* Optional Settings */}
        <GlassCard>
          <h3 className="mb-4 text-sm font-semibold text-base-content">Advanced Settings</h3>
          <div className="grid gap-5 sm:grid-cols-2">
            <Setting icon={Calendar} label="Date Range">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="input-field"
              >
                <option value="any">Any time</option>
                <option value="year">Last year</option>
                <option value="6months">Last 6 months</option>
                <option value="3months">Last 3 months</option>
                <option value="month">Last month</option>
              </select>
            </Setting>

            <Setting icon={Hash} label="Maximum Sources">
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={5}
                  max={100}
                  value={maxSources}
                  onChange={(e) => setMaxSources(Number(e.target.value))}
                  className="flex-1 accent-purple-500"
                />
                <span className="w-12 text-right font-mono text-sm text-purple-300">{maxSources}</span>
              </div>
            </Setting>

            <Setting icon={Repeat} label="Max Iterations">
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={1}
                  max={selectedMode.maxIterations}
                  value={Math.min(maxIterations, selectedMode.maxIterations)}
                  onChange={(e) => setMaxIterations(Number(e.target.value))}
                  className="flex-1 accent-purple-500"
                />
                <span className="w-12 text-right font-mono text-sm text-purple-300">{maxIterations}</span>
              </div>
            </Setting>

            <Setting icon={Sparkles} label="Research Depth">
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={depth}
                  onChange={(e) => setDepth(Number(e.target.value))}
                  className="flex-1 accent-purple-500"
                />
                <span className="w-12 text-right font-mono text-sm text-purple-300">{depth}%</span>
              </div>
            </Setting>

            <Setting icon={Quote} label="Citation Style">
              <select
                value={citationStyle}
                onChange={(e) => setCitationStyle(e.target.value)}
                className="input-field"
              >
                <option value="apa">APA</option>
                <option value="mla">MLA</option>
                <option value="chicago">Chicago</option>
                <option value="ieee">IEEE</option>
                <option value="harvard">Harvard</option>
              </select>
            </Setting>
          </div>
        </GlassCard>

        {error && (
          <div className="rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-error-500">
            {error}
          </div>
        )}

        {/* Submit */}
        <div className="flex items-center justify-end gap-3 pb-6">
          <button type="button" onClick={() => navigate('/app')} className="btn-ghost">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Creating…
              </>
            ) : (
              <>
                <Sparkles size={16} /> Start Research
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

function Setting({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Calendar;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 flex items-center gap-2 text-sm text-muted-500">
        <Icon size={14} /> {label}
      </label>
      {children}
    </div>
  );
}
