import { AnimatePresence, motion } from 'framer-motion';
import { GraduationCap, Users, X } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardPathForRole, useAuth } from '../context/AuthContext';

interface AuthPlaceholderModalProps {
  mode: 'login' | 'signup' | 'enquiry' | null;
  onClose: () => void;
  tutorName?: string;
  contextNote?: string;
  redirectOnSuccess?: boolean;
}

const DEMO_ACCOUNTS = [
  { label: 'Parent', email: 'priya.sharma@demo.tutornear.in', pass: 'DemoPass123!' },
  { label: 'Tutor', email: 'ananya.mehta@demo.tutornear.in', pass: 'DemoPass123!' },
  { label: 'Admin', email: 'admin@demo.tutornear.in', pass: 'AdminPass123!' },
];

export default function AuthPlaceholderModal({
  mode,
  onClose,
  tutorName,
  contextNote,
  redirectOnSuccess = true,
}: AuthPlaceholderModalProps) {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'login' | 'signup' | 'forgot'>(mode === 'signup' ? 'signup' : 'login');
  const [role, setRole] = useState<'parent_student' | 'tutor'>('parent_student');
  const [providerType, setProviderType] = useState<'individual' | 'coaching_centre'>('individual');
  const [centreName, setCentreName] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetSubmitted, setResetSubmitted] = useState(false);

  useEffect(() => {
    if (mode) {
      setTab(mode === 'signup' ? 'signup' : 'login');
      setError(null);
      setResetSubmitted(false);
    }
  }, [mode]);

  useEffect(() => {
    if (!mode) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mode, onClose]);

  const handleResetSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    setResetSubmitted(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const user =
        tab === 'login'
          ? await login(email.trim(), password)
          : await register({
              email: email.trim(),
              password,
              full_name: fullName.trim(),
              role,
              provider_type: role === 'tutor' ? providerType : undefined,
              centre_name:
                role === 'tutor' && providerType === 'coaching_centre'
                  ? centreName.trim()
                  : undefined,
            });
      onClose();
      setPassword('');
      if (redirectOnSuccess && mode !== 'enquiry') {
        navigate(getDashboardPathForRole(user.role));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#E7E1D7] bg-[#FFFAF4] px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-muted/75 focus:border-[#B8860B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EAD8BC]/60';

  const note =
    contextNote ||
    (mode === 'enquiry'
      ? `Sign in or create an account to enquire with ${tutorName || 'this tutor'}.`
      : null);

  return (
    <AnimatePresence>
      {mode && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-ink/40 p-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#E7E1D7] bg-white/95 p-6 shadow-elevated backdrop-blur-md"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold">
                  TutorNear Accounts
                </p>
                <h2
                  id="auth-modal-title"
                  className="mt-1 font-heading text-xl font-bold tracking-[-0.02em] text-brand-ink"
                >
                  {tab === 'forgot'
                    ? 'Reset your password'
                    : tab === 'login'
                      ? 'Welcome back'
                      : 'Create your account'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="rounded-lg p-1.5 text-brand-muted transition-colors hover:bg-brand-hover hover:text-brand-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {note && (
              <p className="mt-3 rounded-xl border border-[#DFC9A6]/80 bg-[#EAD8BC]/35 px-3.5 py-2 text-xs text-brand-ink">
                {note}
              </p>
            )}

            {/* Tabs */}
            {tab !== 'forgot' && (
              <div className="mt-5 grid grid-cols-2 rounded-xl border border-[#E7E1D7] bg-[#FFFAF4] p-1">
                {(['login', 'signup'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setTab(item);
                      setError(null);
                    }}
                    className={`rounded-lg py-2 text-sm font-medium transition-all ${
                      tab === item
                        ? 'bg-white text-brand-ink shadow-card'
                        : 'text-brand-muted hover:text-brand-ink'
                    }`}
                  >
                    {item === 'login' ? 'Log In' : 'Sign Up'}
                  </button>
                ))}
              </div>
            )}

            {tab === 'forgot' ? (
              <div className="mt-5">
                {resetSubmitted ? (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-[#A8E0A8]/80 bg-brand-success/75 px-4 py-3 text-sm text-brand-ink">
                      Password reset instructions for{' '}
                      <span className="font-semibold">{email}</span> have been simulated locally for
                      this MVP. No real email was sent.
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setResetSubmitted(false);
                        setTab('login');
                      }}
                      className="btn-primary w-full py-2.5"
                    >
                      Back to Log In
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleResetSubmit} className="space-y-4">
                    <p className="text-sm leading-relaxed text-brand-muted">
                      Enter the email linked to your TutorNear account and we’ll generate a reset
                      link. Reset delivery is simulated locally for this MVP.
                    </p>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-brand-muted">
                        Email
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className={inputClass}
                        required
                      />
                    </div>
                    <button type="submit" className="btn-primary w-full py-2.5">
                      Send Reset Instructions
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setTab('login');
                      }}
                      className="btn-secondary w-full py-2.5"
                    >
                      Back to Log In
                    </button>
                  </form>
                )}
              </div>
            ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {tab === 'signup' && (
                <>
                  {/* Role Picker */}
                  <div>
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-brand-muted">
                      I am joining as
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRole('parent_student')}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all ${
                          role === 'parent_student'
                            ? 'border-brand-gold bg-[#EAD8BC]/35 text-brand-ink'
                            : 'border-[#E7E1D7] bg-[#FFFAF4] text-brand-muted hover:text-brand-ink'
                        }`}
                      >
                        <Users className="h-4 w-4 shrink-0 text-brand-gold" />
                        <span>Parent / Student</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole('tutor')}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all ${
                          role === 'tutor'
                            ? 'border-brand-gold bg-[#EAD8BC]/35 text-brand-ink'
                            : 'border-[#E7E1D7] bg-[#FFFAF4] text-brand-muted hover:text-brand-ink'
                        }`}
                      >
                        <GraduationCap className="h-4 w-4 shrink-0 text-brand-gold" />
                        <span>Tutor / Centre</span>
                      </button>
                    </div>
                  </div>

                  {role === 'tutor' && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-brand-muted">
                          Provider Type
                        </label>
                        <select
                          value={providerType}
                          onChange={(e) =>
                            setProviderType(e.target.value as 'individual' | 'coaching_centre')
                          }
                          className={inputClass}
                        >
                          <option value="individual">Individual Tutor</option>
                          <option value="coaching_centre">Coaching Centre</option>
                        </select>
                      </div>
                      {providerType === 'coaching_centre' && (
                        <div>
                          <label className="mb-1 block text-xs font-medium text-brand-muted">
                            Centre Name
                          </label>
                          <input
                            type="text"
                            value={centreName}
                            onChange={(e) => setCentreName(e.target.value)}
                            placeholder="e.g. Vidya Academy"
                            className={inputClass}
                            required
                          />
                        </div>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="mb-1 block text-xs font-medium text-brand-muted">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className={inputClass}
                      required
                    />
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-brand-muted">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label className="block text-xs font-medium text-brand-muted">Password</label>
                  {tab === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setResetSubmitted(false);
                        setTab('forgot');
                      }}
                      className="text-xs font-medium text-brand-gold transition-colors hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={tab === 'signup' ? 'Minimum 6 characters' : 'Your password'}
                  minLength={tab === 'signup' ? 6 : undefined}
                  className={inputClass}
                  required
                />
              </div>

              {error && (
                <p className="rounded-xl border border-[#E2B5B3] bg-brand-warning/70 px-3.5 py-2 text-xs font-medium text-brand-ink">
                  {error}
                </p>
              )}

              <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
                {submitting
                  ? 'Please wait…'
                  : tab === 'login'
                    ? 'Log In'
                    : 'Create Account'}
              </button>
            </form>
            )}

            {tab === 'login' && (
              <div className="mt-5 border-t border-[#E7E1D7]/80 pt-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-brand-muted">
                  Quick demo fill
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {DEMO_ACCOUNTS.map((demo) => (
                    <button
                      key={demo.label}
                      type="button"
                      onClick={() => {
                        setEmail(demo.email);
                        setPassword(demo.pass);
                        setError(null);
                      }}
                      className="rounded-full border border-[#E7E1D7] bg-[#FFFAF4] px-2.5 py-1 text-xs font-medium text-brand-ink transition-colors hover:border-[#B8860B]/50 hover:bg-[#EAD8BC]/35"
                    >
                      {demo.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
