import type { TutorDetail, TutorSummary } from './tutor';

export type UserRole = 'parent_student' | 'tutor' | 'admin';

export interface AuthUser {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  account_status: 'active' | 'suspended';
  default_class: string;
  default_board: string;
  default_locality: string;
  tutor_profile_id: number | null;
  date_joined: string;
}

export interface AuthResponse {
  token: string;
  access: string;
  role: UserRole;
  user: AuthUser;
}

export interface RegisterPayload {
  email: string;
  password: string;
  full_name: string;
  role: 'parent_student' | 'tutor';
  default_class?: string;
  default_board?: string;
  default_locality?: string;
  provider_type?: 'individual' | 'coaching_centre';
  centre_name?: string;
}

export type EnquiryStatus = 'pending' | 'accepted' | 'declined' | 'completed' | 'cancelled';

export interface EnquiryMessage {
  id: number;
  enquiry: number;
  sender: number;
  sender_name: string;
  sender_role: UserRole;
  body: string;
  is_read: boolean;
  created_at: string;
}

export interface EnquiryReviewSummary {
  id: number;
  rating: number;
  comment: string;
  created_at: string;
}

export interface Enquiry {
  id: number;
  parent_student: number;
  parent_name: string;
  tutor: number;
  tutor_name: string;
  tutor_initials: string;
  tutor_locality: string;
  class_level: number | null;
  class_level_name: string;
  subject: number | null;
  subject_name: string;
  board: number | null;
  board_name: string;
  preferred_mode: string;
  message: string;
  status: EnquiryStatus;
  messages: EnquiryMessage[];
  review: EnquiryReviewSummary | null;
  created_at: string;
  updated_at: string;
}

export interface CreateEnquiryPayload {
  tutor: number;
  class_level?: string;
  subject?: string;
  board?: string;
  preferred_mode?: string;
  message: string;
}

export interface TutorSelfProfile extends TutorDetail {
  verification_doc_url: string;
  verification_note: string;
}

export interface AdminOverview {
  total_users: number;
  total_tutors: number;
  verified_tutors: number;
  pending_verifications: number;
  open_reports: number;
  total_enquiries: number;
  completed_enquiries: number;
}

export interface AdminVerificationItem {
  id: number;
  user_id: number;
  display_name: string;
  full_name: string;
  email: string;
  provider_type: 'individual' | 'coaching_centre';
  centre_name: string;
  current_profession: string;
  locality: string;
  verification_status: 'unverified' | 'pending' | 'verified' | 'rejected';
  verification_doc_url: string;
  verification_note: string;
  updated_at: string;
}

export interface AdminReportItem {
  id: number;
  reporter_name: string;
  reporter_email: string;
  reported_user_id: number | null;
  reported_user_name: string | null;
  reported_user_email: string | null;
  reported_user_status: 'active' | 'suspended' | null;
  reported_review_id: number | null;
  reported_review_comment: string | null;
  reported_review_rating: number | null;
  reason: string;
  status: 'open' | 'reviewing' | 'resolved' | 'dismissed';
  created_at: string;
}

export type SavedTutorItem = TutorSummary;
