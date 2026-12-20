import { ArrowRight, Building2, Check, CheckCircle2, Clock, MapPin, Scale, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { TutorSummary } from '../types/tutor';
import {
  formatAvailability,
  formatClassRange,
  formatFee,
  formatProviderType,
  formatTeachingMode,
} from '../utils/format';

interface TutorCardProps {
  tutor: TutorSummary;
  isCompared?: boolean;
  compareDisabled?: boolean;
  onToggleCompare?: (tutor: TutorSummary) => void;
}

export default function TutorCard({
  tutor,
  isCompared = false,
  compareDisabled = false,
  onToggleCompare,
}: TutorCardProps) {
  const availability = formatAvailability(tutor.availability_status);
  const isVerified = tutor.verification_status === 'verified';
  const isPending = tutor.verification_status === 'pending';

  return (
    <article className="card-interactive card-gold-sheen flex h-full flex-col p-5 sm:p-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#DFC9A6] bg-gradient-to-br from-[#FFFAF4] to-[#EAD8BC]/70 font-heading text-sm font-bold text-brand-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
            {tutor.initials}
          </div>
          <div className="min-w-0">
            <Link
              to={`/tutors/${tutor.id}`}
              className="block truncate font-heading text-base font-bold tracking-[-0.02em] text-brand-ink transition-colors hover:text-brand-gold"
            >
              {tutor.display_name}
            </Link>
            <p className="truncate text-xs text-brand-muted">
              {tutor.provider_type === 'coaching_centre'
                ? `${formatProviderType(tutor.provider_type)} · ${tutor.full_name}`
                : tutor.current_profession || formatProviderType(tutor.provider_type)}
            </p>
          </div>
        </div>

        {isVerified ? (
          <span className="badge-verified shrink-0">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Verified
          </span>
        ) : isPending ? (
          <span className="badge-beige shrink-0">
            <Clock className="h-3.5 w-3.5" />
            Pending
          </span>
        ) : null}
      </div>

      {/* Meta Badges */}
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFAF4] px-2.5 py-1 font-medium text-brand-ink ring-1 ring-[#E7E1D7]">
          <Star className="h-3.5 w-3.5 fill-[#B8860B] text-[#B8860B]" />
          {tutor.average_rating !== null ? tutor.average_rating.toFixed(1) : 'New'}
          {tutor.review_count > 0 && <span className="text-brand-muted">({tutor.review_count})</span>}
        </span>
        {tutor.locality && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFAF4] px-2.5 py-1 text-brand-muted ring-1 ring-[#E7E1D7]">
            <MapPin className="h-3.5 w-3.5 text-brand-gold" />
            {tutor.locality.name}
          </span>
        )}
        {tutor.provider_type === 'coaching_centre' && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFAF4] px-2.5 py-1 text-brand-muted ring-1 ring-[#E7E1D7]">
            <Building2 className="h-3 w-3 text-brand-gold" />
            Centre
          </span>
        )}
        {tutor.offers_free_demo && (
          <span className="badge-beige py-0.5 text-[11px]">
            Free Demo
          </span>
        )}
      </div>

      {/* Chips */}
      <div className="mt-3.5 flex flex-wrap gap-1.5">
        <span className="rounded-lg border border-[#DFC9A6]/80 bg-[#EAD8BC]/35 px-2.5 py-1 text-xs font-medium text-brand-ink">
          {formatClassRange(tutor.class_levels)}
        </span>
        {tutor.boards.slice(0, 2).map((board) => (
          <span
            key={board.id}
            className="rounded-lg border border-[#E7E1D7]/90 bg-[#F8F6F1]/90 px-2.5 py-1 text-xs font-medium text-brand-ink/85"
          >
            {board.name}
          </span>
        ))}
        {tutor.subjects.slice(0, 3).map((subj) => (
          <span
            key={subj.id}
            className="rounded-lg border border-[#E7E1D7]/90 bg-white px-2.5 py-1 text-xs text-brand-muted"
          >
            {subj.name}
          </span>
        ))}
      </div>

      {/* Fee & Mode Box */}
      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-[#E7E1D7]/80 bg-[#FFFAF4]/80 p-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-muted">Fee</p>
          <p className="mt-0.5 font-heading text-sm font-bold text-brand-ink">
            {formatFee(tutor.fee_amount, tutor.fee_unit)}
          </p>
        </div>
        <div className="border-l border-[#E7E1D7]/90 pl-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-muted">
            Mode
          </p>
          <p className="mt-0.5 text-xs font-medium text-brand-ink">
            {formatTeachingMode(tutor.teaching_mode)}
          </p>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-muted">
          <span className={`h-2 w-2 rounded-full ${availability.dotClass}`} />
          {availability.label}
        </span>

        <div className="flex items-center gap-2">
          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(tutor)}
              disabled={!isCompared && compareDisabled}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                isCompared
                  ? 'border-brand-gold bg-[#EAD8BC]/55 text-brand-ink'
                  : 'border-[#E7E1D7] bg-white text-brand-muted hover:border-[#B8860B]/40 hover:text-brand-ink disabled:cursor-not-allowed disabled:opacity-45'
              }`}
              title={!isCompared && compareDisabled ? 'You can compare up to 3 tutors' : 'Compare tutor'}
            >
              {isCompared ? <Check className="h-3 w-3 text-brand-gold" /> : <Scale className="h-3 w-3" />}
              <span>{isCompared ? 'Added' : 'Compare'}</span>
            </button>
          )}
          <Link
            to={`/tutors/${tutor.id}`}
            className="inline-flex items-center gap-1 rounded-lg bg-brand-ink px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800"
          >
            Profile
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </article>
  );
}
