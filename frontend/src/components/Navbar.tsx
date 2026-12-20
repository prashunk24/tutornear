import { AnimatePresence, motion } from 'framer-motion';
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthPlaceholderModal from './AuthPlaceholderModal';

const NAV_ITEMS = [
  { label: 'Find Tutors', to: '/tutors' },
  { label: 'How It Works', to: '/#how-it-works' },
  { label: 'For Tutors', to: '/tutor/dashboard' },
];

export default function Navbar() {
  const { user, logout, dashboardPath, authModal, openAuthModal, closeAuthModal } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-brand-ink' : 'text-brand-muted hover:text-brand-ink'
    }`;

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E7E1D7]/80 bg-[#FFFAF4]/75 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_4px_24px_-12px_rgba(26,26,26,0.08)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent"
        />
        <div className="container-page flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex shrink-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
            onClick={() => setMobileOpen(false)}
          >
            <img
              src="/logo-tutornear.png"
              alt="TutorNear — Find · Learn · Grow"
              className="h-9 w-auto select-none object-contain sm:h-10"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
            {NAV_ITEMS.map((item) =>
              item.to.includes('#') ? (
                <a
                  key={item.label}
                  href={item.to}
                  className="text-sm font-medium text-brand-muted transition-colors hover:text-brand-ink"
                >
                  {item.label}
                </a>
              ) : (
                <NavLink key={item.label} to={item.to} className={linkClass}>
                  {item.label}
                </NavLink>
              ),
            )}
          </nav>

          {/* Desktop Auth Actions */}
          <div className="hidden items-center gap-2.5 md:flex">
            {user ? (
              <>
                <Link to={dashboardPath} className="btn-secondary gap-1.5 py-2 text-xs">
                  <LayoutDashboard className="h-3.5 w-3.5 text-brand-gold" />
                  <span className="max-w-[140px] truncate">{user.full_name}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="btn-primary gap-1.5 py-2 text-xs"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Log Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="btn-secondary py-2"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="btn-primary py-2"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-brand-border bg-brand-surface text-brand-ink transition-colors hover:bg-brand-hover md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="overflow-hidden border-t border-brand-border bg-brand-surface md:hidden"
            >
              <nav className="container-page flex flex-col gap-1 py-4" aria-label="Mobile">
                {NAV_ITEMS.map((item) =>
                  item.to.includes('#') ? (
                    <a
                      key={item.label}
                      href={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2.5 text-sm font-medium text-brand-muted transition-colors hover:bg-brand-hover hover:text-brand-ink"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <NavLink
                      key={item.label}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-brand-hover text-brand-ink'
                            : 'text-brand-muted hover:bg-brand-hover hover:text-brand-ink'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ),
                )}

                {user ? (
                  <div className="mt-3 space-y-2 border-t border-brand-border pt-4">
                    <Link
                      to={dashboardPath}
                      onClick={() => setMobileOpen(false)}
                      className="btn-secondary w-full gap-2"
                    >
                      <LayoutDashboard className="h-4 w-4 text-brand-gold" />
                      {user.full_name} · Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="btn-primary w-full gap-2"
                    >
                      <LogOut className="h-4 w-4" />
                      Log Out
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-brand-border pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        openAuthModal('login');
                      }}
                      className="btn-secondary w-full"
                    >
                      Log In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        openAuthModal('signup');
                      }}
                      className="btn-primary w-full"
                    >
                      Sign Up
                    </button>
                  </div>
                )}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AuthPlaceholderModal
        mode={authModal.mode}
        contextNote={authModal.contextNote}
        onClose={closeAuthModal}
      />
    </>
  );
}
