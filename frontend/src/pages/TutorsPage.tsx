import { AnimatePresence, motion } from 'framer-motion';
import {
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import CompareDrawer from '../components/CompareDrawer';
import TutorCard from '../components/TutorCard';
import { fetchLookups, fetchTutors, parseAiSearch } from '../services/api';
import type {
  LookupsResponse,
  ParsedSearchLabel,
  TutorFilterParams,
  TutorSortOption,
  TutorSummary,
} from '../types/tutor';

const DEFAULT_FILTERS: TutorFilterParams = {
  class_level: '',
  subject: '',
  board: '',
  locality: '',
  provider_type: '',
  teaching_mode: '',
  verified_only: false,
  max_fee: '',
  search: '',
  sort: '',
};

export default function TutorsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [lookups, setLookups] = useState<LookupsResponse | null>(null);
  const [filters, setFilters] = useState<TutorFilterParams>(() => ({
    ...DEFAULT_FILTERS,
    class_level: searchParams.get('class_level') || '',
    subject: searchParams.get('subject') || '',
    board: searchParams.get('board') || '',
    locality: searchParams.get('locality') || '',
    provider_type: searchParams.get('provider_type') || '',
    teaching_mode: searchParams.get('teaching_mode') || '',
    verified_only: searchParams.get('verified_only') === 'true',
    max_fee: searchParams.get('max_fee') || '',
    search: searchParams.get('search') || '',
    sort: (searchParams.get('sort') as TutorSortOption) || '',
  }));

  const [aiQuery, setAiQuery] = useState(() => searchParams.get('q') || '');
  const [parsedLabels, setParsedLabels] = useState<ParsedSearchLabel[]>([]);
  const [parsingAi, setParsingAi] = useState(false);

  const [tutors, setTutors] = useState<TutorSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [compared, setCompared] = useState<TutorSummary[]>([]);

  const initialQueryParsedRef = useRef(false);

  // Load lookup tables once
  useEffect(() => {
    fetchLookups()
      .then(setLookups)
      .catch(() => {
        // Non-blocking: tutors error banner handles offline state
      });
  }, []);

  // Apply AI parse search
  const runAiParse = useCallback(async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) {
      setParsedLabels([]);
      setFilters((prev) => ({ ...prev, search: '' }));
      return;
    }

    setParsingAi(true);
    try {
      const parsed = await parseAiSearch(trimmed);
      setParsedLabels(parsed.labels);

      const next: TutorFilterParams = { ...DEFAULT_FILTERS };
      if (typeof parsed.filters.class_level === 'string') next.class_level = parsed.filters.class_level;
      if (typeof parsed.filters.subject === 'string') next.subject = parsed.filters.subject;
      if (typeof parsed.filters.board === 'string') next.board = parsed.filters.board;
      if (typeof parsed.filters.locality === 'string') next.locality = parsed.filters.locality;
      if (typeof parsed.filters.teaching_mode === 'string') next.teaching_mode = parsed.filters.teaching_mode;
      if (parsed.filters.max_fee !== undefined) next.max_fee = String(parsed.filters.max_fee);
      if (parsed.filters.verified_only === true) next.verified_only = true;

      // If no structured filters were extracted, fall back to keyword search
      if (parsed.labels.length === 0) {
        next.search = trimmed;
      }

      setFilters((prev) => ({ ...next, sort: prev.sort }));
    } catch {
      setParsedLabels([]);
      setFilters((prev) => ({ ...prev, search: trimmed }));
    } finally {
      setParsingAi(false);
    }
  }, []);

  // Trigger AI parse automatically if landing with ?q=...
  useEffect(() => {
    const urlQ = searchParams.get('q')?.trim() || '';
    if (urlQ && !initialQueryParsedRef.current) {
      initialQueryParsedRef.current = true;
      void runAiParse(urlQ);
    }
  }, [searchParams, runAiParse]);

  // Sync active filters to URL search params (preserving clean shareable links)
  useEffect(() => {
    const nextParams = new URLSearchParams();
    if (filters.class_level) nextParams.set('class_level', filters.class_level);
    if (filters.subject) nextParams.set('subject', filters.subject);
    if (filters.board) nextParams.set('board', filters.board);
    if (filters.locality) nextParams.set('locality', filters.locality);
    if (filters.provider_type) nextParams.set('provider_type', filters.provider_type);
    if (filters.teaching_mode) nextParams.set('teaching_mode', filters.teaching_mode);
    if (filters.verified_only) nextParams.set('verified_only', 'true');
    if (filters.max_fee) nextParams.set('max_fee', String(filters.max_fee));
    if (filters.search) nextParams.set('search', filters.search);
    if (filters.sort) nextParams.set('sort', filters.sort);
    if (aiQuery.trim() && parsedLabels.length > 0) nextParams.set('q', aiQuery.trim());
    setSearchParams(nextParams, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  // Fetch matching tutors whenever filters change
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchTutors(filters)
      .then((res) => {
        if (!active) return;
        setTutors(res.results);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to reach the TutorNear API. Make sure the Django server is running on 127.0.0.1:8000.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters]);

  const handleAiSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void runAiParse(aiQuery);
  };

  const updateFilter = <K extends keyof TutorFilterParams>(key: K, value: TutorFilterParams[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    if (value === '' || value === false) {
      setParsedLabels((prev) => prev.filter((item) => item.key !== key));
    }
  };

  const removeParsedChip = (key: keyof TutorFilterParams) => {
    setParsedLabels((prev) => prev.filter((item) => item.key !== key));
    setFilters((prev) => ({
      ...prev,
      [key]: key === 'verified_only' ? false : '',
    }));
  };

  const clearAllFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setAiQuery('');
    setParsedLabels([]);
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.class_level) count++;
    if (filters.subject) count++;
    if (filters.board) count++;
    if (filters.locality) count++;
    if (filters.provider_type) count++;
    if (filters.teaching_mode) count++;
    if (filters.verified_only) count++;
    if (filters.max_fee) count++;
    if (filters.search) count++;
    return count;
  }, [filters]);

  const toggleCompare = (tutor: TutorSummary) => {
    setCompared((prev) => {
      if (prev.some((t) => t.id === tutor.id)) {
        return prev.filter((t) => t.id !== tutor.id);
      }
      if (prev.length >= 3) return prev;
      return [...prev, tutor];
    });
  };

  const selectClass =
    'w-full rounded-xl border border-[#E7E1D7] bg-[#FFFAF4] px-3 py-2 text-sm text-brand-ink transition-colors focus:border-[#B8860B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EAD8BC]/60';

  const renderFilterControls = () => (
    <div className="space-y-4">
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
          Keyword Search
        </label>
        <input
          type="text"
          value={filters.search || ''}
          onChange={(e) => updateFilter('search', e.target.value)}
          placeholder="Name, centre, or subject…"
          className={selectClass}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
          Class (1–12)
        </label>
        <select
          value={filters.class_level || ''}
          onChange={(e) => updateFilter('class_level', e.target.value)}
          className={selectClass}
        >
          <option value="">All Classes</option>
          {lookups?.class_levels.map((cl) => (
            <option key={cl.id} value={cl.slug}>
              {cl.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
          Subject
        </label>
        <select
          value={filters.subject || ''}
          onChange={(e) => updateFilter('subject', e.target.value)}
          className={selectClass}
        >
          <option value="">All Subjects</option>
          {lookups?.subjects.map((subj) => (
            <option key={subj.id} value={subj.slug}>
              {subj.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
          Board
        </label>
        <select
          value={filters.board || ''}
          onChange={(e) => updateFilter('board', e.target.value)}
          className={selectClass}
        >
          <option value="">All Boards</option>
          {lookups?.boards.map((board) => (
            <option key={board.id} value={board.slug}>
              {board.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
          Locality
        </label>
        <select
          value={filters.locality || ''}
          onChange={(e) => updateFilter('locality', e.target.value)}
          className={selectClass}
        >
          <option value="">All Localities</option>
          {lookups?.localities.map((loc) => (
            <option key={loc.id} value={loc.slug}>
              {loc.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
          Provider Type
        </label>
        <select
          value={filters.provider_type || ''}
          onChange={(e) => updateFilter('provider_type', e.target.value)}
          className={selectClass}
        >
          <option value="">All Providers</option>
          <option value="individual">Individual Tutor</option>
          <option value="coaching_centre">Coaching Centre</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
          Teaching Mode
        </label>
        <select
          value={filters.teaching_mode || ''}
          onChange={(e) => updateFilter('teaching_mode', e.target.value)}
          className={selectClass}
        >
          <option value="">Any Mode</option>
          <option value="home">Home Tuition</option>
          <option value="classroom">Classroom / Centre</option>
          <option value="both">Both</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
          Max Fee (₹)
        </label>
        <input
          type="number"
          min={0}
          step={250}
          value={filters.max_fee ?? ''}
          onChange={(e) => updateFilter('max_fee', e.target.value)}
          placeholder="e.g. 5000"
          className={selectClass}
        />
      </div>

      <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E7E1D7] bg-[#FFFAF4] px-3.5 py-2.5 text-sm font-medium text-brand-ink transition-colors hover:border-[#B8860B]/40">
        <span>Verified tutors only</span>
        <input
          type="checkbox"
          checked={Boolean(filters.verified_only)}
          onChange={(e) => updateFilter('verified_only', e.target.checked)}
          className="h-4 w-4 rounded border-[#DFC9A6] accent-[#1A1A1A]"
        />
      </label>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="btn-secondary w-full gap-1.5 py-2 text-xs"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear all filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="container-page pb-24 pt-10 sm:pt-12">
      {/* Header + AI Search Bar */}
      <div className="flex flex-col gap-5 border-b border-[#E7E1D7]/80 pb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold">
            Discovery & Results
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-[-0.03em] text-brand-ink sm:text-4xl">
            Find Local Tutors in Bhopal
          </h1>
          <p className="mt-1.5 text-sm text-brand-muted">
            Search across Arera Colony, MP Nagar, Kolar Road, Shahpura, and more — or refine with
            the sidebar.
          </p>
        </div>

        <form onSubmit={handleAiSubmit} className="max-w-3xl" role="search">
          <div className="flex items-center gap-2 rounded-full border border-[#E7E1D7] bg-white/90 p-1.5 pl-4 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_10px_28px_-12px_rgba(26,26,26,0.1)] backdrop-blur-md transition-all focus-within:border-[#B8860B]/55 focus-within:shadow-[0_0_0_4px_rgba(234,216,188,0.45)]">
            <Sparkles className="h-4 w-4 shrink-0 text-brand-gold" />
            <input
              type="text"
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              placeholder="Try: Verified Class 10 CBSE Maths tutor in Arera Colony under 5k"
              className="w-full bg-transparent py-2 text-sm text-brand-ink placeholder:text-brand-muted/85 focus:outline-none"
            />
            {aiQuery && (
              <button
                type="button"
                aria-label="Clear search query"
                onClick={() => {
                  setAiQuery('');
                  setParsedLabels([]);
                }}
                className="rounded-full p-1.5 text-brand-muted hover:bg-[#F8F6F1] hover:text-brand-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="submit"
              disabled={parsingAi}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-ink px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-neutral-800 active:scale-[0.98] disabled:opacity-60"
            >
              <Search className="h-3.5 w-3.5" />
              <span>{parsingAi ? 'Parsing…' : 'Search'}</span>
            </button>
          </div>

          {/* Extracted Filter Chips */}
          {parsedLabels.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 pl-2">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-gold">
                <Sparkles className="h-3 w-3" />
                Auto-applied:
              </span>
              {parsedLabels.map((chip) => (
                <button
                  key={`${chip.key}-${chip.label}`}
                  type="button"
                  onClick={() => removeParsedChip(chip.key)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#DFC9A6] bg-[#EAD8BC]/45 px-2.5 py-1 text-xs font-medium text-brand-ink transition-colors hover:border-[#B8860B] hover:bg-[#EAD8BC]/70"
                >
                  {chip.label}
                  <X className="h-3 w-3 text-brand-muted" />
                </button>
              ))}
            </div>
          )}
        </form>
      </div>

      {/* Main Grid: Filter Sidebar + Results */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="card-surface sticky top-24 p-5">
            <div className="mb-4 flex items-center justify-between border-b border-[#E7E1D7]/80 pb-3">
              <h2 className="font-heading text-sm font-bold text-brand-ink">Filters</h2>
              {activeFilterCount > 0 && (
                <span className="badge-beige py-0.5 text-[11px]">{activeFilterCount} active</span>
              )}
            </div>
            {renderFilterControls()}
          </div>
        </aside>

        {/* Results Column */}
        <div className="lg:col-span-9">
          {/* Toolbar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="btn-secondary gap-2 py-2 lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="rounded-full bg-brand-ink px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <p className="text-sm text-brand-muted">
                {loading ? (
                  'Loading tutors…'
                ) : (
                  <>
                    <span className="font-semibold text-brand-ink">{tutors.length}</span>{' '}
                    {tutors.length === 1 ? 'tutor' : 'tutors'} found
                  </>
                )}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="tutor-sort" className="text-xs font-medium text-brand-muted">
                Sort:
              </label>
              <select
                id="tutor-sort"
                value={filters.sort || ''}
                onChange={(e) => updateFilter('sort', e.target.value as TutorSortOption)}
                className="rounded-xl border border-[#E7E1D7] bg-white/90 px-3 py-2 text-xs font-medium text-brand-ink focus:border-[#B8860B] focus:outline-none"
              >
                <option value="">Recommended</option>
                <option value="rating">Top Rated</option>
                <option value="fee_low">Fee: Low to High</option>
                <option value="fee_high">Fee: High to Low</option>
                <option value="experience">Most Experienced</option>
              </select>
            </div>
          </div>

          {error ? (
            <div className="card-surface p-10 text-center">
              <p className="font-heading text-lg font-semibold text-brand-ink">Backend Offline</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-brand-muted">{error}</p>
            </div>
          ) : loading ? (
            <div className="grid gap-5 sm:grid-cols-2">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="card-surface h-64 animate-pulse p-6">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-2xl bg-[#EAD8BC]/45" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-2/3 rounded bg-[#E7E1D7]/70" />
                      <div className="h-3 w-1/2 rounded bg-[#E7E1D7]/50" />
                    </div>
                  </div>
                  <div className="mt-6 h-16 rounded-xl bg-[#F8F6F1]" />
                </div>
              ))}
            </div>
          ) : tutors.length === 0 ? (
            <div className="card-surface p-10 text-center sm:p-14">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DFC9A6] bg-[#EAD8BC]/40 text-brand-gold">
                <Search className="h-5 w-5" />
              </div>
              <p className="mt-5 font-heading text-xl font-bold tracking-[-0.02em] text-brand-ink">
                No matching tutors found
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
                We couldn’t find any Bhopal tutors matching this exact combination. Try broadening
                your locality, relaxing the fee cap, or exploring all verified educators.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="btn-primary gap-2 px-5"
                >
                  <RotateCcw className="h-4 w-4" />
                  Clear All Filters
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAiQuery('');
                    setParsedLabels([]);
                    setFilters({ ...DEFAULT_FILTERS, verified_only: true });
                  }}
                  className="btn-secondary gap-2 px-5"
                >
                  <ShieldCheck className="h-4 w-4 text-brand-gold" />
                  Browse All Verified Tutors
                </button>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {tutors.map((tutor) => (
                <TutorCard
                  key={tutor.id}
                  tutor={tutor}
                  isCompared={compared.some((c) => c.id === tutor.id)}
                  compareDisabled={compared.length >= 3}
                  onToggleCompare={toggleCompare}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-end bg-brand-ink/40 lg:hidden"
            onClick={() => setMobileFiltersOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-xs flex-col overflow-y-auto border-l border-[#E7E1D7] bg-[#FFFAF4] p-5 shadow-elevated"
            >
              <div className="mb-4 flex items-center justify-between border-b border-[#E7E1D7] pb-3">
                <h2 className="font-heading text-lg font-bold text-brand-ink">Filters</h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="rounded-lg p-1.5 text-brand-muted hover:bg-white hover:text-brand-ink"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {renderFilterControls()}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="btn-primary mt-6 w-full"
              >
                Show {tutors.length} {tutors.length === 1 ? 'Tutor' : 'Tutors'}
              </button>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side-by-Side Compare Drawer */}
      <CompareDrawer
        tutors={compared}
        onRemove={(id) => setCompared((prev) => prev.filter((t) => t.id !== id))}
        onClear={() => setCompared([])}
      />
    </div>
  );
}
