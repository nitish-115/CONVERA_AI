import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Trash2, ArrowRight, History, Circle } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { StatusBadge, statusToTone } from '@/components/ui/StatusBadge';
import { getResearchProjects, deleteResearchProject } from '@/services/researchApi';
import type { ResearchProject } from '@/types';

export function HistoryPage() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [projects, setProjects] = useState<ResearchProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchProjects = useCallback(() => {
    setLoading(true);
    setError(false);
    getResearchProjects()
      .then(setProjects)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleDelete = async (id: string) => {
    try {
      await deleteResearchProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch {
      // error is visible via state
    }
    setConfirmDelete(null);
  };

  const filtered = projects.filter((p) => {
    const matchesQuery = p.question.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === 'all' || p.status === filter;
    return matchesQuery && matchesFilter;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-base-content">Research History</h1>
        <p className="mt-1 text-sm text-muted-500">
          Browse, search, and manage your past research investigations.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search research…"
            className="input-field pl-10"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="input-field sm:w-48"
        >
          <option value="all">All statuses</option>
          <option value="completed">Completed</option>
          <option value="running">Running</option>
          <option value="failed">Failed</option>
          <option value="queued">Queued</option>
        </select>
      </div>

      {loading ? (
        <GlassCard className="flex items-center justify-center py-12">
          <Circle size={20} className="animate-pulse text-muted-500" />
        </GlassCard>
      ) : error ? (
        <ErrorState message="Failed to load research history." onRetry={fetchProjects} />
      ) : filtered.length === 0 ? (
        projects.length === 0 ? (
          <EmptyState
            icon={History}
            title="No research projects yet"
            message="Start your first investigation to see it here."
            action={<Link to="/app/new" className="btn-primary">Start New Research</Link>}
          />
        ) : (
          <EmptyState
            icon={History}
            title="No matches"
            message="No research found matching your filters. Try adjusting your search."
          />
        )
      ) : (
        <div className="space-y-3">
          {filtered.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card group flex items-center gap-4 p-4"
            >
              <Link
                to={
                  project.status === 'completed'
                    ? `/app/research/${project.id}/results`
                    : `/app/research/${project.id}`
                }
                className="min-w-0 flex-1"
              >
                <h3 className="truncate font-medium text-base-content transition-colors group-hover:text-purple-600">
                  {project.question}
                </h3>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <StatusBadge tone={statusToTone(project.status)} dot>
                    {project.status}
                  </StatusBadge>
                  <span className="text-xs text-muted-500">
                    {new Date(project.createdAt).toLocaleDateString()} · {project.mode}
                  </span>
                </div>
              </Link>

              <div className="flex items-center gap-2">
                <Link
                  to={
                    project.status === 'completed'
                      ? `/app/research/${project.id}/results`
                      : `/app/research/${project.id}`
                  }
                  className="rounded-lg p-2 text-muted-500 transition-colors hover:bg-white/60 hover:text-purple-600"
                  aria-label="Open"
                >
                  <ArrowRight size={16} />
                </Link>
                <button
                  onClick={() => setConfirmDelete(project.id)}
                  className="rounded-lg p-2 text-muted-500 transition-colors hover:bg-error/10 hover:text-error"
                  aria-label="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Delete confirmation */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-base-200/80 backdrop-blur-sm p-4"
            onClick={() => setConfirmDelete(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card max-w-sm p-6 text-center"
            >
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-error/10">
                <Trash2 size={24} className="text-error-500" />
              </div>
              <h3 className="font-display text-lg font-semibold text-base-content">Delete this research?</h3>
              <p className="mt-2 text-sm text-muted-500">
                This action cannot be undone. All associated data will be permanently removed.
              </p>
              <div className="mt-6 flex gap-3">
                <button onClick={() => setConfirmDelete(null)} className="btn-ghost flex-1">
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(confirmDelete)}
                  className="btn-danger flex-1"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
