import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Inbox,
  Send,
  ShieldCheck,
  UserCog,
  X,
} from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import RoleGuard from '../components/RoleGuard';
import { useAuth } from '../context/AuthContext';
import {
  fetchLookups,
  fetchTutorEnquiries,
  fetchTutorSelfProfile,
  sendEnquiryMessage,
  updateTutorEnquiryStatus,
  updateTutorSelfProfile,
} from '../services/api';
import type { Enquiry, TutorSelfProfile } from '../types/auth';
import type { AvailabilityStatus, LookupsResponse } from '../types/tutor';

function TutorDashboardContent() {
  const { user } = useAuth();
  const [tab, setTab] = useState<'enquiries' | 'profile'>('enquiries');

  const [profile, setProfile] = useState<TutorSelfProfile | null>(null);
  const [lookups, setLookups] = useState<LookupsResponse | null>(null);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);

  // Editable profile fields
  const [providerType, setProviderType] = useState<'individual' | 'coaching_centre'>('individual');
  const [centreName, setCentreName] = useState('');
  const [currentProfession, setCurrentProfession] = useState('');
  const [bio, setBio] = useState('');
  const [batchTimings, setBatchTimings] = useState('');
  const [experienceYears, setExperienceYears] = useState('0');
  const [feeAmount, setFeeAmount] = useState('');
  const [feeUnit, setFeeUnit] = useState<'month' | 'hour'>('month');
  const [teachingMode, setTeachingMode] = useState<'home' | 'classroom' | 'both'>('both');
  const [localitySlug, setLocalitySlug] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>('accepting');
  const [offersFreeDemo, setOffersFreeDemo] = useState(true);
  const [verificationDocUrl, setVerificationDocUrl] = useState('');
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [selectedBoards, setSelectedBoards] = useState<string[]>([]);

  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [activeEnquiryId, setActiveEnquiryId] = useState<number | null>(null);
  const [replyBody, setReplyBody] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  const hydrateForm = useCallback((p: TutorSelfProfile) => {
    setProfile(p);
    setProviderType(p.provider_type);
    setCentreName(p.centre_name);
    setCurrentProfession(p.current_profession);
    setBio(p.bio);
    setBatchTimings(p.batch_timings);
    setExperienceYears(String(p.experience_years));
    setFeeAmount(p.fee_amount !== null ? String(p.fee_amount) : '');
    setFeeUnit(p.fee_unit);
    setTeachingMode(p.teaching_mode);
    setLocalitySlug(p.locality?.slug || '');
    setAvailabilityStatus(p.availability_status);
    setOffersFreeDemo(Boolean(p.offers_free_demo));
    setVerificationDocUrl(p.verification_doc_url || '');
    setSelectedClasses(p.class_levels.map((c) => c.slug));
    setSelectedSubjects(p.subjects.map((s) => s.slug));
    setSelectedBoards(p.boards.map((b) => b.slug));
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [p, lk, enq] = await Promise.all([
        fetchTutorSelfProfile(),
        fetchLookups(),
        fetchTutorEnquiries(),
      ]);
      hydrateForm(p);
      setLookups(lk);
      setEnquiries(enq);
    } finally {
      setLoading(false);
    }
  }, [hydrateForm]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const toggleChip = (list: string[], setter: (v: string[]) => void, slug: string) => {
    setter(list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]);
  };

  const handleSaveProfile = async (submitForVerification = false) => {
    setSaving(true);
    setSaveNotice(null);
    setSaveError(null);
    try {
      const updated = await updateTutorSelfProfile({
        provider_type: providerType,
        centre_name: centreName.trim(),
        current_profession: currentProfession.trim(),
        bio: bio.trim(),
        batch_timings: batchTimings.trim(),
        experience_years: Number(experienceYears) || 0,
        fee_amount: feeAmount ? Number(feeAmount) : null,
        fee_unit: feeUnit,
        teaching_mode: teachingMode,
        locality: localitySlug,
        availability_status: availabilityStatus,
        offers_free_demo: offersFreeDemo,
        verification_doc_url: verificationDocUrl.trim(),
        class_levels: selectedClasses,
        subjects: selectedSubjects,
        boards: selectedBoards,
        submit_for_verification: submitForVerification,
      });
      hydrateForm(updated);
      setSaveNotice(
        submitForVerification
          ? 'Profile saved and submitted for admin verification.'
          : 'Profile updated successfully.',
      );
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickAvailability = async (next: AvailabilityStatus) => {
    setAvailabilityStatus(next);
    try {
      const updated = await updateTutorSelfProfile({ availability_status: next });
      setProfile(updated);
    } catch {
      // revert silently if offline
    }
  };

  const handleEnquiryStatus = async (
    enquiryId: number,
    nextStatus: 'accepted' | 'declined' | 'completed',
  ) => {
    const updated = await updateTutorEnquiryStatus(enquiryId, nextStatus);
    setEnquiries((prev) => prev.map((e) => (e.id === enquiryId ? updated : e)));
  };

  const handleSendReply = async (event: FormEvent) => {
    event.preventDefault();
    if (!activeEnquiryId || !replyBody.trim()) return;
    setSendingReply(true);
    try {
      const msg = await sendEnquiryMessage(activeEnquiryId, replyBody.trim());
      setEnquiries((prev) =>
        prev.map((e) => (e.id === activeEnquiryId ? { ...e, messages: [...e.messages, msg] } : e)),
      );
      setReplyBody('');
    } finally {
      setSendingReply(false);
    }
  };

  const activeEnquiry = enquiries.find((e) => e.id === activeEnquiryId) || null;
  const inputClass =
    'w-full rounded-xl border border-[#E7E1D7] bg-[#FFFAF4] px-3.5 py-2.5 text-sm text-brand-ink focus:border-[#B8860B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EAD8BC]/60';

  if (loading) {
    return (
      <div className="container-page py-12">
        <div className="card-surface h-64 animate-pulse p-8" />
      </div>
    );
  }

  return (
    <div className="container-page py-10 sm:py-14">
      {/* Header & Verification Status */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold">
            Tutor / Coaching Centre Workspace
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-[-0.03em] text-brand-ink">
            {profile?.display_name || user?.full_name}
          </h1>
        </div>

        {profile?.verification_status === 'verified' ? (
          <span className="badge-verified w-fit py-1.5 text-xs">
            <CheckCircle2 className="h-4 w-4" />
            Verified Profile
          </span>
        ) : profile?.verification_status === 'pending' ? (
          <span className="badge-beige w-fit py-1.5 text-xs">
            <Clock className="h-4 w-4" />
            Verification Pending Review
          </span>
        ) : (
          <span className="badge-warning w-fit py-1.5 text-xs">
            <AlertCircle className="h-4 w-4" />
            {profile?.verification_status === 'rejected'
              ? 'Verification Rejected — Resubmit'
              : 'Unverified — Submit Documents'}
          </span>
        )}
      </div>

      {/* Verification Note Banner */}
      {profile?.verification_note && (
        <div className="mt-5 rounded-2xl border border-[#DFC9A6] bg-[#EAD8BC]/35 px-5 py-3.5 text-sm text-brand-ink">
          <span className="font-semibold">Admin note:</span> {profile.verification_note}
        </div>
      )}

      {/* Availability Quick Toggle */}
      <div className="card-surface mt-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
            Availability Status
          </p>
          <p className="mt-0.5 text-sm text-brand-ink">
            Let parents know whether you are currently taking new students.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { value: 'accepting', label: 'Accepting' },
              { value: 'limited', label: 'Limited Slots' },
              { value: 'full', label: 'Full' },
            ] as const
          ).map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => void handleQuickAvailability(item.value)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                availabilityStatus === item.value
                  ? 'border-brand-ink bg-brand-ink text-white'
                  : 'border-[#E7E1D7] bg-[#FFFAF4] text-brand-muted hover:text-brand-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-[#E7E1D7]/80 pb-3">
        {[
          { key: 'enquiries' as const, label: `Incoming Enquiries (${enquiries.length})`, icon: Inbox },
          { key: 'profile' as const, label: 'Profile, Fees & Verification', icon: UserCog },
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

      {tab === 'enquiries' ? (
        <div className="mt-6 space-y-4">
          {enquiries.length === 0 ? (
            <div className="card-surface p-10 text-center">
              <p className="font-heading text-lg font-semibold text-brand-ink">
                No incoming enquiries yet
              </p>
              <p className="mt-1.5 text-sm text-brand-muted">
                Complete your profile and get verified to appear higher in local results.
              </p>
            </div>
          ) : (
            enquiries.map((enq) => (
              <article key={enq.id} className="card-surface p-5 sm:p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-base font-bold text-brand-ink">
                        {enq.parent_name}
                      </h2>
                      <span
                        className={`${
                          enq.status === 'accepted' || enq.status === 'completed'
                            ? 'badge-verified'
                            : enq.status === 'declined'
                              ? 'badge-warning'
                              : 'badge-beige'
                        } capitalize`}
                      >
                        {enq.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-brand-muted">
                      {[enq.class_level_name, enq.subject_name, enq.board_name, enq.preferred_mode]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    {enq.message && (
                      <p className="mt-2.5 text-sm text-brand-ink/85">{enq.message}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveEnquiryId(enq.id)}
                      className="btn-secondary py-2 text-xs"
                    >
                      Reply ({enq.messages.length})
                    </button>
                    {enq.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleEnquiryStatus(enq.id, 'accepted')}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#A8E0A8] bg-brand-success px-3 py-2 text-xs font-semibold text-brand-ink hover:brightness-95"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleEnquiryStatus(enq.id, 'declined')}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#E2B5B3] bg-brand-warning px-3 py-2 text-xs font-semibold text-brand-ink hover:brightness-95"
                        >
                          <X className="h-3.5 w-3.5" />
                          Decline
                        </button>
                      </>
                    )}
                    {enq.status === 'accepted' && (
                      <button
                        type="button"
                        onClick={() => void handleEnquiryStatus(enq.id, 'completed')}
                        className="btn-primary py-2 text-xs"
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Main Editor */}
          <div className="card-surface space-y-5 p-6 lg:col-span-2">
            <h2 className="font-heading text-xl font-bold text-brand-ink">Profile & Fee Details</h2>

            <div className="grid gap-4 sm:grid-cols-2">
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
              <div>
                <label className="mb-1 block text-xs font-medium text-brand-muted">
                  Centre Name (if coaching centre)
                </label>
                <input
                  type="text"
                  value={centreName}
                  onChange={(e) => setCentreName(e.target.value)}
                  className={inputClass}
                  placeholder="Optional"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-brand-muted">
                  Current Profession / Qualification
                </label>
                <input
                  type="text"
                  value={currentProfession}
                  onChange={(e) => setCurrentProfession(e.target.value)}
                  className={inputClass}
                  placeholder="e.g. M.Sc. Mathematics"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-brand-muted">
                  Experience (years)
                </label>
                <input
                  type="number"
                  min={0}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-brand-muted">
                  Fee Amount (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={feeAmount}
                  onChange={(e) => setFeeAmount(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-brand-muted">Fee Unit</label>
                <select
                  value={feeUnit}
                  onChange={(e) => setFeeUnit(e.target.value as 'month' | 'hour')}
                  className={inputClass}
                >
                  <option value="month">Per Month</option>
                  <option value="hour">Per Hour</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-brand-muted">
                  Teaching Mode
                </label>
                <select
                  value={teachingMode}
                  onChange={(e) =>
                    setTeachingMode(e.target.value as 'home' | 'classroom' | 'both')
                  }
                  className={inputClass}
                >
                  <option value="home">Home Tuition</option>
                  <option value="classroom">Classroom / Centre</option>
                  <option value="both">Both</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-brand-muted">Locality</label>
                <select
                  value={localitySlug}
                  onChange={(e) => setLocalitySlug(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select locality</option>
                  {lookups?.localities.map((loc) => (
                    <option key={loc.id} value={loc.slug}>
                      {loc.name}, {loc.city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Bio</label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className={inputClass}
                placeholder="Share your teaching style, achievements, and focus areas…"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">
                Batch Timings / Schedule
              </label>
              <input
                type="text"
                value={batchTimings}
                onChange={(e) => setBatchTimings(e.target.value)}
                className={inputClass}
                placeholder="e.g. Mon–Fri 5:00 PM – 8:00 PM"
              />
            </div>

            {/* M2M Chip Pickers */}
            <div>
              <p className="mb-2 text-xs font-medium text-brand-muted">Classes Taught</p>
              <div className="flex flex-wrap gap-1.5">
                {lookups?.class_levels.map((cl) => (
                  <button
                    key={cl.id}
                    type="button"
                    onClick={() => toggleChip(selectedClasses, setSelectedClasses, cl.slug)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      selectedClasses.includes(cl.slug)
                        ? 'border-brand-ink bg-brand-ink text-white'
                        : 'border-[#E7E1D7] bg-[#FFFAF4] text-brand-muted hover:text-brand-ink'
                    }`}
                  >
                    {cl.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-brand-muted">Subjects</p>
              <div className="flex flex-wrap gap-1.5">
                {lookups?.subjects.map((subj) => (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => toggleChip(selectedSubjects, setSelectedSubjects, subj.slug)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      selectedSubjects.includes(subj.slug)
                        ? 'border-brand-gold bg-[#EAD8BC]/60 text-brand-ink'
                        : 'border-[#E7E1D7] bg-[#FFFAF4] text-brand-muted hover:text-brand-ink'
                    }`}
                  >
                    {subj.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-brand-muted">Boards</p>
              <div className="flex flex-wrap gap-1.5">
                {lookups?.boards.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => toggleChip(selectedBoards, setSelectedBoards, b.slug)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      selectedBoards.includes(b.slug)
                        ? 'border-brand-gold bg-[#EAD8BC]/60 text-brand-ink'
                        : 'border-[#E7E1D7] bg-[#FFFAF4] text-brand-muted hover:text-brand-ink'
                    }`}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#E7E1D7] bg-[#FFFAF4] px-4 py-3 transition-colors hover:border-[#B8860B]/40">
              <div>
                <p className="text-sm font-medium text-brand-ink">Offers Free Demo Class</p>
                <p className="text-xs text-brand-muted">
                  Show a “Free Demo” badge so parents can request an introductory session.
                </p>
              </div>
              <input
                type="checkbox"
                checked={offersFreeDemo}
                onChange={(e) => setOffersFreeDemo(e.target.checked)}
                className="h-4 w-4 shrink-0 rounded border-[#DFC9A6] accent-[#1A1A1A]"
              />
            </label>

            {saveNotice && <p className="badge-verified">{saveNotice}</p>}
            {saveError && <p className="badge-warning">{saveError}</p>}

            <div className="flex justify-end">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveProfile(false)}
                className="btn-primary px-6"
              >
                {saving ? 'Saving…' : 'Save Profile'}
              </button>
            </div>
          </div>

          {/* Verification Document Card */}
          <aside className="card-surface h-fit space-y-4 p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DFC9A6] bg-[#EAD8BC]/40">
                <ShieldCheck className="h-[18px] w-[18px] text-brand-gold" />
              </span>
              <div>
                <h2 className="font-heading text-base font-bold text-brand-ink">Verification</h2>
                <p className="text-xs text-brand-muted capitalize">
                  Status: {profile?.verification_status}
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-brand-muted">
              Provide a link to your ID proof, degree certificate, or coaching registration document
              for admin review. Verified tutors display the green trust badge.
            </p>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">
                Document URL
              </label>
              <input
                type="url"
                value={verificationDocUrl}
                onChange={(e) => setVerificationDocUrl(e.target.value)}
                placeholder="https://example.com/degree.pdf"
                className={inputClass}
              />
            </div>
            <button
              type="button"
              disabled={saving || profile?.verification_status === 'verified'}
              onClick={() => void handleSaveProfile(true)}
              className="btn-primary w-full"
            >
              {profile?.verification_status === 'verified'
                ? 'Already Verified'
                : profile?.verification_status === 'pending'
                  ? 'Update Submitted Document'
                  : 'Submit for Verification'}
            </button>
          </aside>
        </div>
      )}

      {/* Reply Drawer */}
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
                    {activeEnquiry.parent_name}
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
                {activeEnquiry.messages.map((msg) => {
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
                })}
              </div>
              <form
                onSubmit={handleSendReply}
                className="flex items-center gap-2 border-t border-[#E7E1D7] bg-white/90 p-4"
              >
                <input
                  type="text"
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  placeholder="Write a reply…"
                  className="flex-1 rounded-xl border border-[#E7E1D7] bg-[#FFFAF4] px-3.5 py-2.5 text-sm focus:border-[#B8860B] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sendingReply || !replyBody.trim()}
                  className="btn-primary px-4 py-2.5"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function TutorDashboardPage() {
  return (
    <RoleGuard allowedRole="tutor" title="Tutor / Coaching Centre Dashboard">
      <TutorDashboardContent />
    </RoleGuard>
  );
}
