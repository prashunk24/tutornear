export interface ClassLevel {
  id: number;
  name: string;
  slug: string;
  sort_order: number;
}

export interface Subject {
  id: number;
  name: string;
  slug: string;
}

export interface Board {
  id: number;
  name: string;
  slug: string;
}

export interface Locality {
  id: number;
  name: string;
  city: string;
  state: string;
  pincode: string;
  slug: string;
  latitude: string | null;
  longitude: string | null;
}

export interface LookupsResponse {
  class_levels: ClassLevel[];
  subjects: Subject[];
  boards: Board[];
  localities: Locality[];
}

export type ProviderType = 'individual' | 'coaching_centre';
export type FeeUnit = 'month' | 'hour';
export type TeachingMode = 'home' | 'classroom' | 'both';
export type AvailabilityStatus = 'accepting' | 'limited' | 'full';
export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';
export type TutorSortOption = '' | 'rating' | 'fee_low' | 'fee_high' | 'experience';

export interface TutorSummary {
  id: number;
  display_name: string;
  full_name: string;
  initials: string;
  provider_type: ProviderType;
  centre_name: string;
  current_profession: string;
  experience_years: number;
  fee_amount: number | null;
  fee_unit: FeeUnit;
  teaching_mode: TeachingMode;
  locality: Locality | null;
  latitude: number | null;
  longitude: number | null;
  availability_status: AvailabilityStatus;
  offers_free_demo: boolean;
  profile_photo_url: string;
  verification_status: VerificationStatus;
  class_levels: ClassLevel[];
  subjects: Subject[];
  boards: Board[];
  average_rating: number | null;
  review_count: number;
  updated_at: string;
}

export interface TutorReview {
  id: number;
  rating: number;
  comment: string;
  reviewer_name: string;
  class_level: string | null;
  subject: string | null;
  created_at: string;
}

export interface TutorDetail extends TutorSummary {
  bio: string;
  batch_timings: string;
  reviews: TutorReview[];
}

export interface TutorListResponse {
  count: number;
  results: TutorSummary[];
}

export interface TutorFilterParams {
  class_level?: string;
  subject?: string;
  board?: string;
  locality?: string;
  provider_type?: string;
  teaching_mode?: string;
  verified_only?: boolean;
  max_fee?: string | number;
  search?: string;
  sort?: TutorSortOption;
}

export interface ParsedSearchLabel {
  key: keyof TutorFilterParams;
  label: string;
}

export interface ParseSearchResponse {
  query: string;
  filters: Partial<Record<keyof TutorFilterParams, string | number | boolean>>;
  labels: ParsedSearchLabel[];
  method: string;
}
