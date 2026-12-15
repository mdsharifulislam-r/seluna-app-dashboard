// ---------- Envelope ----------
export interface Pagination {
  total: number;
  limit: number;
  page: number;
  totalPage: number;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  pagination?: Pagination;
  data: T;
}

export interface ApiErrorItem {
  path: string | number;
  message: string;
}

export interface ApiError {
  status?: number | string;
  message: string;
  errorMessages: ApiErrorItem[];
}

export interface Paginated<T> {
  data: T[];
  pagination: Pagination;
}

export interface ListParams {
  page?: number;
  limit?: number;
  searchTerm?: string;
  sort?: string;
}

export type Role = 'ADMIN' | 'SUPER_ADMIN' | 'USER' | string;
export type ContentStatus = 'pending' | 'active' | 'deleted' | 'completed';

// ---------- Auth / admin ----------
export interface LoginResponse {
  accessToken: string;
  role: Role;
}

export interface AdminProfile {
  _id: string;
  name: string;
  email: string;
  contact?: string;
  image?: string;
  role: Role;
  status: string;
  createdAt: string;
}

// ---------- Users ----------
export interface UserSubscriptionSummary {
  name: string;
  price: number;
  status: string;
  startDate: string;
  endDate: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  contact?: string;
  image?: string;
  gallery?: string[];
  bio?: string;
  age?: number;
  date_of_birth?: string;
  city?: string;
  country?: string;
  interests?: string[];
  languages?: string[];
  status: 'active' | 'suspended' | string;
  is_suspended?: boolean;
  /** email verified (OTP) */
  verified?: boolean;
  is_onboarding_completed?: boolean;
  createdAt: string;
  subscription?: UserSubscriptionSummary | null;
  gender?: string | null;
  // identity + age + women-only verification (Veriff)
  identity_verified?: boolean;
  age_verified?: boolean;
  verification_status?: VerificationStatus;
  verification_decline_reason?: VerificationDeclineReason | null;
  verification_provider?: string | null;
  verified_at?: string | null;
}

export type VerificationStatus =
  | 'none'
  | 'pending'
  | 'approved'
  | 'declined'
  | 'expired'
  | 'abandoned'
  | 'resubmission_requested'
  | 'review'
  | 'manual_review_requested';

export type VerificationDeclineReason = 'veriff_declined' | 'under_age' | 'gender_not_eligible';

export interface IdentityStatus {
  verified: boolean;
  identity_verified: boolean;
  age_verified: boolean;
  verification_status: VerificationStatus;
  verification_decline_reason: VerificationDeclineReason | null;
  verification_provider: string | null;
  verified_at: string | null;
}

export interface UserMini {
  _id: string;
  name: string;
  email: string;
  image?: string;
  contact?: string;
  city?: string;
  country?: string;
  status?: string;
  verified?: boolean;
}

export interface UserDetails {
  user: User;
  stats: { trips: number; events_created: number; events_joined: number; friends: number };
  recent_trips: Trip[];
  recent_events: EventItem[];
  subscription_history: Subscription[];
}

export interface UsersQuery extends ListParams {
  status?: 'active' | 'suspended';
  verified?: 'true' | 'false';
  identity_verified?: 'true' | 'false';
  verification_status?: VerificationStatus;
}

// ---------- Trips ----------
export interface Trip {
  _id: string;
  name: string;
  description?: string;
  cover_image?: string;
  status: ContentStatus;
  is_public: boolean;
  city?: string;
  country?: string;
  start_date?: string;
  end_date?: string;
  travel_type?: string[];
  looking_for?: string[];
  createdAt: string;
  user?: UserMini;
}

export interface TripsQuery extends ListParams {
  status?: ContentStatus;
  is_public?: 'true' | 'false';
  user?: string;
}

// ---------- Events ----------
export interface EventItem {
  _id: string;
  title: string;
  category?: string;
  about?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  city?: string;
  country?: string;
  max_joiners?: number;
  total_joined?: number;
  languages?: string[];
  cover_image?: string;
  min_age?: number;
  max_age?: number | 'any';
  is_paid?: boolean;
  open_to_join?: boolean;
  status: ContentStatus;
  author?: UserMini;
  createdAt: string;
}

export interface EventsQuery extends ListParams {
  status?: ContentStatus;
  category?: string;
  is_paid?: 'true' | 'false';
  author?: string;
}

export interface EventMember {
  _id: string;
  createdAt: string;
  user: UserMini;
}

// ---------- Deals ----------
export interface Deal {
  _id: string;
  title: string;
  description?: string;
  ref_url?: string;
  image?: string;
  address?: string;
  location?: unknown;
  discount_percent?: number;
  coupon_code?: string;
  status?: string;
  createdAt: string;
}

// ---------- Plans ----------
export type PlanCategory = 'week' | 'month' | 'year';

export interface Plan {
  _id: string;
  name: string;
  subtitle?: string;
  price: number;
  features: string[];
  status: 'active' | 'inactive' | string;
  category: PlanCategory;
  duration: number;
  priceId?: string;
  productId?: string;
  paymentLink?: string;
  createdAt: string;
}

export interface PlanInput {
  name: string;
  subtitle: string;
  price: number;
  features: string[];
  category: PlanCategory;
  duration: number;
}

// ---------- Subscriptions ----------
export interface Subscription {
  _id: string;
  name: string;
  price: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'inactive' | 'expired' | string;
  subscriptionId?: string;
  txId?: string;
  createdAt: string;
  user?: UserMini;
  plan?: { _id: string; name: string; price?: number; category?: PlanCategory; duration?: number; status?: string };
}

export interface SubscriptionsQuery extends ListParams {
  status?: 'active' | 'inactive' | 'expired';
  plan?: string;
  include_demo?: 'true';
}

// ---------- Dashboard ----------
export interface Overview {
  users: {
    total: number;
    active: number;
    suspended: number;
    unverified: number;
    new_this_month: number;
    growth_percent: number;
  };
  trips: { total: number; active: number };
  events: { total: number; upcoming: number };
  subscriptions: { active: number };
  revenue: { currency: string; total: number; total_payments: number; this_month: number; growth_percent: number };
  deals: { active: number };
  plans: { active: number };
  recent_users: User[];
  recent_payments: Subscription[];
}

export interface MonthCount {
  month: string;
  count: number;
}

export interface Statistics {
  year: number;
  users: MonthCount[];
  trips: MonthCount[];
  events: MonthCount[];
  revenue: { month: string; revenue: number; subscriptions: number }[];
  plan_distribution: { plan: string; name: string; count: number; revenue: number }[];
}

// ---------- Notifications ----------
export interface AppNotification {
  _id: string;
  title: string;
  message: string;
  filePath?: string;
  referenceId?: string;
  isRead: boolean;
  createdAt: string;
  data?: { kind?: string; userId?: string; [key: string]: unknown };
}

export interface NotificationList {
  unreadCount: number;
  data: AppNotification[];
  pagination: Pagination;
}

export type Audience = 'all' | 'subscribers' | 'non_subscribers' | 'specific';

export interface Broadcast {
  _id: string;
  title: string;
  message: string;
  audience: Audience;
  recipients_count: number;
  createdAt: string;
  sent_by?: { name: string; email: string; image?: string };
}

export interface BroadcastInput {
  title: string;
  message: string;
  audience: Audience;
  userIds?: string[];
}

// ---------- Admins ----------
export interface AdminAccount {
  _id: string;
  name: string;
  email: string;
  contact?: string;
  image?: string;
  role: Role;
  status?: string;
  createdAt: string;
}

// ---------- Legal ----------
export type LegalType = 'terms' | 'privacy' | 'community-guideline' | 'help';

// ---------- FAQ ----------
export interface Faq {
  _id: string;
  question: string;
  answer: string;
  category?: string;
  order?: number;
}

export interface FaqInput {
  question: string;
  answer: string;
  category?: string;
  order?: number;
}

export interface SupportInfo {
  email: string | null;
  responseTime: string | null;
}

export interface FaqList {
  data: Faq[];
  support: SupportInfo;
}
