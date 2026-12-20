import { Lock } from 'lucide-react';
import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types/auth';

interface RoleGuardProps {
  allowedRole: UserRole;
  title: string;
  children: ReactNode;
}

const ROLE_LABELS: Record<UserRole, string> = {
  parent_student: 'Parent / Student',
  tutor: 'Tutor / Coaching Centre',
  admin: 'Admin',
};

export default function RoleGuard({ allowedRole, title, children }: RoleGuardProps) {
  const { user, loading, openAuthModal, dashboardPath } = useAuth();

  if (loading) {
    return (
      <div className="container-page py-16">
        <div className="card-surface h-48 animate-pulse p-8" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container-page py-16 sm:py-20">
        <div className="card-surface mx-auto max-w-lg p-8 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DFC9A6] bg-[#EAD8BC]/40 text-brand-ink">
            <Lock className="h-5 w-5 text-brand-gold" />
          </div>
          <h1 className="mt-5 font-heading text-2xl font-bold tracking-[-0.03em] text-brand-ink">
            Sign in to access {title}
          </h1>
          <p className="mt-2 text-sm text-brand-muted">
            This workspace requires a{' '}
            <span className="font-semibold text-brand-ink">{ROLE_LABELS[allowedRole]}</span>{' '}
            account.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => openAuthModal('login', `Log in with a ${ROLE_LABELS[allowedRole]} account to open ${title}.`)}
              className="btn-primary px-5"
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('signup')}
              className="btn-secondary px-5"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (user.role !== allowedRole) {
    return (
      <div className="container-page py-16 sm:py-20">
        <div className="card-surface mx-auto max-w-lg p-8 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E2B5B3] bg-brand-warning/70 text-brand-ink">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-5 font-heading text-2xl font-bold tracking-[-0.03em] text-brand-ink">
            Role mismatch
          </h1>
          <p className="mt-2 text-sm text-brand-muted">
            You’re signed in as <span className="font-semibold text-brand-ink">{ROLE_LABELS[user.role]}</span>.{' '}
            {title} is restricted to{' '}
            <span className="font-semibold text-brand-ink">{ROLE_LABELS[allowedRole]}</span> accounts.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to={dashboardPath} className="btn-primary px-5">
              Go to my Dashboard
            </Link>
            <Link to="/tutors" className="btn-secondary px-5">
              Browse Tutors
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
