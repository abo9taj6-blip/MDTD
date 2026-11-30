export type CostType =
  | 'free'
  | 'paid'
  | 'audit_free_paid_cert'
  | 'unspecified';

export type CertificateStatus = 'available' | 'unavailable' | 'unspecified';

export type CourseLevel =
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'unspecified';

export type ContentType =
  | 'course'
  | 'track'
  | 'program'
  | 'professional_certificate'
  | 'unspecified';

export type DeliveryMode =
  | 'self_paced'
  | 'scheduled'
  | 'hybrid'
  | 'unspecified';

export type VerificationStatus =
  | 'verified_from_source'
  | 'recently_verified'
  | 'demo'
  | 'needs_review';

export type CourseUrlType =
  | 'official_course'
  | 'official_platform_catalog'
  | 'demo_placeholder';

export interface Course {
  id: string;
  title: string;
  original_title: string;
  platform: string;
  platform_url: string;
  course_url: string;
  url_type: CourseUrlType;
  description: string;
  short_description: string;
  category: string;
  subcategory: string;
  skills: string[];
  language: string;
  subtitles_languages: string[];
  cost_type: CostType;
  price: number | null;
  currency: string | null;
  duration_hours: number | null;
  duration_text: string;
  is_duration_estimated: boolean;
  certificate_status: CertificateStatus;
  certificate_details: string;
  level: CourseLevel;
  content_type: ContentType;
  delivery_mode: DeliveryMode;
  rating: number | null;
  rating_source: string | null;
  last_verified_at: string | null;
  data_source: string;
  is_demo: boolean;
  verification_status: VerificationStatus;
  is_featured?: boolean;
  cover_image?: string;
  is_live_result?: boolean;
  match_reason?: string;
}

export type DurationRange = 'all' | 'short' | 'medium' | 'long' | 'unspecified';

export type SortOption = 'relevance' | 'newest_verified' | 'shortest' | 'price_asc';

export type ViewMode = 'grid' | 'list';

export interface CourseFilterQuery {
  q?: string;
  category?: string;
  platform?: string;
  cost_type?: CostType | 'all';
  language?: string;
  duration?: DurationRange;
  certificate_status?: CertificateStatus | 'all';
  level?: CourseLevel | 'all';
  content_type?: ContentType | 'all';
  delivery_mode?: DeliveryMode | 'all';
  sort?: SortOption;
  page?: number;
  pageSize?: number;
}

export interface CourseSearchResponse {
  items: Course[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  isSimulatedError?: boolean;
}

export interface DirectoryStats {
  totalCourses: number;
  totalPlatforms: number;
  totalCategories: number;
  verifiedCount: number;
  demoCount: number;
  needsReviewCount: number;
  lastCatalogUpdate: string | null;
}

export interface PlatformInfo {
  id: string;
  name: string;
  arabicName?: string;
  region: 'global' | 'arabic';
  officialUrl: string;
  description: string;
  typicalModel: string;
  integrationReadiness: 'public_catalog' | 'api_partner_needed' | 'structured_import';
  courseCount?: number;
}

export interface SyncJobMetadata {
  jobId: string;
  status: 'not_configured' | 'idle' | 'scheduled' | 'active';
  lastRunAt: string | null;
  nextScheduledRunAt: string | null;
  recordsChecked: number;
  recordsUpdated: number;
  errorsCount: number;
  notes: string;
}

export type CorrectionIssueType =
  | 'broken_link'
  | 'cost_change'
  | 'certificate_change'
  | 'other';

export interface CourseSuggestionPayload {
  submissionType: 'new_course' | 'correction';
  issueType?: CorrectionIssueType;
  courseId?: string;
  courseTitle: string;
  platformName: string;
  courseUrl: string;
  category: string;
  details: string;
  submitterNote?: string;
  submittedAt: string;
}

export interface CourseSuggestionRecord extends CourseSuggestionPayload {
  referenceId: string;
  storageMode: 'server' | 'local';
}

export type AdvisorBudgetPreference = 'free' | 'free_with_cert' | 'paid_or_any';

export interface CourseRecommendationCriteria {
  category?: string;
  level?: CourseLevel | 'all';
  language?: string;
  budget?: AdvisorBudgetPreference;
  duration?: DurationRange;
}

export interface CourseRecommendationItem {
  course: Course;
  matchScore: number;
  reasons: string[];
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface LiveCourseSearchQuery {
  q: string;
  category?: string;
  language?: string;
  cost_type?: CostType | 'all';
  certificate_status?: CertificateStatus | 'all';
  duration?: DurationRange;
  level?: CourseLevel | 'all';
  content_type?: ContentType | 'all';
  delivery_mode?: DeliveryMode | 'all';
  platform?: string;
  sort?: SortOption;
}

export interface LiveCourseSearchResponse {
  query: string;
  summary: string;
  items: Course[];
  sources: GroundingSource[];
  searchedAt: string;
}
