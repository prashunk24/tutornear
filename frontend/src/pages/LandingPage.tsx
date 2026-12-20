import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import TutorCard from '../components/TutorCard';
import { fetchTutors } from '../services/api';
import type { TutorSummary } from '../types/tutor';
import { formatAvailability, formatClassRange, formatFee, formatTeachingMode } from '../utils/format';

const STEPS = [
  {
    number: '01',
    title: 'Search by locality & class',
    description:
      'Filter verified individual tutors and neighbourhood coaching centres by Class 1–12, subject, board, and preferred teaching mode.',
    icon: MapPin,
  },
  {
    number: '02',
    title: 'Review verified profiles',
    description:
      'Compare transparent fee structures, experience, availability, and verified reviews tied to completed enquiries.',
    icon: ShieldCheck,
  },
  {
    number: '03',
    title: 'Send a direct enquiry',
    description:
      'Message tutors safely inside TutorNear before sharing exact addresses or phone numbers.',
    icon: Users,
  },
];

const QUICK_DESTINATIONS = [
  {
    title: 'Browse Local Tutors',
    description: 'Filter by class, subject, board, and mode.',
    path: '/tutors',
    icon: Search,
  },
  {
    title: 'Parent & Student Hub',
    description: 'Manage enquiries, saved tutors, and defaults.',
    path: '/dashboard',
    icon: BookOpen,
  },
  {
    title: 'For Tutors & Centres',
    description: 'Manage listings, slots, and verification.',
    path: '/tutor/dashboard',
    icon: GraduationCap,
  },
  {
    title: 'How Verification Works',
    description: 'See how we vet local tutors and coaching centres before listing.',
    path: '/tutors?verified_only=true',
    icon: ShieldCheck,
  },
];

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export default function LandingPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [featured, setFeatured] = useState<TutorSummary[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [featuredError, setFeaturedError] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    fetchTutors({ verified_only: true, sort: 'rating' })
      .then((res) => {
        if (!active) return;
        setFeatured(res.results);
        setFeaturedError(false);
      })
      .catch(() => {
        if (!active) return;
        setFeaturedError(true);
      })
      .finally(() => {
        if (active) setLoadingFeatured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const heroTutor = featured[0] ?? null;
  const featuredRow = featured.slice(0, 3);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/tutors?q=${encodeURIComponent(trimmed)}` : '/tutors');
  };

  return (
    <div className="overflow-x-clip">
      {/* Ambient Two-Column Hero */}
      <section className="relative border-b border-[#E7E1D7]/80">
        {/* Ambient Glow Orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -right-24 -top-24 h-[460px] w-[460px] rounded-full bg-[#EAD8BC]/45 blur-3xl sm:h-[560px] sm:w-[560px]" />
          <div className="absolute right-[18%] top-[18%] h-[280px] w-[280px] rounded-full bg-[#B8860B]/[0.09] blur-3xl sm:h-[340px] sm:w-[340px]" />
          <div className="absolute -left-32 bottom-[-80px] h-[340px] w-[340px] rounded-full bg-[#EAD8BC]/35 blur-3xl" />
          <div className="hero-dot-grid absolute inset-0" />
        </div>

        <div className="container-page relative grid items-center gap-14 py-16 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:py-24">
          {/* Left Column: Copy, Pill Search & CTAs */}
          <motion.div
            className="lg:col-span-7"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_OUT }}
          >
            <span className="badge-verified">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Bhopal’s trust-first tutor discovery · Classes 1–12
            </span>

            <h1 className="mt-6 font-heading text-4xl font-bold leading-[1.08] tracking-[-0.03em] text-brand-ink sm:text-5xl lg:text-[3.5rem]">
              Find{' '}
              <span className="relative inline-block whitespace-nowrap">
                <span className="relative z-10 rounded-lg bg-[#EAD8BC]/55 px-2 py-0.5 text-brand-ink">
                  verified tutors
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-1 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#B8860B]/30 via-[#B8860B]/80 to-[#B8860B]/30"
                />
              </span>{' '}
              across Bhopal.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-brand-muted sm:text-lg">
              TutorNear connects parents and students in Bhopal with vetted local tutors and
              coaching centres — across Bhopal's major neighbourhoods, with clear fees and direct enquiries.
            </p>

            {/* Sleek AI-style Pill Search Input */}
            <form
              onSubmit={handleSearch}
              className="group relative mt-8 max-w-xl"
              role="search"
              aria-label="Search tutors"
            >
              <div className="flex items-center gap-2 rounded-full border border-[#E7E1D7] bg-white/90 p-1.5 pl-4 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_12px_32px_-12px_rgba(26,26,26,0.1)] backdrop-blur-md transition-all duration-300 focus-within:border-[#B8860B]/55 focus-within:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_0_0_4px_rgba(234,216,188,0.45),0_16px_36px_-14px_rgba(26,26,26,0.14)]">
                <Sparkles className="h-4 w-4 shrink-0 text-brand-gold" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Try: Class 10 CBSE Maths tutor in Arera Colony…"
                  className="w-full bg-transparent py-2 text-sm text-brand-ink placeholder:text-brand-muted/85 focus:outline-none sm:text-[15px]"
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-ink px-4 py-2.5 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_6px_14px_-6px_rgba(26,26,26,0.4)] transition-all duration-200 hover:bg-neutral-800 active:scale-[0.97] sm:px-5"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>Search</span>
                </button>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-2 pl-2 text-xs text-brand-muted">
                <span>Try:</span>
                {[
                  'Verified Class 10 CBSE Maths tutor in Arera Colony',
                  'CBSE Physics in MP Nagar',
                  'Home tutor Kolar Road',
                  'Shahpura',
                ].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => navigate(`/tutors?q=${encodeURIComponent(tag)}`)}
                    className="rounded-full border border-[#E7E1D7]/90 bg-white/70 px-2.5 py-0.5 transition-colors hover:border-[#B8860B]/40 hover:bg-white hover:text-brand-ink"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </form>

            {/* Primary CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/tutors" className="btn-primary gap-2 px-5 py-3">
                Find Tutors
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/tutor/dashboard" className="btn-secondary px-5 py-3">
                List as a Tutor
              </Link>
            </div>
          </motion.div>

          {/* Right Column: Floating Tutor Showcase Stack */}
          <div className="relative mx-auto w-full max-w-md lg:col-span-5 lg:ml-auto lg:mr-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-[#EAD8BC]/45 via-transparent to-[#B8860B]/10 blur-2xl"
            />

            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, rotate: -5, y: 18 }}
              animate={{ opacity: 1, rotate: -3.5, y: 0 }}
              transition={{ duration: 0.65, delay: 0.12, ease: EASE_OUT }}
              className="absolute inset-x-4 bottom-2 top-6 rounded-2xl border border-[#E7E1D7]/80 bg-white/55 shadow-[0_16px_40px_-14px_rgba(26,26,26,0.06)] backdrop-blur-sm"
            />

            {/* Main Featured Verified Tutor Frosted Glass Card */}
            <motion.article
              initial={{ opacity: 0, y: 20, rotate: 1 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              whileHover={{ y: -6, rotate: -0.6 }}
              transition={{ duration: 0.6, delay: 0.18, ease: EASE_OUT }}
              className="card-gold-sheen relative rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_20px_50px_-12px_rgba(26,26,26,0.08)] backdrop-blur-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#DFC9A6] bg-gradient-to-br from-[#FFFAF4] to-[#EAD8BC]/70 font-heading text-base font-bold text-brand-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                    {heroTutor ? heroTutor.initials : 'AM'}
                  </div>
                  <div>
                    <h2 className="font-heading text-base font-bold tracking-[-0.02em] text-brand-ink">
                      {heroTutor ? heroTutor.display_name : 'Ananya Mehta'}
                    </h2>
                    <p className="text-xs text-brand-muted">
                      {heroTutor
                        ? heroTutor.current_profession || `${heroTutor.experience_years} yrs exp`
                        : 'M.Sc. Mathematics · 7 yrs exp'}
                    </p>
                  </div>
                </div>
                <span className="badge-verified shrink-0">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFAF4] px-2.5 py-1 font-medium text-brand-ink ring-1 ring-[#E7E1D7]">
                  <Star className="h-3.5 w-3.5 fill-[#B8860B] text-[#B8860B]" />
                  {heroTutor?.average_rating ? heroTutor.average_rating.toFixed(1) : '4.9'}
                  <span className="text-brand-muted">
                    ({heroTutor ? heroTutor.review_count : 3})
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFAF4] px-2.5 py-1 text-brand-muted ring-1 ring-[#E7E1D7]">
                  <MapPin className="h-3.5 w-3.5 text-brand-gold" />
                  {heroTutor?.locality?.name || 'Arera Colony'}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {heroTutor
                  ? [
                      formatClassRange(heroTutor.class_levels),
                      ...heroTutor.boards.slice(0, 1).map((b) => b.name),
                      ...heroTutor.subjects.slice(0, 2).map((s) => s.name),
                    ].map((chip) => (
                      <span
                        key={chip}
                        className="rounded-lg border border-[#E7E1D7]/90 bg-[#F8F6F1]/90 px-2.5 py-1 text-xs font-medium text-brand-ink/85"
                      >
                        {chip}
                      </span>
                    ))
                  : ['Class 9–12', 'CBSE', 'Mathematics', 'Physics'].map((chip) => (
                      <span
                        key={chip}
                        className="rounded-lg border border-[#E7E1D7]/90 bg-[#F8F6F1]/90 px-2.5 py-1 text-xs font-medium text-brand-ink/85"
                      >
                        {chip}
                      </span>
                    ))}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-[#E7E1D7]/80 bg-[#FFFAF4]/80 p-3.5">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-brand-muted">
                    Fee
                  </p>
                  <p className="mt-0.5 font-heading text-base font-bold text-brand-ink">
                    {heroTutor ? formatFee(heroTutor.fee_amount, heroTutor.fee_unit) : '₹4,500 / month'}
                  </p>
                </div>
                <div className="border-l border-[#E7E1D7]/90 pl-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-brand-muted">
                    Teaching Mode
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-brand-ink">
                    {heroTutor ? formatTeachingMode(heroTutor.teaching_mode) : 'Home & Classroom'}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between pt-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-muted">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      heroTutor
                        ? formatAvailability(heroTutor.availability_status).dotClass
                        : 'bg-emerald-500'
                    }`}
                  />
                  {heroTutor
                    ? formatAvailability(heroTutor.availability_status).label
                    : 'Accepting students'}
                </span>
                <Link
                  to={heroTutor ? `/tutors/${heroTutor.id}` : '/tutors'}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-ink transition-colors hover:text-brand-gold"
                >
                  View profile
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.article>

            {/* Micro-Badge Top Right */}
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.34, ease: EASE_OUT }}
              className="absolute -right-2 -top-5 z-10 flex items-center gap-2 rounded-full border border-white/90 bg-white/90 px-3.5 py-2 shadow-[0_12px_28px_-8px_rgba(26,26,26,0.12)] backdrop-blur-md sm:-right-5"
            >
              <Star className="h-3.5 w-3.5 fill-[#B8860B] text-[#B8860B]" />
              <span className="text-xs font-semibold text-brand-ink">4.9★ Avg Rating</span>
            </motion.div>

            {/* Micro-Badge Bottom Left */}
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.42, ease: EASE_OUT }}
              className="absolute -bottom-5 -left-2 z-10 flex items-center gap-2 rounded-full border border-white/90 bg-white/90 px-3.5 py-2 shadow-[0_12px_28px_-8px_rgba(26,26,26,0.12)] backdrop-blur-md sm:-left-6"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-success">
                <ShieldCheck className="h-3 w-3 text-brand-ink" />
              </span>
              <span className="text-xs font-semibold text-brand-ink">
                {featured.length > 0
                  ? `${featured.length} Verified Local Tutors`
                  : 'Verified Local Tutors'}
              </span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Verified Tutors Row (Live from /api/tutors/) */}
      <section className="container-page py-16 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold">
              Featured Educators
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold tracking-[-0.03em] text-brand-ink sm:text-3xl">
              Top-rated verified tutors near you.
            </h2>
          </div>
          <Link
            to="/tutors?verified_only=true&sort=rating"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-ink transition-colors hover:text-brand-gold"
          >
            View all verified tutors
            <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>

        {loadingFeatured ? (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="card-surface h-64 animate-pulse p-6">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-2xl bg-[#EAD8BC]/45" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-2/3 rounded bg-[#E7E1D7]/70" />
                    <div className="h-3 w-1/2 rounded bg-[#E7E1D7]/50" />
                  </div>
                </div>
                <div className="mt-6 h-16 rounded-xl bg-[#F8F6F1]" />
                <div className="mt-4 h-4 w-1/3 rounded bg-[#E7E1D7]/50" />
              </div>
            ))}
          </div>
        ) : featuredError ? (
          <div className="card-surface mt-8 p-8 text-center">
            <p className="font-heading text-base font-semibold text-brand-ink">
              Start the Django backend to load live featured tutors.
            </p>
            <p className="mt-1.5 text-sm text-brand-muted">
              Run <code className="rounded bg-[#F8F6F1] px-1.5 py-0.5 text-xs">python manage.py runserver 127.0.0.1:8000</code> in <code className="rounded bg-[#F8F6F1] px-1.5 py-0.5 text-xs">backend/</code>.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {featuredRow.map((tutor, index) => (
              <motion.div
                key={tutor.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.42, delay: index * 0.08, ease: EASE_OUT }}
              >
                <TutorCard tutor={tutor} />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="relative border-y border-[#E7E1D7]/80 bg-[#F8F6F1]/55">
        <div className="container-page py-16 sm:py-20 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="max-w-xl"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold">
              How It Works
            </p>
            <h2 className="mt-2.5 font-heading text-2xl font-bold tracking-[-0.03em] text-brand-ink sm:text-3xl">
              Simple, transparent, and built for local families.
            </h2>
          </motion.div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map(({ number, title, description, icon: Icon }, index) => (
              <motion.article
                key={number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: index * 0.08, ease: EASE_OUT }}
                className="card-interactive card-gold-sheen p-6 sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-7 items-center rounded-full border border-[#DFC9A6]/80 bg-[#EAD8BC]/45 px-2.5 font-heading text-xs font-bold tracking-wider text-brand-gold">
                    {number}
                  </span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7E1D7] bg-[#FFFAF4] text-brand-ink">
                    <Icon className="h-[18px] w-[18px] text-brand-muted" />
                  </div>
                </div>
                <h3 className="mt-6 font-heading text-lg font-semibold tracking-[-0.02em] text-brand-ink">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-muted">{description}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Explore TutorNear */}
      <section className="container-page py-16 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold">
              Explore TutorNear
            </p>
            <h2 className="mt-2.5 font-heading text-2xl font-bold tracking-[-0.03em] text-brand-ink sm:text-3xl">
              Built for parents, students, and educators.
            </h2>
          </div>
          <Link
            to={heroTutor ? `/tutors/${heroTutor.id}` : '/tutors'}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-muted transition-colors hover:text-brand-ink"
          >
            <UserCheck className="h-4 w-4 text-brand-gold" />
            Sample verified profile
          </Link>
        </motion.div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_DESTINATIONS.map(({ title, description, path, icon: Icon }, index) => (
            <motion.div
              key={path}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: index * 0.05, ease: EASE_OUT }}
            >
              <Link
                to={path}
                className="card-interactive card-gold-sheen group flex h-full items-start justify-between gap-3 p-5"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E7E1D7] bg-[#FFFAF4] text-brand-ink transition-colors group-hover:border-[#B8860B]/40 group-hover:bg-[#EAD8BC]/35">
                    <Icon className="h-[18px] w-[18px]" />
                  </div>
                  <div>
                    <p className="font-heading text-sm font-semibold tracking-[-0.01em] text-brand-ink">
                      {title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-brand-muted">{description}</p>
                  </div>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-brand-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-brand-gold" />
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
