import { AgentWake } from '@/components/agents/AgentWake';

export function FullScreenLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-base-100">
      <AgentWake size={240} />
    </div>
  );
}
