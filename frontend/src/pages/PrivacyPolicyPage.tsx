import { ArrowLeft, Ban, DatabaseZap, Lock, MapPin, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const PRIVACY_SECTIONS = [
  {
    title: 'Purpose & Retention',
    icon: DatabaseZap,
    body: 'Verification documents are used solely to verify identity and credentials and can be deleted upon account removal (unless retained for fraud/safety review or legal compliance).',
  },
  {
    title: 'Exact Address & Contact Protection',
    icon: MapPin,
    body: 'Public profiles show only the approximate Bhopal locality (e.g., Arera Colony, MP Nagar); exact street addresses stay private until an enquiry is accepted, and all messaging stays inside TutorNear.',
  },
  {
    title: 'No Third-Party Selling',
    icon: Ban,
    body: 'TutorNear does not sell parent, student, or tutor contact details to third-party advertisers, marketers, or coaching spam lists.',
  },
];

export default function PrivacyPolicyPage() {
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
        <span className="badge-verified">
          <ShieldCheck className="h-3.5 w-3.5" />
          Trust & Privacy
        </span>

        <h1 className="mt-4 font-heading text-3xl font-bold tracking-[-0.03em] text-brand-ink sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-3 text-base leading-relaxed text-brand-muted">
          A plain-language overview of how TutorNear safeguards parent, student, and educator
          information across Bhopal.
        </p>

        {/* Highlighted Private Verification Vault Card */}
        <section className="relative mt-8 overflow-hidden rounded-2xl border border-[#DFC9A6] bg-[#EAD8BC]/25 p-6 shadow-[0_8px_30px_rgba(26,26,26,0.04)] sm:p-7">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-1 bg-brand-gold"
          />
          <div className="flex items-start gap-3.5 pl-1">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DFC9A6] bg-white/90 text-brand-gold">
              <Lock className="h-[18px] w-[18px]" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-gold">
                Confidential Handling
              </p>
              <h2 className="mt-1 font-heading text-lg font-bold tracking-[-0.02em] text-brand-ink">
                Private Verification Vault
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-brand-ink/85 sm:text-[15px]">
                Uploaded IDs, degree certificates, and coaching centre registration proofs are
                strictly confidential and viewable{' '}
                <span className="font-semibold text-brand-ink">only</span> by authorized TutorNear
                admins for verification — never shown publicly on tutor profiles or shared with
                parents or students.
              </p>
            </div>
          </div>
        </section>

        {/* Remaining Privacy Principles */}
        <div className="mt-5 space-y-4">
          {PRIVACY_SECTIONS.map(({ title, body, icon: Icon }) => (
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
          <span>
            Want to review the rules for authentic documents and in-app messaging?
          </span>
          <Link to="/terms" className="shrink-0 font-semibold text-brand-gold hover:underline">
            Terms of Use →
          </Link>
        </div>
      </div>
    </div>
  );
}
