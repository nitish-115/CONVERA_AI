import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Check,
  AlertTriangle,
  FileText,
  Download,
  ChevronRight,
  ShieldCheck,
  Target,
  BookOpen,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { mockReport, mockSources, mockClaims } from '@/services/mockData';

export function ResearchResultsPage() {
  const { id } = useParams();
  const report = mockReport;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link to="/app" className="text-sm text-muted-500 hover:text-base-content">
            Dashboard
          </Link>
          <ChevronRight size={14} className="inline text-muted-400" />
          <span className="text-sm text-purple-500">Research Results</span>
          <h1 className="mt-2 font-display text-2xl font-bold text-base-content">{report.title}</h1>
          <p className="mt-1 text-sm text-muted-500">{report.researchQuestion}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost">
            <Download size={14} /> PDF
          </button>
          <button className="btn-ghost">
            <Download size={14} /> DOCX
          </button>
        </div>
      </div>

      {/* Executive Summary */}
      <GlassCard>
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-base-content">
          <FileText size={18} className="text-purple-300" /> Executive Summary
        </h2>
        <p className="mt-3 leading-relaxed text-base-content">{report.executiveSummary}</p>
      </GlassCard>

      {/* Key Findings */}
      <div>
        <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-base-content">
          <Target size={18} className="text-violet-400" /> Key Findings
        </h2>
        <div className="space-y-4">
          {report.findings.map((finding, i) => (
            <motion.div
              key={finding.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <GlassCard hover>
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-display font-semibold text-base-content">{finding.title}</h3>
                  <div className="shrink-0 text-right">
                    <p className="font-display text-2xl font-bold text-purple-300">
                      {finding.confidence}%
                    </p>
                    <p className="text-xs text-muted-500">confidence</p>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-500">{finding.summary}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-muted-500">Evidence:</span>
                  {finding.evidence.map((eid) => {
                    const src = mockSources.find((s) => s.id === eid);
                    return (
                      <span
                        key={eid}
                        className="badge border border-white/60 bg-white/30 text-muted-500"
                      >
                        <BookOpen size={10} /> {src?.title.slice(0, 30) ?? eid}…
                      </span>
                    );
                  })}
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Evidence & Claims */}
      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard>
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-base-content">
            <ShieldCheck size={18} className="text-success-500" /> Verified Claims
          </h2>
          <div className="space-y-3">
            {mockClaims.filter((c) => c.verified).map((claim) => (
              <div key={claim.id} className="flex items-start gap-3 rounded-lg border border-success/15 bg-success/5 p-3">
                <Check size={16} className="mt-0.5 shrink-0 text-success-500" />
                <div>
                  <p className="text-sm text-base-content">{claim.text}</p>
                  <p className="mt-1 text-xs text-muted-500">Confidence: {claim.confidence}%</p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-base-content">
            <AlertTriangle size={18} className="text-warning-500" /> Conflicting Evidence
          </h2>
          <div className="space-y-3">
            {mockClaims.filter((c) => c.conflicting || !c.verified).map((claim) => (
              <div key={claim.id} className="flex items-start gap-3 rounded-lg border border-warning/15 bg-warning/5 p-3">
                <AlertTriangle size={16} className="mt-0.5 shrink-0 text-warning-500" />
                <div>
                  <p className="text-sm text-base-content">{claim.text}</p>
                  <p className="mt-1 text-xs text-muted-500">
                    Confidence: {claim.confidence}% · Needs more evidence
                  </p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Knowledge Gaps + Limitations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard>
          <h2 className="mb-4 font-display text-lg font-semibold text-base-content">Knowledge Gaps</h2>
          <div className="space-y-3">
            {report.knowledgeGaps.map((gap) => (
              <div key={gap.id} className="flex items-start gap-3 rounded-lg border border-white/60 bg-white/30 p-3">
                <AlertTriangle
                  size={16}
                  className={
                    gap.severity === 'high'
                      ? 'mt-0.5 text-error-500'
                      : gap.severity === 'medium'
                        ? 'mt-0.5 text-warning-500'
                        : 'mt-0.5 text-muted-500'
                  }
                />
                <div>
                  <p className="text-sm text-base-content">{gap.description}</p>
                  <StatusBadge tone={gap.severity === 'high' ? 'error' : 'warning'} className="mt-1.5">
                    {gap.severity} severity
                  </StatusBadge>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="mb-4 font-display text-lg font-semibold text-base-content">Limitations</h2>
          <ul className="space-y-2">
            {report.limitations.map((lim, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-500">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-muted-500" />
                {lim}
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-white/60 pt-4">
            <h3 className="mb-2 text-sm font-semibold text-base-content">Conclusion</h3>
            <p className="text-sm leading-relaxed text-muted-500">{report.conclusion}</p>
          </div>
        </GlassCard>
      </div>

      {/* Sources */}
      <GlassCard>
        <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-base-content">
          <BookOpen size={18} className="text-violet-500" /> Sources
        </h2>
        <div className="space-y-2">
          {mockSources.map((src) => (
            <a
              key={src.id}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-4 rounded-lg border border-white/60 bg-white/30 p-3 transition-all hover:border-purple-500/30"
            >
              <div className="min-w-0">
                <p className="truncate text-sm text-base-content">{src.title}</p>
                <p className="text-xs text-muted-500">
                  {src.author ?? 'Unknown'} · {src.publishedDate} · {src.type}
                </p>
              </div>
              <StatusBadge tone={src.verification === 'verified' ? 'success' : src.verification === 'conflicting' ? 'error' : 'warning'}>
                {src.verification}
              </StatusBadge>
            </a>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
