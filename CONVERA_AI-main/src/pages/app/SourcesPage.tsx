import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  ExternalLink,
  Database,
  ArrowUpDown,
  Globe,
  GraduationCap,
  Newspaper,
  FileText,
  Upload,
  Circle,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { getAllSources } from '@/services/researchApi';
import type { Source, SourceType } from '@/types';
import { cn } from '@/lib/utils';

const TYPE_ICONS: Record<SourceType, typeof Globe> = {
  web: Globe,
  academic: GraduationCap,
  news: Newspaper,
  report: FileText,
  document: Upload,
};

type SortKey = 'relevance' | 'credibility' | 'date' | 'claims';

export function SourcesPage() {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [verifyFilter, setVerifyFilter] = useState<string>('all');
  const [sort, setSort] = useState<SortKey>('relevance');
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchSources = useCallback(() => {
    setLoading(true);
    setError(false);
    getAllSources()
      .then(setSources)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchSources();
  }, [fetchSources]);

  const filtered = useMemo(() => {
    let result = sources.filter((s) => {
      const matchesQuery =
        s.title.toLowerCase().includes(query.toLowerCase()) ||
        (s.author?.toLowerCase().includes(query.toLowerCase()) ?? false);
      const matchesType = typeFilter === 'all' || s.type === typeFilter;
      const matchesVerify = verifyFilter === 'all' || s.verification === verifyFilter;
      return matchesQuery && matchesType && matchesVerify;
    });
    result = [...result].sort((a, b) => {
      switch (sort) {
        case 'relevance':
          return b.relevance - a.relevance;
        case 'credibility':
          return b.credibility - a.credibility;
        case 'date':
          return (b.publishedDate ?? '').localeCompare(a.publishedDate ?? '');
        case 'claims':
          return b.claimsSupported - a.claimsSupported;
      }
    });
    return result;
  }, [sources, query, typeFilter, verifyFilter, sort]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-base-content">Sources Explorer</h1>
        <p className="mt-1 text-sm text-muted-500">
          Search, filter, and inspect all sources gathered across your research projects.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sources by title or author…"
            className="input-field pl-10"
          />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-field lg:w-40">
          <option value="all">All types</option>
          <option value="web">Web</option>
          <option value="academic">Academic</option>
          <option value="news">News</option>
          <option value="report">Report</option>
          <option value="document">Document</option>
        </select>
        <select value={verifyFilter} onChange={(e) => setVerifyFilter(e.target.value)} className="input-field lg:w-44">
          <option value="all">All verification</option>
          <option value="verified">Verified</option>
          <option value="partially_verified">Partially verified</option>
          <option value="unverified">Unverified</option>
          <option value="conflicting">Conflicting</option>
        </select>
        <div className="relative">
          <ArrowUpDown size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-500" />
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="input-field pl-9 lg:w-40">
            <option value="relevance">Relevance</option>
            <option value="credibility">Credibility</option>
            <option value="date">Date</option>
            <option value="claims">Claims supported</option>
          </select>
        </div>
      </div>

 {/* Results count */}
      {!loading && !error && (
        <p className="text-sm text-muted-500">
          {filtered.length} source{filtered.length !== 1 ? 's' : ''} found
        </p>
      )}

      {/* Content */}
      {loading ? (
        <GlassCard className="flex items-center justify-center py-12">
          <Circle size={20} className="animate-pulse text-muted-500" />
        </GlassCard>
      ) : error ? (
        <ErrorState message="Failed to load sources." onRetry={fetchSources} />
      ) : filtered.length === 0 ? (
        sources.length === 0 ? (
          <EmptyState
            icon={Database}
            title="No sources yet"
            message="Sources gathered by your research agents will appear here."
          />
        ) : (
          <EmptyState
            icon={Database}
            title="No matches"
            message="No sources match your current filters. Try adjusting your search."
          />
        )
      ) : (
        <div className="grid gap-3">
          {filtered.map((src, i) => {
            const Icon = TYPE_ICONS[src.type] ?? Globe;
            return (
              <motion.div
                key={src.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <GlassCard className="!p-4" hover>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/60 bg-white/30">
                          <Icon size={16} className="text-purple-300" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-medium leading-tight text-base-content">{src.title}</h3>
                          <p className="mt-1 text-xs text-muted-500">
                            {src.author ?? 'Unknown author'} · {src.publishedDate ?? 'No date'} · {src.type}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-4">
                        <Metric label="Relevance" value={src.relevance} color="from-purple-500 to-violet-500" />
                        <Metric label="Credibility" value={src.credibility} color="from-violet-500 to-fuchsia-500" />
                        <span className="text-xs text-muted-500">{src.claimsSupported} claims supported</span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <StatusBadge
                        tone={
                          src.verification === 'verified'
                            ? 'success'
                            : src.verification === 'conflicting'
                              ? 'error'
                              : src.verification === 'unverified'
                                ? 'muted'
                                : 'warning'
                        }
                      >
                        {src.verification.replace('_', ' ')}
                      </StatusBadge>
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg p-2 text-muted-500 transition-colors hover:bg-white/60 hover:text-purple-600"
                        aria-label="Open source"
                      >
                        <ExternalLink size={16} />
                      </a>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Metric({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-500">{label}</span>
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/40">
        <div className={cn('h-full rounded-full bg-gradient-to-r', color)} style={{ width: `${value}%` }} />
      </div>
      <span className="font-mono text-xs text-base-content">{value}%</span>
    </div>
  );
}
