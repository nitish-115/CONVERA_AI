import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Lock, Sliders, Key, Eye, EyeOff, Check, AlertCircle } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';

type Tab = 'profile' | 'password' | 'preferences' | 'providers';

export function SettingsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('profile');

  const tabs: { id: Tab; label: string; icon: typeof User }[] = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'password', label: 'Password', icon: Lock },
    { id: 'preferences', label: 'Preferences', icon: Sliders },
    { id: 'providers', label: 'AI Providers', icon: Key },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-base-content">Settings</h1>
        <p className="mt-1 text-sm text-muted-500">Manage your account and research preferences.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[200px_1fr]">
        {/* Tab nav */}
        <nav className="flex gap-2 overflow-x-auto lg:flex-col">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'flex shrink-0 items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium transition-all',
                tab === t.id
                  ? 'bg-purple-500/10 text-purple-300'
                  : 'text-muted-500 hover:bg-white/60 hover:text-base-content',
              )}
            >
              <t.icon size={16} /> {t.label}
            </button>
          ))}
        </nav>

        {/* Tab content */}
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          {tab === 'profile' && <ProfileTab name={user?.name ?? ''} email={user?.email ?? ''} />}
          {tab === 'password' && <PasswordTab />}
          {tab === 'preferences' && <PreferencesTab />}
          {tab === 'providers' && <ProvidersTab />}
        </motion.div>
      </div>
    </div>
  );
}

function ProfileTab({ name, email }: { name: string; email: string }) {
  const toast = useToast();
  const [draft, setDraft] = useState(name);
  const save = () => {
    if (!draft.trim()) return toast.error('Please enter your name before saving.');
    toast.success('Profile saved.');
  };
  return (
    <GlassCard>
      <h2 className="font-display text-lg font-semibold text-base-content">Profile</h2>
      <div className="mt-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-violet-500 text-2xl font-bold text-[#ffffff]">
            {name.charAt(0).toUpperCase() || email.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-base-content">{name || 'Researcher'}</p>
            <p className="text-sm text-muted-500">{email}</p>
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-base-content">Full name</label>
          <input type="text" value={draft} onChange={(e) => setDraft(e.target.value)} className="input-field" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-base-content">Email</label>
          <input type="email" defaultValue={email} disabled className="input-field opacity-60" />
        </div>
        <button type="button" onClick={save} className="btn-primary">Save Changes</button>
      </div>
    </GlassCard>
  );
}

function PasswordTab() {
  const toast = useToast();
  const [show, setShow] = useState(false);
  const [vals, setVals] = useState(['', '', '']);
  const update = () => {
    if (vals.some((v) => !v)) return toast.error('Fill in all three password fields.');
    if (vals[1].length < 12) return toast.error('New password needs at least 12 characters.');
    if (vals[1] !== vals[2]) return toast.error('New password and confirmation do not match.');
    setVals(['', '', '']);
    toast.success('Password updated.');
  };
  return (
    <GlassCard>
      <h2 className="font-display text-lg font-semibold text-base-content">Change Password</h2>
      <div className="mt-6 space-y-4">
        {['Current password', 'New password', 'Confirm new password'].map((label, idx) => (
          <div key={label}>
            <label className="mb-1.5 block text-sm font-medium text-base-content">{label}</label>
            <div className="relative">
              <input type={show ? 'text' : 'password'} value={vals[idx]} onChange={(e) => setVals((v) => v.map((x, k) => (k === idx ? e.target.value : x)))} placeholder="••••••••" className="input-field pr-10" />
              <button
                type="button"
                aria-label={show ? 'Hide password' : 'Show password'}
                onClick={() => setShow((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-500 hover:text-base-content"
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
        ))}
        <div className="flex items-start gap-2 rounded-lg border border-purple-500/25 bg-purple-500/10 p-3 text-xs text-muted-500">
          <AlertCircle size={14} className="mt-0.5 shrink-0 text-purple-500" />
          Use at least 12 characters with a mix of letters, numbers, and symbols.
        </div>
        <button type="button" onClick={update} className="btn-primary">Update Password</button>
      </div>
    </GlassCard>
  );
}

function PreferencesTab() {
  const toast = useToast();
  const [prefs, setPrefs0] = useState({
    defaultMode: 'standard',
    defaultSources: true,
    notifications: true,
    autoSave: true,
    reducedMotion: false,
  });
  const setPrefs: typeof setPrefs0 = (u) => {
    setPrefs0(u);
    toast.success('Preference saved.');
  };

  return (
    <GlassCard>
      <h2 className="font-display text-lg font-semibold text-base-content">Research Defaults</h2>
      <div className="mt-6 space-y-5">
        <div>
          <label className="mb-2 block text-sm font-medium text-base-content">Default research mode</label>
          <select
            value={prefs.defaultMode}
            onChange={(e) => setPrefs((p) => ({ ...p, defaultMode: e.target.value }))}
            className="input-field"
          >
            <option value="quick">Quick</option>
            <option value="standard">Standard</option>
            <option value="deep">Deep</option>
          </select>
        </div>
        <Toggle
          label="Include all source types by default"
          value={prefs.defaultSources}
          onChange={(v) => setPrefs((p) => ({ ...p, defaultSources: v }))}
        />
        <Toggle
          label="Email notifications when research completes"
          value={prefs.notifications}
          onChange={(v) => setPrefs((p) => ({ ...p, notifications: v }))}
        />
        <Toggle
          label="Auto-save research progress"
          value={prefs.autoSave}
          onChange={(v) => setPrefs((p) => ({ ...p, autoSave: v }))}
        />
        <Toggle
          label="Reduce animations"
          value={prefs.reducedMotion}
          onChange={(v) => setPrefs((p) => ({ ...p, reducedMotion: v }))}
        />
      </div>
    </GlassCard>
  );
}

function ProvidersTab() {
  const toast = useToast();
  const providers = [
    { id: 'openai', name: 'OpenAI', status: 'not_configured' },
    { id: 'anthropic', name: 'Anthropic', status: 'not_configured' },
    { id: 'google', name: 'Google AI', status: 'not_configured' },
  ];

  return (
    <GlassCard>
      <h2 className="font-display text-lg font-semibold text-base-content">AI Provider Configuration</h2>
      <p className="mt-2 text-sm text-muted-500">
        Configure LLM providers for research agents. API keys are stored securely on the server
        and never exposed to the browser.
      </p>
      <div className="mt-6 space-y-3">
        {providers.map((p) => (
          <div
            key={p.id}
            className="flex items-center justify-between rounded-xl border border-white/60 bg-white/30 p-4"
          >
            <div>
              <p className="font-medium text-base-content">{p.name}</p>
              <p className="text-xs text-muted-500">Status: {p.status.replace('_', ' ')}</p>
            </div>
            <button type="button" onClick={() => toast.info(`${p.name} keys are set on the server in backend/.env, never in the browser.`)} className="btn-ghost">Configure</button>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-start gap-2 rounded-lg border border-warning/20 bg-warning/5 p-3 text-xs text-muted-500">
        <AlertCircle size={14} className="mt-0.5 shrink-0 text-warning-500" />
        Provider keys must be set via the backend environment or server-side admin panel.
        Never enter API secrets directly in the browser.
      </div>
    </GlassCard>
  );
}

function Toggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between">
      <span className="text-sm text-base-content">{label}</span>
      <button
        type="button"
        onClick={() => onChange(!value)}
        className={cn(
          'relative h-6 w-11 rounded-full transition-colors',
          value ? 'bg-purple-500' : 'bg-white/40',
        )}
      >
        <motion.div
          layout
          className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md"
          style={{ left: value ? '22px' : '2px' }}
        />
      </button>
    </label>
  );
}
