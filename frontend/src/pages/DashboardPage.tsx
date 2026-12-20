import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  CheckCircle2,
  MessageSquare,
  Send,
  Star,
  User as UserIcon,
  X,
} from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import RoleGuard from '../components/RoleGuard';
import TutorCard from '../components/TutorCard';
import { useAuth } from '../context/AuthContext';
import {
  fetchEnquiries,
  fetchSavedTutors,
  sendEnquiryMessage,
  submitEnquiryReview,
  toggleSavedTutor,
  updateMe,
} from '../services/api';
import type { Enquiry, EnquiryStatus, SavedTutorItem } from '../types/auth';

function statusBadge(status: EnquiryStatus) {
  switch (status) {
    case 'accepted':
    case 'completed':
      return 'badge-verified';
    case 'declined':
    case 'cancelled':
      return 'badge-warning';
    default:
      return 'badge-beige';
  }
}

function ParentDashboardContent() {
  const { user, refreshUser } = useAuth();
  const [tab, setTab] = useState<'enquiries' | 'saved' | 'defaults'>('enquiries');

  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [savedTutors, setSavedTutors] = useState<SavedTutorItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeEnquiryId, setActiveEnquiryId] = useState<number | null>(null);
  const [messageBody, setMessageBody] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  const [reviewTarget, setReviewTarget] = useState<Enquiry | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [defaultName, setDefaultName] = useState(user?.full_name || '');
  const [defaultClass, setDefaultClass] = useState(user?.default_class || '');
  const [defaultBoard, setDefaultBoard] = useState(user?.default_board || '');
  const [defaultLocality, setDefaultLocality] = useState(user?.default_locality || '');
  const [savingDefaults, setSavingDefaults] = useState(false);
  const [defaultsMessage, setDefaultsMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [enqData, savedData] = await Promise.all([fetchEnquiries(), fetchSavedTutors()]);
      setEnquiries(enqData);
      setSavedTutors(savedData);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const activeEnquiry = enquiries.find((e) => e.id === activeEnquiryId) || null;

  const handleSendMessage = async (event: FormEvent) => {
    event.preventDefault();
    if (!activeEnquiry || !messageBody.trim()) return;
    setSendingMsg(true);
    try {
      const msg = await sendEnquiryMessage(activeEnquiry.id, messageBody.trim());
      setEnquiries((prev) =>
        prev.map((e) => (e.id === activeEnquiry.id ? { ...e, messages: [...e.messages, msg] } : e)),
      );
      setMessageBody('');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleSubmitReview = async (event: FormEvent) => {
    event.preventDefault();
    if (!reviewTarget) return;
    setSubmittingReview(true);
    try {
      await submitEnquiryReview(reviewTarget.id, reviewRating, reviewComment.trim());
      setReviewTarget(null);
      setReviewComment('');
      setReviewRating(5);
      await loadData();
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleUnsave = async (tutorId: number) => {
    await toggleSavedTutor(tutorId);
    setSavedTutors((prev) => prev.filter((t) => t.id !== tutorId));
  };

  const handleSaveDefaults = async (event: FormEvent) => {
    event.preventDefault();
    setSavingDefaults(true);
    setDefaultsMessage(null);
    try {
      await updateMe({
        full_name: defaultName.trim(),
        default_class: defaultClass.trim(),
        default_board: defaultBoard.trim(),
        default_locality: defaultLocality.trim(),
      });
      await refreshUser();
      setDefaultsMessage('Preferences saved.');
    } finally {
      setSavingDefaults(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#E7E1D7] bg-[#FFFAF4] px-3.5 py-2.5 text-sm text-brand-ink focus:border-[#B8860B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EAD8BC]/60';

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold">
            Parent / Student Hub
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-[-0.03em] text-brand-ink">
            Welcome, {user?.full_name}
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Manage enquiries, message tutors, review completed sessions, and track your shortlist.
          </p>
        </div>

        <Link to="/tutors" className="btn-primary w-fit">
          Find New Tutors
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="card-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
            My Enquiries
          </p>
          <p className="mt-2 font-heading text-3xl font-bold text-brand-ink">{enquiries.length}</p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
            Saved Tutors
          </p>
          <p className="mt-2 font-heading text-3xl font-bold text-brand-ink">{savedTutors.length}</p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
            Ready to Review
          </p>
          <p className="mt-2 font-heading text-3xl font-bold text-brand-ink">
            {enquiries.filter((e) => e.status === 'completed' && !e.review).length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-[#E7E1D7]/80 pb-3">
        {[
          { key: 'enquiries' as const, label: 'My Enquiries', icon: MessageSquare },
          { key: 'saved' as const, label: 'Saved Tutors', icon: Bookmark },
          { key: 'defaults' as const, label: 'Learner Defaults', icon: UserIcon },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
              tab === key
                ? 'bg-brand-ink text-white shadow-card'
                : 'border border-[#E7E1D7] bg-white/80 text-brand-muted hover:text-brand-ink'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="card-surface mt-6 h-56 animate-pulse p-8" />
      ) : tab === 'enquiries' ? (
        <div className="mt-6 space-y-4">
          {enquiries.length === 0 ? (
            <div className="card-surface p-10 text-center">
              <p className="font-heading text-lg font-semibold text-brand-ink">No enquiries yet</p>
              <p className="mt-1.5 text-sm text-brand-muted">
                Browse verified local tutors and send your first enquiry.
              </p>
              <Link to="/tutors" className="btn-primary mt-5">
                Explore Tutors
              </Link>
            </div>
          ) : (
            enquiries.map((enq) => (
              <article key={enq.id} className="card-surface p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#DFC9A6] bg-[#EAD8BC]/45 font-heading text-sm font-bold text-brand-ink">
                      {enq.tutor_initials}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/tutors/${enq.tutor}`}
                          className="font-heading text-base font-bold text-brand-ink hover:text-brand-gold"
                        >
                          {enq.tutor_name}
                        </Link>
                        <span className={`${statusBadge(enq.status)} capitalize`}>{enq.status}</span>
                      </div>
                      <p className="mt-1 text-xs text-brand-muted">
                        {[enq.class_level_name, enq.subject_name, enq.board_name, enq.tutor_locality]
                          .filter(Boolean)
                          .join(' · ') || 'General enquiry'}
                      </p>
                      {enq.message && (
                        <p className="mt-2.5 text-sm text-brand-ink/85">{enq.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveEnquiryId(enq.id)}
                      className="btn-secondary gap-1.5 py-2 text-xs"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Messages ({enq.messages.length})
                    </button>
                    {enq.status === 'completed' && !enq.review && (
                      <button
                        type="button"
                        onClick={() => setReviewTarget(enq)}
                        className="btn-primary gap-1.5 py-2 text-xs"
                      >
                        <Star className="h-3.5 w-3.5" />
                        Leave Review
                      </button>
                    )}
                    {enq.review && (
                      <span className="badge-verified py-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Reviewed ({enq.review.rating}★)
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      ) : tab === 'saved' ? (
        <div className="mt-6">
          {savedTutors.length === 0 ? (
            <div className="card-surface p-10 text-center">
              <p className="font-heading text-lg font-semibold text-brand-ink">No saved tutors yet</p>
              <p className="mt-1.5 text-sm text-brand-muted">
                Bookmark tutors from their profile page to compare them here.
              </p>
              <Link to="/tutors" className="btn-primary mt-5">
                Browse Tutors
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {savedTutors.map((tutor) => (
                <div key={tutor.id} className="space-y-2">
                  <TutorCard tutor={tutor} />
                  <button
                    type="button"
                    onClick={() => void handleUnsave(tutor.id)}
                    className="w-full rounded-xl border border-[#E7E1D7] bg-white/75 py-1.5 text-xs font-medium text-brand-muted transition-colors hover:border-rose-300 hover:text-rose-700"
                  >
                    Remove from saved
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSaveDefaults} className="card-surface mt-6 max-w-xl space-y-4 p-6">
          <h2 className="font-heading text-lg font-bold text-brand-ink">Learner Defaults</h2>
          <p className="text-xs text-brand-muted">
            Store your default class, board, and locality to speed up discovery.
          </p>
          <div>
            <label className="mb-1 block text-xs font-medium text-brand-muted">Full Name</label>
            <input
              type="text"
              value={defaultName}
              onChange={(e) => setDefaultName(e.target.value)}
              className={inputClass}
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Class</label>
              <input
                type="text"
                value={defaultClass}
                onChange={(e) => setDefaultClass(e.target.value)}
                placeholder="Class 10"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Board</label>
              <input
                type="text"
                value={defaultBoard}
                onChange={(e) => setDefaultBoard(e.target.value)}
                placeholder="CBSE / ICSE / State Board"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Locality</label>
              <input
                type="text"
                value={defaultLocality}
                onChange={(e) => setDefaultLocality(e.target.value)}
                placeholder="Arera Colony"
                className={inputClass}
              />
            </div>
          </div>
          {defaultsMessage && (
            <p className="badge-verified">{defaultsMessage}</p>
          )}
          <div className="flex justify-end">
            <button type="submit" disabled={savingDefaults} className="btn-primary">
              {savingDefaults ? 'Saving…' : 'Save Preferences'}
            </button>
          </div>
        </form>
      )}

      {/* Live Message Thread Drawer */}
      <AnimatePresence>
        {activeEnquiry && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-end bg-brand-ink/40 backdrop-blur-[2px]"
            onClick={() => setActiveEnquiryId(null)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-md flex-col border-l border-[#E7E1D7] bg-[#FFFAF4] shadow-elevated"
            >
              <div className="flex items-center justify-between border-b border-[#E7E1D7] bg-white/85 px-5 py-4">
                <div>
                  <p className="font-heading text-base font-bold text-brand-ink">
                    {activeEnquiry.tutor_name}
                  </p>
                  <p className="text-xs text-brand-muted capitalize">{activeEnquiry.status}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveEnquiryId(null)}
                  className="rounded-lg p-1.5 text-brand-muted hover:bg-[#F8F6F1]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-5">
                {activeEnquiry.messages.length === 0 ? (
                  <p className="py-10 text-center text-sm text-brand-muted">
                    No messages yet. Start the conversation below.
                  </p>
                ) : (
                  activeEnquiry.messages.map((msg) => {
                    const isMine = msg.sender === user?.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-card ${
                            isMine
                              ? 'bg-brand-ink text-white'
                              : 'border border-[#E7E1D7] bg-white text-brand-ink'
                          }`}
                        >
                          {msg.body}
                        </div>
                        <span className="mt-1 px-1 text-[10px] text-brand-muted">
                          {msg.sender_name}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              <form
                onSubmit={handleSendMessage}
                className="flex items-center gap-2 border-t border-[#E7E1D7] bg-white/90 p-4"
              >
                <input
                  type="text"
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                  placeholder="Write a reply…"
                  className="flex-1 rounded-xl border border-[#E7E1D7] bg-[#FFFAF4] px-3.5 py-2.5 text-sm focus:border-[#B8860B] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sendingMsg || !messageBody.trim()}
                  className="btn-primary px-4 py-2.5"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Leave Review Modal */}
      <AnimatePresence>
        {reviewTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-brand-ink/40 p-4 backdrop-blur-[2px]"
            onClick={() => setReviewTarget(null)}
          >
            <motion.form
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSubmitReview}
              className="w-full max-w-md rounded-2xl border border-[#E7E1D7] bg-white p-6 shadow-elevated"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-gold">
                    Verified Review
                  </p>
                  <h3 className="mt-1 font-heading text-xl font-bold text-brand-ink">
                    Rate {reviewTarget.tutor_name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewTarget(null)}
                  className="rounded-lg p-1 text-brand-muted hover:bg-[#F8F6F1]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setReviewRating(num)}
                    className="rounded-lg p-1 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-7 w-7 ${
                        num <= reviewRating
                          ? 'fill-[#B8860B] text-[#B8860B]'
                          : 'text-[#E7E1D7]'
                      }`}
                    />
                  </button>
                ))}
              </div>

              <textarea
                rows={4}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share how the sessions went…"
                className={`${inputClass} mt-4`}
                required
              />

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReviewTarget(null)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submittingReview} className="btn-primary">
                  {submittingReview ? 'Submitting…' : 'Submit Review'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RoleGuard allowedRole="parent_student" title="Parent / Student Dashboard">
      <ParentDashboardContent />
    </RoleGuard>
  );
}
