import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, FileText, Activity, Database, ArrowRight, Circle } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatGrid } from '@/components/ui/StatCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { StatusBadge, statusToTone } from '@/components/ui/StatusBadge';
import { getResearchProjects, getRecentActivities } from '@/services/researchApi';
import { agentLabel } from '@/data/agents';
import { useAuth } from '@/context/AuthContext';
import type { AgentActivity, ResearchProject } from '@/types';

export function DashboardPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<ResearchProject[]>([]);
  const [activities, setActivities] = useState<AgentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [activitiesLoading, setActivitiesLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activitiesError, setActivitiesError] = useState(false);

  const fetchProjects = useCallback(() => {
    setLoading(true);
    setError(false);
    getResearchProjects()
      .then((data) => setProjects(data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  const fetchActivities = useCallback(() => {
    setActivitiesLoading(true);
    setActivitiesError(false);
    getRecentActivities(15)
      .then(setActivities)
      .catch(() => setActivitiesError(true))
      .finally(() => setActivitiesLoading(false));
  }, []);

  useEffect(() => {
    fetchProjects();
    fetchActivities();
  }, [fetchProjects, fetchActivities]);

  const completed = projects.filter((p) => p.status === 'completed');
  const active = projects.filter((p) => p.status === 'running' || p.status === 'queued');
  const totalSources = projects.reduce((sum, p) => sum + p.stats.sourcesFound, 0);

  const stats = [
    { label: 'Research Projects', value: projects.length, icon: FileText, accent: 'text-purple-300' },
    { label: 'Active Research', value: active.length, icon: Activity, accent: 'text-violet-400' },
    { label: 'Sources Analyzed', value: totalSources, icon: Database, accent: 'text-violet-500' },
    { label: 'Reports Generated', value: completed.length, icon: Sparkles, accent: 'text-success-500' },
  ];

  const firstName = (user?.name || user?.email || 'there').split(' ')[0];

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card relative overflow-hidden p-8"
      >
        <div className="absolute inset-0 bg-convera-radial opacity-40" />
        <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-purple-500">CONVERA AI</p>
            <h1 className="mt-2 font-display text-3xl font-bold text-base-content">
              Good to see you, {firstName}.
            </h1>
            <p className="mt-2 text-muted-500">
              Start a new research investigation with CONVERA.
            </p>
          </div>
          <Link to="/app/new" className="btn-primary shrink-0">
            <Sparkles size={16} /> Start New Research
          </Link>
        </div>
      </motion.div>

      {/* Stats */}
      <StatGrid stats={stats} loading={loading} />

      {/* Recent + Active */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Recent Research */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-base-content">Recent Research</h2>
              {projects.length > 0 && (
                <Link to="/app/history" className="text-sm text-purple-500 hover:text-purple-600">
                  View all
                </Link>
              )}
            </div>
            {loading ? (
              <GlassCard className="flex items-center justify-center py-12">
                <Circle size={20} className="animate-pulse text-muted-500" />
              </GlassCard>
            ) : error ? (
              <ErrorState message="Failed to load research projects." onRetry={fetchProjects} />
            ) : projects.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No research projects yet"
                message="Start your first investigation to see results here."
                action={
                  <Link to="/app/new" className="btn-primary">
                    <Sparkles size={14} /> Start your first research
                  </Link>
                }
              />
            ) : (
              <div className="space-y-3">
                {projects.slice(0, 4).map((project, i) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link
                      to={
                        project.status === 'completed'
                          ? `/app/research/${project.id}/results`
                          : `/app/research/${project.id}`
                      }
                      className="glass-card group flex items-center gap-4 p-4 transition-all hover:border-purple-500/30 hover:shadow-glow"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-medium text-base-content">{project.question}</h3>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <StatusBadge tone={statusToTone(project.status)} dot>
                            {project.status}
                          </StatusBadge>
                          <span className="text-xs text-muted-500">
                            {project.mode} · iter {project.iteration}/{project.maxIterations}
                          </span>
                        </div>
                      </div>
                      <div className="hidden w-32 shrink-0 sm:block">
                        <div className="mb-1 flex justify-between text-xs text-muted-500">
                          <span>Progress</span>
                          <span>{project.progress}%</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-white/40">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-purple-500 to-violet-500"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                      </div>
                      <ArrowRight
                        size={16}
                        className="shrink-0 text-muted-400 transition-transform group-hover:translate-x-1 group-hover:text-purple-500"
                      />
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </section>

          {/* Active Research */}
          {!loading && !error && active.length > 0 && (
            <section>
              <h2 className="mb-4 font-display text-xl font-semibold text-base-content">Active Research</h2>
              <div className="space-y-3">
                {active.map((project) => (
                  <GlassCard key={project.id} className="!p-5">
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="truncate font-medium text-base-content">{project.question}</h3>
                        <p className="mt-1 text-xs text-muted-500">
                          Current agent: {project.currentAgent ? agentLabel(project.currentAgent) : '—'}
                        </p>
                      </div>
                      <StatusBadge tone={statusToTone(project.status)} dot>
                        {project.currentStage}
                      </StatusBadge>
                    </div>
                    <div className="mt-4">
                      <div className="mb-1 flex justify-between text-xs text-muted-500">
                        <span>Iteration {project.iteration}/{project.maxIterations}</span>
                        <span>{project.progress}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/40">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-purple-500 to-violet-500"
                          initial={{ width: 0 }}
                          animate={{ width: `${project.progress}%` }}
                          transition={{ duration: 0.8 }}
                        />
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Agent Activity */}
        <div>
          <h2 className="mb-4 font-display text-xl font-semibold text-base-content">Agent Activity</h2>
          {activitiesLoading ? (
            <GlassCard className="flex items-center justify-center py-12">
              <Circle size={20} className="animate-pulse text-muted-500" />
            </GlassCard>
          ) : activitiesError ? (
            <ErrorState message="Failed to load recent activity." onRetry={fetchActivities} />
          ) : activities.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="No agent activity yet"
              message="Activity from your research agents will appear here."
            />
          ) : (
            <GlassCard className="!p-0">
              <div className="max-h-[480px] space-y-1 overflow-y-auto p-3">
                {activities.map((act, i) => (
                  <motion.div
                    key={act.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-white/60"
                  >
                    <ActivityDot kind={act.kind} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-base-content">{act.message}</p>
                      <p className="mt-0.5 text-xs text-muted-400">
                        {agentLabel(act.agent)} · {timeAgo(act.timestamp)}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}

function ActivityDot({ kind }: { kind: string }) {
  const colors: Record<string, string> = {
    success: 'bg-success-500',
    info: 'bg-purple-500',
    warning: 'bg-warning-500',
    error: 'bg-error-500',
  };
  return (
    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${colors[kind] ?? 'bg-muted-500'}`} />
  );
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60_000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return `${Math.floor(hr / 24)}d ago`;
}
