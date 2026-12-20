import { AlertTriangle, ArrowLeft, FileText, MessageSquareLock, Scale, ShieldCheck, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

const TERMS_SECTIONS = [
  {
    title: 'Strict In-App Communication',
    icon: MessageSquareLock,
    body: 'All initial enquiries, demo scheduling, and messages must stay strictly inside TutorNear’s in-app messaging system. Bypassing the platform or spamming users can lead to account suspension.',
  },
  {
    title: 'Accurate Listing Details',
    icon: FileText,
    body: 'Tutors and coaching centres must keep their Bhopal locality, subjects, classes (1–12), boards, fees, fee unit (monthly or hourly), teaching mode, and availability status accurate and up to date.',
  },
  {
    title: 'Verified Reviews Only',
    icon: Star,
    body: 'Reviews can only be submitted after a completed enquiry and must be honest and respectful. Each completed enquiry allows one review. Spam, harassment, or fake listings may be reported and removed.',
  },
  {
    title: 'Platform Role Disclaimer',
    icon: Scale,
    body: 'TutorNear connects families and educators and verifies submitted documents, while final fee agreements, attendance, and learning outcomes remain between the parent/student and the tutor.',
  },
];

export default function TermsOfUsePage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-muted transition-colors hover:text-brand-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>

      <div className="mx-auto mt-6 max-w-3xl">
        <span className="badge-beige">
          <FileText className="h-3.5 w-3.5 text-brand-gold" />
          Trust & Safety Rules
        </span>

        <h1 className="mt-4 font-heading text-3xl font-bold tracking-[-0.03em] text-brand-ink sm:text-4xl">
          Terms of Use
        </h1>
        <p className="mt-3 text-base leading-relaxed text-brand-muted">
          Clear, practical rules designed to keep TutorNear honest, safe, and trustworthy for
          families and educators across Bhopal.
        </p>

        {/* Highlighted Authentic Documents & Format Card */}
        <section className="relative mt-8 overflow-hidden rounded-2xl border border-[#DFC9A6] bg-[#EAD8BC]/25 p-6 shadow-[0_8px_30px_rgba(26,26,26,0.04)] sm:p-7">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-1 bg-brand-gold"
          />
          <div className="flex items-start gap-3.5 pl-1">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DFC9A6] bg-white/90 text-brand-gold">
              <AlertTriangle className="h-[18px] w-[18px]" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-gold">
                Mandatory Verification Standard
              </p>
              <h2 className="mt-1 font-heading text-lg font-bold tracking-[-0.02em] text-brand-ink">
                Authentic Documents & Format
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-brand-ink/85 sm:text-[15px]">
                Individual tutors and coaching centres applying to TutorNear must submit real,
                unaltered, valid documents in the exact format requested (e.g., clear, legible{' '}
                <span className="font-semibold text-brand-ink">PDF, JPG, or PNG</span> files
                matching the applicant’s real name and credentials). Fake, expired, borrowed, edited,
                or improperly formatted documents result in immediate rejection, loss of the{' '}
                <span className="font-semibold text-brand-ink">Verified</span> badge, or permanent
                account suspension.
              </p>
            </div>
          </div>
        </section>

        {/* Remaining Rules */}
        <div className="mt-5 space-y-4">
          {TERMS_SECTIONS.map(({ title, body, icon: Icon }) => (
            <section key={title} className="card-surface p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E7E1D7] bg-[#FFFAF4] text-brand-gold">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <h2 className="font-heading text-lg font-bold tracking-[-0.02em] text-brand-ink">
                  {title}
                </h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-brand-muted sm:text-[15px]">
                {body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-between gap-4 rounded-2xl border border-[#E7E1D7]/80 bg-[#FFFAF4] px-5 py-4 text-xs text-brand-muted">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-brand-gold" />
            Also read how we protect uploaded documents and personal details.
          </span>
          <Link to="/privacy" className="shrink-0 font-semibold text-brand-gold hover:underline">
            Privacy Policy →
          </Link>
        </div>
      </div>
    </div>
  );
}
