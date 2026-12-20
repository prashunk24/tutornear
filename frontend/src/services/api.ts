import type {
  AdminOverview,
  AdminReportItem,
  AdminVerificationItem,
  AuthResponse,
  AuthUser,
  CreateEnquiryPayload,
  Enquiry,
  EnquiryMessage,
  RegisterPayload,
  SavedTutorItem,
  TutorSelfProfile,
} from '../types/auth';
import type {
  LookupsResponse,
  ParseSearchResponse,
  TutorDetail,
  TutorFilterParams,
  TutorListResponse,
} from '../types/tutor';

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');
export const TOKEN_STORAGE_KEY = 'tutornear_auth_token';

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  params?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  skipAuth?: boolean;
}

function buildUrl(path: string, params?: RequestOptions['params']): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${API_BASE_URL}${normalizedPath}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
}

function extractErrorMessage(data: unknown, fallback: string): string {
  if (typeof data === 'object' && data !== null) {
    const record = data as Record<string, unknown>;
    if (typeof record.detail === 'string') return record.detail;
    if (Array.isArray(record.non_field_errors) && typeof record.non_field_errors[0] === 'string') {
      return record.non_field_errors[0];
    }
    const firstKey = Object.keys(record)[0];
    if (firstKey) {
      const value = record[firstKey];
      if (Array.isArray(value) && typeof value[0] === 'string') {
        return `${firstKey.replace(/_/g, ' ')}: ${value[0]}`;
      }
      if (typeof value === 'string') return value;
    }
  }
  return fallback || 'Request failed';
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { params, body, headers, skipAuth = false, ...rest } = options;
  const url = buildUrl(path, params);

  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has('Accept')) {
    requestHeaders.set('Accept', 'application/json');
  }
  if (body !== undefined && !(body instanceof FormData) && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  if (!skipAuth && !requestHeaders.has('Authorization')) {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      requestHeaders.set('Authorization', `Token ${token}`);
    }
  }

  const response = await fetch(url, {
    credentials: 'include',
    ...rest,
    headers: requestHeaders,
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null);

  if (!response.ok) {
    throw new ApiError(extractErrorMessage(data, response.statusText), response.status, data);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'DELETE' }),
};

// Health & Public Discovery
export interface HealthCheckResponse {
  status: string;
  service: string;
}

export const checkApiHealth = () => api.get<HealthCheckResponse>('/health/');
export const fetchLookups = () => api.get<LookupsResponse>('/lookups/');

export function fetchTutors(params: TutorFilterParams = {}): Promise<TutorListResponse> {
  return api.get<TutorListResponse>('/tutors/', {
    params: {
      class_level: params.class_level,
      subject: params.subject,
      board: params.board,
      locality: params.locality,
      provider_type: params.provider_type,
      teaching_mode: params.teaching_mode,
      verified_only: params.verified_only ? 'true' : undefined,
      max_fee: params.max_fee,
      search: params.search,
      sort: params.sort,
    },
  });
}

export const fetchTutorDetail = (id: string | number) => api.get<TutorDetail>(`/tutors/${id}/`);
export const parseAiSearch = (query: string) =>
  api.post<ParseSearchResponse>('/ai/parse-search/', { query });

// Auth
export const loginApi = (email: string, password: string) =>
  api.post<AuthResponse>('/auth/login/', { email, password }, { skipAuth: true });
export const registerApi = (payload: RegisterPayload) =>
  api.post<AuthResponse>('/auth/register/', payload, { skipAuth: true });
export const logoutApi = () => api.post<{ detail: string }>('/auth/logout/', {});
export const fetchMe = () => api.get<AuthUser>('/auth/me/');
export const updateMe = (payload: Partial<Pick<AuthUser, 'full_name' | 'default_class' | 'default_board' | 'default_locality'>>) =>
  api.patch<AuthUser>('/auth/me/', payload);

// Parent / Student
export const fetchEnquiries = () => api.get<Enquiry[]>('/enquiries/');
export const createEnquiry = (payload: CreateEnquiryPayload) =>
  api.post<Enquiry>('/enquiries/', payload);
export const sendEnquiryMessage = (enquiryId: number, body: string) =>
  api.post<EnquiryMessage>(`/enquiries/${enquiryId}/messages/`, { body });
export const submitEnquiryReview = (enquiryId: number, rating: number, comment: string) =>
  api.post(`/enquiries/${enquiryId}/review/`, { rating, comment });
export const toggleSavedTutor = (tutorId: number) =>
  api.post<{ saved: boolean; tutor_id: number }>(`/tutors/${tutorId}/save/`, {});
export const fetchSavedTutors = () => api.get<SavedTutorItem[]>('/saved-tutors/');
export const submitReport = (payload: {
  reported_user?: number;
  reported_review?: number;
  reason: string;
}) => api.post('/reports/', payload);

// Tutor / Coaching Centre
export const fetchTutorSelfProfile = () => api.get<TutorSelfProfile>('/tutor/profile/');
export const updateTutorSelfProfile = (payload: Record<string, unknown>) =>
  api.patch<TutorSelfProfile>('/tutor/profile/', payload);
export const fetchTutorEnquiries = () => api.get<Enquiry[]>('/tutor/enquiries/');
export const updateTutorEnquiryStatus = (
  enquiryId: number,
  status: 'accepted' | 'declined' | 'completed',
) => api.patch<Enquiry>(`/tutor/enquiries/${enquiryId}/`, { status });

// Admin
export const fetchAdminOverview = () => api.get<AdminOverview>('/admin/overview/');
export const fetchAdminVerifications = (statusFilter = 'all') =>
  api.get<{ count: number; results: AdminVerificationItem[] }>('/admin/verifications/', {
    params: { status: statusFilter },
  });
export const updateAdminVerification = (
  tutorId: number,
  payload: { verification_status: 'verified' | 'rejected' | 'pending'; verification_note?: string },
) => api.patch<AdminVerificationItem>(`/admin/verifications/${tutorId}/`, payload);
export const fetchAdminReports = (statusFilter = 'all') =>
  api.get<{ count: number; results: AdminReportItem[] }>('/admin/reports/', {
    params: { status: statusFilter },
  });
export const updateAdminReport = (
  reportId: number,
  payload: { status: 'open' | 'reviewing' | 'resolved' | 'dismissed'; suspend_user?: boolean },
) => api.patch(`/admin/reports/${reportId}/`, payload);
