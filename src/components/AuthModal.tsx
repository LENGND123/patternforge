import { useState, type FormEvent } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthSuccess: () => void;
}

export function AuthModal({ open, onClose, onAuthSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      if (mode === 'signup') {
        const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '') || email.split('@')[0];
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              username: cleanUsername,
              display_name: displayName.trim() || cleanUsername,
            },
          },
        });
        if (error) {
          setErrorMsg(error.message);
        } else if (data.session) {
          onAuthSuccess();
          onClose();
        } else {
          setInfoMsg('Account created! Check your email inbox to confirm your address before signing in.');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg(error.message);
        } else {
          onAuthSuccess();
          onClose();
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  const handleGithubOAuth = async () => {
    if (!supabase) return;
    setBusy(true);
    setErrorMsg(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) {
      setErrorMsg(error.message);
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pf-auth-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040409CC] p-4 backdrop-blur-sm"
    >
      <div className="relative flex w-full max-w-[440px] flex-col gap-5 rounded-[22px] border border-[#00F0FF44] bg-[#0C0C16] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#00F0FF]">
              CLOUD SYNC · SUPABASE AUTH
            </span>
            <h2 id="pf-auth-title" className="text-[24px] font-bold text-[#F2F2FA]">
              {mode === 'signin' ? 'Sign in to PatternForge' : 'Create your account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="cursor-pointer rounded-full border border-[#FFFFFF1F] px-3 py-1 font-mono text-[12px] text-[#9A9AB5] hover:text-[#F2F2FA]"
          >
            ✕
          </button>
        </div>

        {!isSupabaseConfigured ? (
          <div className="flex flex-col gap-3 rounded-[14px] border border-[#FFB02044] bg-[#FFB02010] p-4 text-[13px] leading-5 text-[#F2F2FA]">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#FFB020]">
              Supabase Not Connected Yet
            </div>
            <p className="text-[#D7D7E8]">
              Auth and cloud leaderboard work automatically once{' '}
              <code className="font-mono text-[#00F0FF]">VITE_SUPABASE_URL</code> and{' '}
              <code className="font-mono text-[#00F0FF]">VITE_SUPABASE_PUBLISHABLE_KEY</code> are set
              (with the SQL migration applied from{' '}
              <code className="font-mono text-[#9A9AB5]">supabase/migrations/</code>).
            </p>
            <p className="text-[12px] text-[#9A9AB5]">
              Right now your solved problems and code remain saved in local browser storage so you can keep practicing seamlessly.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-1 cursor-pointer self-end rounded-full bg-[#00F0FF] px-4 py-1.5 font-sans text-[13px] font-semibold text-[#07070D]"
            >
              Continue in Local Mode
            </button>
          </div>
        ) : (
          <>
            <div className="flex rounded-full border border-[#FFFFFF17] bg-[#FFFFFF08] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`flex-1 cursor-pointer rounded-full py-1.5 text-[13px] font-medium transition-colors ${
                  mode === 'signin' ? 'bg-[#00F0FF24] text-[#00F0FF]' : 'text-[#9A9AB5]'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`flex-1 cursor-pointer rounded-full py-1.5 text-[13px] font-medium transition-colors ${
                  mode === 'signup' ? 'bg-[#00F0FF24] text-[#00F0FF]' : 'text-[#9A9AB5]'
                }`}
              >
                Sign up
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              {mode === 'signup' && (
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 text-[12px] text-[#9A9AB5]">
                    Handle
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="aditya_dev"
                      className="rounded-[10px] border border-[#FFFFFF1F] bg-[#07070D] px-3 py-2 font-mono text-[13px] text-[#F2F2FA] outline-none focus:border-[#00F0FF]"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[12px] text-[#9A9AB5]">
                    Display name
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Aditya"
                      className="rounded-[10px] border border-[#FFFFFF1F] bg-[#07070D] px-3 py-2 text-[13px] text-[#F2F2FA] outline-none focus:border-[#00F0FF]"
                    />
                  </label>
                </div>
              )}

              <label className="flex flex-col gap-1 text-[12px] text-[#9A9AB5]">
                Email
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="rounded-[10px] border border-[#FFFFFF1F] bg-[#07070D] px-3 py-2 text-[13px] text-[#F2F2FA] outline-none focus:border-[#00F0FF]"
                />
              </label>

              <label className="flex flex-col gap-1 text-[12px] text-[#9A9AB5]">
                Password
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="rounded-[10px] border border-[#FFFFFF1F] bg-[#07070D] px-3 py-2 text-[13px] text-[#F2F2FA] outline-none focus:border-[#00F0FF]"
                />
              </label>

              {errorMsg && (
                <div className="rounded-[10px] border border-[#FF6B7A55] bg-[#FF6B7A14] px-3 py-2 text-[12px] text-[#FF6B7A]">
                  {errorMsg}
                </div>
              )}
              {infoMsg && (
                <div className="rounded-[10px] border border-[#38E58D55] bg-[#38E58D14] px-3 py-2 text-[12px] text-[#38E58D]">
                  {infoMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="mt-1 cursor-pointer rounded-full bg-[#00F0FF] py-2.5 text-[14px] font-semibold text-[#07070D] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {busy
                  ? 'Please wait...'
                  : mode === 'signin'
                    ? 'Sign in & Sync Progress'
                    : 'Create Account'}
              </button>
            </form>

            <div className="flex items-center gap-3 text-[11px] text-[#5C5C78]">
              <div className="h-px flex-1 bg-[#FFFFFF14]" />
              <span>OR</span>
              <div className="h-px flex-1 bg-[#FFFFFF14]" />
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleGithubOAuth}
              className="cursor-pointer rounded-full border border-[#FFFFFF24] bg-[#FFFFFF08] py-2.5 text-[13px] font-medium text-[#F2F2FA] transition-colors hover:bg-[#FFFFFF12]"
            >
              Continue with GitHub
            </button>
          </>
        )}
      </div>
    </div>
  );
}
