import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { apiClaimAdmin, apiLogin, apiSignup, type AuthUser } from '../lib/api';

interface AuthModalProps {
  open: boolean;
  initialMode: 'login' | 'signup';
  onClose: () => void;
  onSuccess: (token: string, user: AuthUser) => void;
}

export function AuthModal({ open, initialMode, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup' | 'claim'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError(null);
      setConfirmPassword('');
    }
  }, [open, initialMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        const res = await apiSignup(name, email, password);
        onSuccess(res.token, res.user);
        onClose();
      } else if (mode === 'claim') {
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        const res = await apiClaimAdmin(email, password);
        onSuccess(res.token, res.user);
        onClose();
      } else {
        const res = await apiLogin(email, password);
        if (res.needsAdminSetup) {
          setMode('claim');
          setConfirmPassword('');
          return;
        }
        if (res.token && res.user) {
          onSuccess(res.token, res.user);
          onClose();
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 dark:bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-slate-200 dark:border-zinc-800">
          <div>
            <h3 id="auth-modal-title" className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50">
              {mode === 'signup'
                ? 'Create an Account'
                : mode === 'claim'
                  ? 'Initialize Account Password'
                  : 'Log In'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              Access Pascal’s gallery, documents, applications, and programs.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="neon-rainbow-btn inline-flex h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {mode !== 'claim' ? (
          <div
            role="tablist"
            aria-label="Account authentication mode"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-900 p-1.5 mb-5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'login'
                  ? 'neon-rainbow-btn bg-white dark:bg-zinc-900 text-slate-950 dark:text-zinc-50 shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'signup'
                  ? 'neon-rainbow-btn bg-white dark:bg-zinc-900 text-slate-950 dark:text-zinc-50 shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
              }`}
            >
              Sign Up
            </button>
          </div>
        ) : (
          <p className="mb-4 text-xs text-slate-600 dark:text-zinc-400">
            Confirm your chosen password for <span className="font-semibold">{email}</span> to complete initial setup.
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200"
            >
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'signup' && (
            <div>
              <label htmlFor="modal-auth-name" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                Full Name
              </label>
              <input
                id="modal-auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full h-11 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 text-sm text-slate-900 dark:text-zinc-100 focus:border-teal-600 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="modal-auth-email" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
              Email Address
            </label>
            <input
              id="modal-auth-email"
              type="email"
              required
              disabled={mode === 'claim'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-11 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 text-sm text-slate-900 dark:text-zinc-100 focus:border-teal-600 focus:outline-none disabled:opacity-60"
            />
          </div>

          <div>
            <label htmlFor="modal-auth-password" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
              {mode === 'claim' ? 'New Password' : 'Password'}
            </label>
            <input
              id="modal-auth-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter password'}
              className="w-full h-11 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 text-sm text-slate-900 dark:text-zinc-100 focus:border-teal-600 focus:outline-none"
            />
          </div>

          {mode === 'claim' && (
            <div>
              <label htmlFor="modal-auth-confirm" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                Confirm Password
              </label>
              <input
                id="modal-auth-confirm"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full h-11 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 text-sm text-slate-900 dark:text-zinc-100 focus:border-teal-600 focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="neon-rainbow-btn w-full min-h-11 rounded-xl bg-slate-950 dark:bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-900 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'signup'
                ? 'Create Account'
                : mode === 'claim'
                  ? 'Save & Sign In'
                  : 'Log In'}
          </button>
        </form>
      </div>
    </div>
  );
}
