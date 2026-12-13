import { motion } from 'framer-motion';
import { Loader2, type LucideIcon } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  accent: string;
  loading?: boolean;
  delay?: number;
}

export function StatCard({ label, value, icon: Icon, accent, loading = false, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <GlassCard className="!p-5">
        <div className="flex items-center justify-between">
          <Icon size={20} className={accent} />
          <span className="font-display text-3xl font-bold text-base-content">
            {loading ? <Loader2 size={20} className="animate-spin text-muted-400" /> : value}
          </span>
        </div>
        <p className="mt-3 text-sm text-muted-500">{label}</p>
      </GlassCard>
    </motion.div>
  );
}

interface StatCardData {
  label: string;
  value: number | string;
  icon: LucideIcon;
  accent: string;
}

export function StatGrid({ stats, loading }: { stats: StatCardData[]; loading?: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, i) => (
        <StatCard
          key={stat.label}
          label={stat.label}
          value={stat.value}
          icon={stat.icon}
          accent={stat.accent}
          loading={loading}
          delay={i * 0.06}
        />
      ))}
    </div>
  );
}
