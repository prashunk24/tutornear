import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-[#E7E1D7]/80 bg-[#FFFAF4]/90">
      <div className="container-page flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link to="/" className="inline-block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold">
            <img
              src="/logo-tutornear.png"
              alt="TutorNear — Find · Learn · Grow"
              className="h-9 w-auto select-none object-contain"
            />
          </Link>
          <p className="mt-2 text-sm text-brand-muted">
            Trust-first, hyper-local tutor discovery for Classes 1–12 in Bhopal, Madhya Pradesh.
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-brand-muted" aria-label="Footer">
          <Link to="/tutors" className="transition-colors hover:text-brand-ink">
            Find Tutors
          </Link>
          <Link to="/dashboard" className="transition-colors hover:text-brand-ink">
            Parent Dashboard
          </Link>
          <Link to="/tutor/dashboard" className="transition-colors hover:text-brand-ink">
            Tutor Dashboard
          </Link>
          <Link to="/admin-panel" className="transition-colors hover:text-brand-ink">
            Admin Panel
          </Link>
          <Link to="/privacy" className="transition-colors hover:text-brand-ink">
            Privacy Policy
          </Link>
          <Link to="/terms" className="transition-colors hover:text-brand-ink">
            Terms of Use
          </Link>
        </nav>
      </div>
    </footer>
  );
}
