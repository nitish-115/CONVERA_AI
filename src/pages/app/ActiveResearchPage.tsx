import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, ArrowRight, Circle } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { StatusBadge, statusToTone } from '@/components/ui/StatusBadge';
import { getResearchProjects } from '@/services/researchApi';
import { agentLabel } from '@/data/agents';
import type { ResearchProject } from '@/types';

export function ActiveResearchPage() {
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

  const active = projects.filter((p) => p.status === 'running' || p.status === 'queued');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-base-content">Active Research</h1>
        <p className="mt-1 text-sm text-muted-500">
          Research investigations currently in progress.
        </p>
      </div>

      {loading ? (
        <GlassCard className="flex items-center justify-center py-12">
          <Circle size={20} className="animate-pulse text-muted-500" />
        </GlassCard>
      ) : error ? (
        <ErrorState message="Failed to load active research." onRetry={fetchProjects} />
      ) : active.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No active research running"
          message="Start a new investigation to track it here in real time."
          action={<Link to="/app/new" className="btn-primary">Start New Research</Link>}
        />
      ) : (
        <div className="space-y-4">
          {active.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <Link to={`/app/research/${project.id}`}>
                <GlassCard hover>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-medium text-base-content">{project.question}</h3>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-500">
                        <span>Mode: {project.mode}</span>
                        <span>·</span>
                        <span>
                          Agent: {project.currentAgent ? agentLabel(project.currentAgent) : '—'}
                        </span>
                        <span>·</span>
                        <span>Iteration {project.iteration}/{project.maxIterations}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-40">
                        <div className="mb-1 flex justify-between text-xs">
                          <StatusBadge tone={statusToTone(project.status)} dot>
                            {project.currentStage}
                          </StatusBadge>
                          <span className="text-muted-500">{project.progress}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-white/40">
                          <motion.div
                            className="h-full rounded-full bg-gradient-to-r from-purple-500 to-violet-500"
                            initial={{ width: 0 }}
                            animate={{ width: `${project.progress}%` }}
                            transition={{ duration: 0.6 }}
                          />
                        </div>
                      </div>
                      <ArrowRight size={16} className="text-muted-400" />
                    </div>
                  </div>
                </GlassCard>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
