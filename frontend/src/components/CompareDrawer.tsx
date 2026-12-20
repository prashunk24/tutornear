import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Scale, Star, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { TutorSummary } from '../types/tutor';
import {
  formatAvailability,
  formatClassRange,
  formatFee,
  formatProviderType,
  formatTeachingMode,
} from '../utils/format';

interface CompareDrawerProps {
  tutors: TutorSummary[];
  onRemove: (id: number) => void;
  onClear: () => void;
}

export default function CompareDrawer({ tutors, onRemove, onClear }: CompareDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (tutors.length === 0) return null;

  return (
    <>
      {/* Floating Sticky Compare Bar */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DFC9A6] bg-[#FFFAF4]/95 px-4 py-3 shadow-[0_20px_50px_-12px_rgba(26,26,26,0.2)] backdrop-blur-xl">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-ink text-white">
              <Scale className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-brand-ink">
                Compare ({tutors.length}/3)
              </p>
              <div className="mt-0.5 flex flex-wrap gap-1.5">
                {tutors.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onRemove(t.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E7E1D7] bg-white px-2 py-0.5 text-[11px] font-medium text-brand-ink hover:border-rose-300"
                  >
                    <span className="max-w-[90px] truncate">{t.display_name}</span>
                    <X className="h-2.5 w-2.5 text-brand-muted" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClear}
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-brand-muted hover:text-brand-ink"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="btn-primary gap-1.5 px-3.5 py-2 text-xs"
            >
              Compare Side by Side
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Slide-up Side-by-Side Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-brand-ink/40 p-0 sm:items-center sm:p-6"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Compare tutors side by side"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] w-full max-w-5xl overflow-y-auto rounded-t-3xl border border-[#E7E1D7] bg-[#FFFAF4] p-6 shadow-elevated sm:rounded-3xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#E7E1D7] pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold">
                    Side-by-Side Comparison
                  </p>
                  <h2 className="mt-1 font-heading text-2xl font-bold tracking-[-0.03em] text-brand-ink">
                    Comparing {tutors.length} {tutors.length === 1 ? 'Tutor' : 'Tutors'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close comparison drawer"
                  className="rounded-xl border border-[#E7E1D7] bg-white p-2 text-brand-muted hover:text-brand-ink"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[640px] border-separate border-spacing-x-3 border-spacing-y-0 text-left text-sm">
                  <thead>
                    <tr>
                      <th className="w-36 pb-4 text-xs font-semibold uppercase tracking-wider text-brand-muted">
                        Attribute
                      </th>
                      {tutors.map((tutor) => (
                        <th key={tutor.id} className="w-60 pb-4 align-top">
                          <div className="rounded-2xl border border-[#E7E1D7] bg-white p-4">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DFC9A6] bg-[#EAD8BC]/40 font-heading text-sm font-bold text-brand-ink">
                                {tutor.initials}
                              </div>
                              <button
                                type="button"
                                onClick={() => onRemove(tutor.id)}
                                aria-label={`Remove ${tutor.display_name}`}
                                className="rounded-lg p-1 text-brand-muted hover:bg-[#F8F6F1] hover:text-brand-ink"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <p className="mt-3 font-heading text-base font-bold text-brand-ink">
                              {tutor.display_name}
                            </p>
                            <p className="text-xs font-normal text-brand-muted">
                              {formatProviderType(tutor.provider_type)}
                            </p>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E1D7]/70">
                    {[
                      {
                        label: 'Verification',
                        render: (t: TutorSummary) =>
                          t.verification_status === 'verified' ? (
                            <span className="badge-verified">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Verified
                            </span>
                          ) : (
                            <span className="badge-beige">Pending</span>
                          ),
                      },
                      {
                        label: 'Rating',
                        render: (t: TutorSummary) => (
                          <span className="inline-flex items-center gap-1 font-medium text-brand-ink">
                            <Star className="h-3.5 w-3.5 fill-[#B8860B] text-[#B8860B]" />
                            {t.average_rating !== null ? t.average_rating.toFixed(1) : 'New'}{' '}
                            <span className="text-xs text-brand-muted">({t.review_count})</span>
                          </span>
                        ),
                      },
                      {
                        label: 'Fee',
                        render: (t: TutorSummary) => (
                          <span className="font-heading font-bold text-brand-ink">
                            {formatFee(t.fee_amount, t.fee_unit)}
                          </span>
                        ),
                      },
                      {
                        label: 'Teaching Mode',
                        render: (t: TutorSummary) => formatTeachingMode(t.teaching_mode),
                      },
                      {
                        label: 'Locality',
                        render: (t: TutorSummary) => t.locality?.name || '—',
                      },
                      {
                        label: 'Experience',
                        render: (t: TutorSummary) => `${t.experience_years} yrs`,
                      },
                      {
                        label: 'Classes',
                        render: (t: TutorSummary) => formatClassRange(t.class_levels),
                      },
                      {
                        label: 'Boards',
                        render: (t: TutorSummary) => t.boards.map((b) => b.name).join(', ') || '—',
                      },
                      {
                        label: 'Subjects',
                        render: (t: TutorSummary) => t.subjects.map((s) => s.name).join(', ') || '—',
                      },
                      {
                        label: 'Availability',
                        render: (t: TutorSummary) => {
                          const av = formatAvailability(t.availability_status);
                          return (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                              <span className={`h-2 w-2 rounded-full ${av.dotClass}`} />
                              {av.label}
                            </span>
                          );
                        },
                      },
                      {
                        label: '',
                        render: (t: TutorSummary) => (
                          <Link
                            to={`/tutors/${t.id}`}
                            onClick={() => setIsOpen(false)}
                            className="btn-primary w-full py-2 text-xs"
                          >
                            View Full Profile
                          </Link>
                        ),
                      },
                    ].map((row) => (
                      <tr key={row.label || 'cta'}>
                        <td className="py-3.5 text-xs font-semibold uppercase tracking-wider text-brand-muted">
                          {row.label}
                        </td>
                        {tutors.map((tutor) => (
                          <td key={tutor.id} className="bg-white/60 px-4 py-3.5 text-brand-ink">
                            {row.render(tutor)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
