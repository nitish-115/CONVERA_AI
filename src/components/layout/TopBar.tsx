import { Bell, Menu, Search } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const { user } = useAuth();
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-base-300 bg-base-100/80 px-4 backdrop-blur-xl lg:px-6">
      <button
        onClick={onMenuClick}
        className="rounded-lg p-2 text-muted-500 hover:bg-base-200 hover:text-base-content lg:hidden"
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      <div className="relative flex-1 max-w-md">
        <Search
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-400"
        />
        <input
          type="text"
          placeholder="Search research, sources, reports…"
          className="w-full rounded-xl border border-base-300 bg-base-200 py-2 pl-10 pr-4 text-sm text-base-content placeholder:text-muted-400 transition-all focus:border-primary/40 focus:bg-base-100 focus:ring-1 focus:ring-primary/30"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            className="relative rounded-lg p-2.5 text-muted-500 transition-colors hover:bg-base-200 hover:text-base-content"
            aria-label="Notifications"
          >
            <Bell size={18} />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary" />
          </button>
          {notifOpen && (
            <div className="absolute right-0 top-12 w-72 rounded-xl border border-base-300 bg-base-100 p-2 shadow-2xl">
              <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-500">
                Notifications
              </p>
              <div className="space-y-1">
                <NotifItem text="Research #2 completed iteration 1" time="2m ago" onClick={() => setNotifOpen(false)} />
                <NotifItem text="Knowledge gap detected — iteration 2 started" time="3m ago" onClick={() => setNotifOpen(false)} />
                <NotifItem text="Report ready: Generative AI & SE Jobs" time="1h ago" onClick={() => setNotifOpen(false)} />
              </div>
            </div>
          )}
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-sm font-semibold text-primary-content">
          {(user?.email ?? 'U').charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}

function NotifItem({ text, time, onClick }: { text: string; time: string; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-base-200">
      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
      <div>
        <p className="text-sm text-base-content">{text}</p>
        <p className="text-xs text-muted-500">{time}</p>
      </div>
    </button>
  );
}
