import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  Bookmark,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  MessageSquare,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AuthPlaceholderModal from '../components/AuthPlaceholderModal';
import { useAuth } from '../context/AuthContext';
import {
  ApiError,
  createEnquiry,
  fetchSavedTutors,
  fetchTutorDetail,
  toggleSavedTutor,
} from '../services/api';
import type { TutorDetail } from '../types/tutor';
import {
  formatAvailability,
  formatClassRange,
  formatFee,
  formatProviderType,
  formatTeachingMode,
} from '../utils/format';

export default function TutorProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [tutor, setTutor] = useState<TutorDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isSaved, setIsSaved] = useState(false);
  const [savingBookmark, setSavingBookmark] = useState(false);

  const [authModalMode, setAuthModalMode] = useState<'enquiry' | 'login' | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enqClass, setEnqClass] = useState('');
  const [enqSubject, setEnqSubject] = useState('');
  const [enqBoard, setEnqBoard] = useState('');
  const [enqMode, setEnqMode] = useState('home');
  const [enqMessage, setEnqMessage] = useState('');
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);
  const [enquirySent, setEnquirySent] = useState(false);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError(null);

    fetchTutorDetail(id)
      .then((data) => {
        if (!active) return;
        setTutor(data);
        setEnqClass(data.class_levels[0]?.slug || '');
        setEnqSubject(data.subjects[0]?.slug || '');
        setEnqBoard(data.boards[0]?.slug || '');
        setEnqMode(data.teaching_mode === 'classroom' ? 'classroom' : 'home');
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 404) {
          setError('Tutor profile not found.');
        } else {
          setError('Could not load this profile. Please ensure the backend server is running.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  // Check if saved when authenticated
  useEffect(() => {
    if (!user || !tutor) {
      setIsSaved(false);
      return;
    }
    let active = true;
    fetchSavedTutors()
      .then((list) => {
        if (active) setIsSaved(list.some((item) => item.id === tutor.id));
      })
      .catch(() => {
        // ignore
      });
    return () => {
      active = false;
    };
  }, [user, tutor]);

  const handleToggleSave = async () => {
    if (!tutor) return;
    if (!user) {
      setAuthModalMode('login');
      return;
    }
    setSavingBookmark(true);
    try {
      const res = await toggleSavedTutor(tutor.id);
      setIsSaved(res.saved);
    } finally {
      setSavingBookmark(false);
    }
  };

  const handleEnquiryClick = (prefillMessage?: string) => {
    if (!user) {
      setAuthModalMode('enquiry');
      return;
    }
    if (user.role !== 'parent_student') {
      setEnquiryError('Switch to a Parent / Student account to send enquiries.');
      setEnquiryOpen(true);
      return;
    }
    setEnquiryError(null);
    setEnquirySent(false);
    if (prefillMessage !== undefined) {
      setEnqMessage(prefillMessage);
    }
    setEnquiryOpen(true);
  };

  const handleSubmitEnquiry = async (event: FormEvent) => {
    event.preventDefault();
    if (!tutor) return;
    setSubmittingEnquiry(true);
    setEnquiryError(null);
    try {
      await createEnquiry({
        tutor: tutor.id,
        class_level: enqClass,
        subject: enqSubject,
        board: enqBoard,
        preferred_mode: enqMode,
        message: enqMessage.trim(),
      });
      setEnquirySent(true);
      setEnqMessage('');
    } catch (err) {
      setEnquiryError(err instanceof Error ? err.message : 'Failed to send enquiry.');
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  if (loading) {
    return (
      <div className="container-page py-12 sm:py-16">
        <div className="h-5 w-36 animate-pulse rounded bg-[#E7E1D7]/70" />
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="card-surface h-96 animate-pulse p-8 lg:col-span-2" />
          <div className="card-surface h-64 animate-pulse p-6" />
        </div>
      </div>
    );
  }

  if (error || !tutor) {
    return (
      <div className="container-page py-16">
        <Link
          to="/tutors"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-muted hover:text-brand-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Find Tutors
        </Link>
        <div className="card-surface mt-6 p-12 text-center">
          <h1 className="font-heading text-2xl font-bold text-brand-ink">
            {error || 'Profile unavailable'}
          </h1>
          <Link to="/tutors" className="btn-primary mt-6">
            Browse all tutors
          </Link>
        </div>
      </div>
    );
  }

  const availability = formatAvailability(tutor.availability_status);
  const isVerified = tutor.verification_status === 'verified';
  const inputClass =
    'w-full rounded-xl border border-[#E7E1D7] bg-[#FFFAF4] px-3 py-2 text-sm text-brand-ink focus:border-[#B8860B] focus:bg-white focus:outline-none';

  return (
    <div className="container-page py-10 sm:py-14">
      <Link
        to="/tutors"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-muted transition-colors hover:text-brand-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Find Tutors
      </Link>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Main Profile Column */}
        <div className="space-y-6 lg:col-span-2">
          <section className="card-surface p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#DFC9A6] bg-gradient-to-br from-[#FFFAF4] to-[#EAD8BC]/75 font-heading text-xl font-bold text-brand-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                  {tutor.initials}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {isVerified ? (
                      <span className="badge-verified">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verified Profile
                      </span>
                    ) : (
                      <span className="badge-beige">
                        <Clock className="h-3.5 w-3.5" />
                        Verification Pending
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#E7E1D7] bg-[#FFFAF4] px-2.5 py-1 text-xs font-medium text-brand-muted">
                      {tutor.provider_type === 'coaching_centre' && (
                        <Building2 className="h-3 w-3 text-brand-gold" />
                      )}
                      {formatProviderType(tutor.provider_type)}
                    </span>
                    {tutor.offers_free_demo && (
                      <span className="badge-beige">
                        <Sparkles className="h-3 w-3 text-brand-gold" />
                        Free Demo
                      </span>
                    )}
                  </div>
                  <h1 className="mt-3 font-heading text-2xl font-bold tracking-[-0.03em] text-brand-ink sm:text-3xl">
                    {tutor.display_name}
                  </h1>
                  <p className="mt-1 text-sm text-brand-muted">
                    {tutor.provider_type === 'coaching_centre' && (
                      <span className="font-medium text-brand-ink">{tutor.full_name} · </span>
                    )}
                    {tutor.current_profession}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 rounded-full border border-[#E7E1D7] bg-[#FFFAF4] px-3.5 py-2 text-sm font-semibold text-brand-ink">
                <Star className="h-4 w-4 fill-[#B8860B] text-[#B8860B]" />
                {tutor.average_rating !== null ? tutor.average_rating.toFixed(1) : 'New'}
                <span className="text-xs font-normal text-brand-muted">
                  ({tutor.review_count} {tutor.review_count === 1 ? 'review' : 'reviews'})
                </span>
              </div>
            </div>

            <div className="mt-6 grid gap-3 border-t border-[#E7E1D7]/80 pt-6 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 rounded-xl border border-[#E7E1D7]/80 bg-[#FFFAF4] p-3.5">
                <Award className="h-4 w-4 shrink-0 text-brand-gold" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-muted">
                    Experience
                  </p>
                  <p className="text-sm font-semibold text-brand-ink">
                    {tutor.experience_years} years
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-[#E7E1D7]/80 bg-[#FFFAF4] p-3.5">
                <MapPin className="h-4 w-4 shrink-0 text-brand-gold" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-muted">
                    Approx. Locality
                  </p>
                  <p className="text-sm font-semibold text-brand-ink">
                    {tutor.locality ? `${tutor.locality.name}, ${tutor.locality.city}` : 'TBD'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-[#E7E1D7]/80 bg-[#FFFAF4] p-3.5">
                <CalendarClock className="h-4 w-4 shrink-0 text-brand-gold" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-muted">
                    Classes
                  </p>
                  <p className="text-sm font-semibold text-brand-ink">
                    {formatClassRange(tutor.class_levels)}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="font-heading text-lg font-semibold text-brand-ink">About</h2>
              <p className="mt-2 text-sm leading-relaxed text-brand-muted sm:text-[15px]">
                {tutor.bio || 'No biography added yet.'}
              </p>
            </div>

            <div className="mt-6 grid gap-5 border-t border-[#E7E1D7]/80 pt-6 sm:grid-cols-2">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Subjects Taught
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {tutor.subjects.map((subj) => (
                    <span
                      key={subj.id}
                      className="rounded-lg border border-[#E7E1D7] bg-[#F8F6F1] px-2.5 py-1 text-xs font-medium text-brand-ink"
                    >
                      {subj.name}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Boards Covered
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {tutor.boards.map((board) => (
                    <span
                      key={board.id}
                      className="rounded-lg border border-[#DFC9A6] bg-[#EAD8BC]/35 px-2.5 py-1 text-xs font-medium text-brand-ink"
                    >
                      {board.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Class Levels
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {tutor.class_levels.map((cl) => (
                    <span
                      key={cl.id}
                      className="rounded-lg border border-[#E7E1D7] bg-white px-2.5 py-1 text-xs font-medium text-brand-ink"
                    >
                      {cl.name}
                    </span>
                  ))}
                </div>
              </div>

              {tutor.batch_timings && (
                <div className="sm:col-span-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                    Schedule / Batch Timings
                  </h3>
                  <p className="mt-2 rounded-xl border border-[#E7E1D7]/80 bg-[#FFFAF4] px-4 py-3 text-sm text-brand-ink">
                    {tutor.batch_timings}
                  </p>
                </div>
              )}
            </div>
          </section>

          <section className="card-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-xl font-bold text-brand-ink">
                Parent & Student Reviews
              </h2>
              <span className="text-xs font-medium text-brand-muted">
                Verified via completed enquiries
              </span>
            </div>

            {tutor.reviews.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-[#E7E1D7] bg-[#FFFAF4] p-8 text-center text-sm text-brand-muted">
                No verified reviews yet for this tutor.
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {tutor.reviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-xl border border-[#E7E1D7]/80 bg-[#FFFAF4]/80 p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-heading text-sm font-semibold text-brand-ink">
                          {review.reviewer_name}
                        </p>
                        <p className="text-xs text-brand-muted">
                          {[review.class_level, review.subject].filter(Boolean).join(' · ') ||
                            'Verified enquiry'}
                        </p>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`h-3.5 w-3.5 ${
                              idx < review.rating
                                ? 'fill-[#B8860B] text-[#B8860B]'
                                : 'text-[#E7E1D7]'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-brand-ink/85">
                      {review.comment}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sticky Enquiry & Save Sidebar */}
        <aside className="lg:col-span-1">
          <div className="card-surface sticky top-24 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold">
              Fee & Enquiry
            </p>
            <p className="mt-2 font-heading text-3xl font-bold tracking-[-0.03em] text-brand-ink">
              {formatFee(tutor.fee_amount, tutor.fee_unit)}
            </p>
            <p className="mt-1 text-sm text-brand-muted">
              {formatTeachingMode(tutor.teaching_mode)}
            </p>

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#E7E1D7]/80 bg-[#FFFAF4] px-3.5 py-2.5 text-xs font-medium text-brand-ink">
              <span className={`h-2 w-2 rounded-full ${availability.dotClass}`} />
              {availability.label}
            </div>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={() => handleEnquiryClick()}
                className="btn-primary w-full gap-2 py-3"
              >
                <MessageSquare className="h-4 w-4" />
                Send Enquiry
              </button>
              {tutor.offers_free_demo && (
                <button
                  type="button"
                  onClick={() =>
                    handleEnquiryClick('Hi, I would like to request a free demo class for...')
                  }
                  className="btn-secondary w-full gap-2 border-[#DFC9A6] bg-[#EAD8BC]/30 py-2.5 hover:bg-[#EAD8BC]/55"
                >
                  <Sparkles className="h-4 w-4 text-brand-gold" />
                  Request Free Demo
                </button>
              )}
              <button
                type="button"
                disabled={savingBookmark}
                onClick={() => void handleToggleSave()}
                className={`btn-secondary w-full gap-2 py-2.5 ${
                  isSaved ? 'border-brand-gold bg-[#EAD8BC]/40 text-brand-ink' : ''
                }`}
              >
                <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#B8860B] text-[#B8860B]' : ''}`} />
                {isSaved ? 'Saved to Shortlist' : 'Save Tutor'}
              </button>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#E7E1D7]/70 bg-[#FFFAF4]/80 px-3 py-2.5 text-[11px] leading-relaxed text-brand-muted">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-gold" />
              <p>
                All messaging stays inside TutorNear. Exact street addresses are kept private until
                an enquiry is accepted.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Send Enquiry Modal (Authenticated Parent/Student) */}
      <AnimatePresence>
        {enquiryOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-brand-ink/40 p-4 backdrop-blur-[2px]"
            onClick={() => setEnquiryOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-[#E7E1D7] bg-white p-6 shadow-elevated"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-gold">
                    Direct Enquiry
                  </p>
                  <h2 className="mt-1 font-heading text-xl font-bold text-brand-ink">
                    Message {tutor.display_name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setEnquiryOpen(false)}
                  className="rounded-lg p-1 text-brand-muted hover:bg-[#F8F6F1]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {enquirySent ? (
                <div className="mt-6 space-y-4 text-center">
                  <span className="badge-verified mx-auto">
                    <CheckCircle2 className="h-4 w-4" />
                    Enquiry sent!
                  </span>
                  <p className="text-sm text-brand-muted">
                    Track replies and status updates inside your Parent / Student Dashboard.
                  </p>
                  <div className="flex justify-center gap-2">
                    <Link to="/dashboard" className="btn-primary">
                      Open Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={() => setEnquiryOpen(false)}
                      className="btn-secondary"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitEnquiry} className="mt-5 space-y-3.5">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-brand-muted">
                        Class
                      </label>
                      <select
                        value={enqClass}
                        onChange={(e) => setEnqClass(e.target.value)}
                        className={inputClass}
                      >
                        {tutor.class_levels.map((cl) => (
                          <option key={cl.id} value={cl.slug}>
                            {cl.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-brand-muted">
                        Subject
                      </label>
                      <select
                        value={enqSubject}
                        onChange={(e) => setEnqSubject(e.target.value)}
                        className={inputClass}
                      >
                        {tutor.subjects.map((s) => (
                          <option key={s.id} value={s.slug}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-brand-muted">
                        Board
                      </label>
                      <select
                        value={enqBoard}
                        onChange={(e) => setEnqBoard(e.target.value)}
                        className={inputClass}
                      >
                        {tutor.boards.map((b) => (
                          <option key={b.id} value={b.slug}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-brand-muted">
                        Mode
                      </label>
                      <select
                        value={enqMode}
                        onChange={(e) => setEnqMode(e.target.value)}
                        className={inputClass}
                      >
                        <option value="home">Home Tuition</option>
                        <option value="classroom">Classroom</option>
                        <option value="both">Both</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-brand-muted">
                      Message
                    </label>
                    <textarea
                      rows={4}
                      value={enqMessage}
                      onChange={(e) => setEnqMessage(e.target.value)}
                      placeholder="Share your preferred timings, learning goals, and locality…"
                      className={inputClass}
                      required
                    />
                  </div>
                  {enquiryError && <p className="badge-warning">{enquiryError}</p>}
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEnquiryOpen(false)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingEnquiry || user?.role !== 'parent_student'}
                      className="btn-primary"
                    >
                      {submittingEnquiry ? 'Sending…' : 'Send Enquiry'}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AuthPlaceholderModal
        mode={authModalMode}
        tutorName={tutor.display_name}
        onClose={() => setAuthModalMode(null)}
        redirectOnSuccess={false}
      />
    </div>
  );
}
