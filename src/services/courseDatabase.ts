import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveCourseCover } from '../data/courseCovers.ts';
import { MOCK_COURSES } from '../data/mockCourses.ts';
import type {
  CertificateStatus,
  ContentType,
  CostType,
  Course,
  CourseLevel,
  CourseUrlType,
  DeliveryMode,
  PlatformInfo,
  VerificationStatus,
} from '../types/course.ts';
import { safeExternalUrl } from '../utils/arabicLabels.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');

const JSON_DB_CANDIDATES = [
  path.resolve(ROOT_DIR, 'data', 'courses.json'),
  path.resolve(ROOT_DIR, 'src', 'data', 'courses.json'),
];

const ALLOWED_URL_TYPES = new Set<CourseUrlType>([
  'official_course',
  'official_platform_catalog',
  'demo_placeholder',
]);

const ALLOWED_COST_TYPES = new Set<CostType>([
  'free',
  'paid',
  'audit_free_paid_cert',
  'unspecified',
]);

const ALLOWED_CERT_STATUSES = new Set<CertificateStatus>([
  'available',
  'unavailable',
  'unspecified',
]);

const ALLOWED_LEVELS = new Set<CourseLevel>([
  'beginner',
  'intermediate',
  'advanced',
  'unspecified',
]);

const ALLOWED_CONTENT_TYPES = new Set<ContentType>([
  'course',
  'track',
  'program',
  'professional_certificate',
  'unspecified',
]);

const ALLOWED_DELIVERY_MODES = new Set<DeliveryMode>([
  'self_paced',
  'scheduled',
  'hybrid',
  'unspecified',
]);

const ALLOWED_VERIFICATION_STATUSES = new Set<VerificationStatus>([
  'verified_from_source',
  'recently_verified',
  'demo',
  'needs_review',
]);

function readCleanString(val: unknown): string {
  return typeof val === 'string' ? val.trim() : '';
}

function readStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string')
    .map((s) => s.trim())
    .filter(Boolean);
}

function derivePlatformUrl(courseUrl: string, rawPlatformUrl: unknown): string {
  const explicit = safeExternalUrl(typeof rawPlatformUrl === 'string' ? rawPlatformUrl : null);
  if (explicit) return explicit;
  try {
    return new URL(courseUrl).origin;
  } catch {
    return courseUrl;
  }
}

export function normalizeCourseRecord(
  raw: unknown,
  index: number,
  sourceLabel = 'قاعدة بيانات MDTD (JSON)'
): { course: Course | null; warnings: string[] } {
  const warnings: string[] = [];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { course: null, warnings: [`السجل رقم ${index + 1}: ليس كائن JSON صالحًا.`] };
  }

  const obj = raw as Record<string, unknown>;
  const id = readCleanString(obj.id) || `json-course-${index + 1}`;
  const title = readCleanString(obj.title);
  const platform = readCleanString(obj.platform);
  const rawCourseUrl = readCleanString(obj.course_url);
  const courseUrl = safeExternalUrl(rawCourseUrl);

  if (!title) {
    warnings.push(`السجل (${id}): العنوان (title) مفقود.`);
    return { course: null, warnings };
  }
  if (!platform) {
    warnings.push(`السجل (${id}): اسم المنصة (platform) مفقود.`);
    return { course: null, warnings };
  }
  if (!courseUrl) {
    warnings.push(`السجل (${id}): رابط الدورة (course_url) غير صالح أو لا يبدأ بـ https:// أو http://.`);
    return { course: null, warnings };
  }

  const category = readCleanString(obj.category) || 'المهارات الإدارية والمهنية';
  const subcategory = readCleanString(obj.subcategory) || category;
  const originalTitle = readCleanString(obj.original_title) || title;
  const rawDesc = readCleanString(obj.description);
  const rawShortDesc = readCleanString(obj.short_description);
  const shortDesc =
    rawShortDesc ||
    (rawDesc
      ? rawDesc.slice(0, 160) + (rawDesc.length > 160 ? '...' : '')
      : `دورة تدريبية عبر منصة ${platform} في تخصص ${category}.`);
  const description = rawDesc || shortDesc;

  const rawSkills = readStringArray(obj.skills);
  const skills = rawSkills.length > 0 ? rawSkills : [category, subcategory];
  const language = readCleanString(obj.language) || 'العربية';
  const subtitles = readStringArray(obj.subtitles_languages);

  const rawCostType = readCleanString(obj.cost_type) as CostType;
  const costType: CostType = ALLOWED_COST_TYPES.has(rawCostType) ? rawCostType : 'unspecified';

  const price =
    typeof obj.price === 'number' && Number.isFinite(obj.price) && obj.price >= 0
      ? obj.price
      : null;
  const currency = readCleanString(obj.currency) || (price !== null ? 'USD' : null);

  const durationHours =
    typeof obj.duration_hours === 'number' &&
    Number.isFinite(obj.duration_hours) &&
    obj.duration_hours > 0
      ? obj.duration_hours
      : null;
  const durationText =
    readCleanString(obj.duration_text) ||
    (durationHours !== null ? `${durationHours} ساعة` : 'تُحدَّد في المنصة');

  const rawCertStatus = readCleanString(obj.certificate_status) as CertificateStatus;
  const certificateStatus: CertificateStatus = ALLOWED_CERT_STATUSES.has(rawCertStatus)
    ? rawCertStatus
    : 'unspecified';

  const certificateDetails =
    readCleanString(obj.certificate_details) ||
    (certificateStatus === 'available'
      ? `تتيح منصة ${platform} شهادة إتمام وفق شروط المساق.`
      : 'تُراجع حالة الشهادة من صفحة الدورة لدى المنصة.');

  const rawLevel = readCleanString(obj.level) as CourseLevel;
  const level: CourseLevel = ALLOWED_LEVELS.has(rawLevel) ? rawLevel : 'unspecified';

  const rawContentType = readCleanString(obj.content_type) as ContentType;
  const contentType: ContentType = ALLOWED_CONTENT_TYPES.has(rawContentType)
    ? rawContentType
    : 'course';

  const rawDeliveryMode = readCleanString(obj.delivery_mode) as DeliveryMode;
  const deliveryMode: DeliveryMode = ALLOWED_DELIVERY_MODES.has(rawDeliveryMode)
    ? rawDeliveryMode
    : 'self_paced';

  const rawUrlType = readCleanString(obj.url_type) as CourseUrlType;
  const urlType: CourseUrlType = ALLOWED_URL_TYPES.has(rawUrlType)
    ? rawUrlType
    : 'official_course';

  const rawVerStatus = readCleanString(obj.verification_status) as VerificationStatus;
  const verificationStatus: VerificationStatus = ALLOWED_VERIFICATION_STATUSES.has(rawVerStatus)
    ? rawVerStatus
    : 'verified_from_source';

  const rating =
    typeof obj.rating === 'number' && Number.isFinite(obj.rating) && obj.rating >= 0 && obj.rating <= 5
      ? obj.rating
      : null;
  const ratingSource = readCleanString(obj.rating_source) || (rating !== null ? platform : null);

  const rawCover = readCleanString(obj.cover_image);
  const validCover = rawCover.startsWith('/src/assets/images/')
    ? rawCover
    : safeExternalUrl(rawCover);

  const course: Course = {
    id,
    title,
    original_title: originalTitle,
    platform,
    platform_url: derivePlatformUrl(courseUrl, obj.platform_url),
    course_url: courseUrl,
    url_type: urlType,
    description,
    short_description: shortDesc,
    category,
    subcategory,
    skills,
    language,
    subtitles_languages: subtitles,
    cost_type: costType,
    price,
    currency,
    duration_hours: durationHours,
    duration_text: durationText,
    is_duration_estimated:
      typeof obj.is_duration_estimated === 'boolean'
        ? obj.is_duration_estimated
        : durationHours === null,
    certificate_status: certificateStatus,
    certificate_details: certificateDetails,
    level,
    content_type: contentType,
    delivery_mode: deliveryMode,
    rating,
    rating_source: ratingSource,
    last_verified_at:
      readCleanString(obj.last_verified_at) || new Date().toISOString().slice(0, 10),
    data_source: readCleanString(obj.data_source) || sourceLabel,
    is_demo: typeof obj.is_demo === 'boolean' ? obj.is_demo : false,
    verification_status: verificationStatus,
    is_featured: typeof obj.is_featured === 'boolean' ? obj.is_featured : false,
    cover_image: validCover ?? resolveCourseCover(category, id),
  };

  return { course, warnings };
}

export function validateCoursesPayload(
  rawArray: unknown[],
  sourceLabel = 'قاعدة بيانات MDTD (JSON)'
): {
  validCourses: Course[];
  warnings: string[];
  duplicateIds: string[];
} {
  const seenIds = new Set<string>();
  const validCourses: Course[] = [];
  const warnings: string[] = [];
  const duplicateIds: string[] = [];

  for (let i = 0; i < rawArray.length; i++) {
    const res = normalizeCourseRecord(rawArray[i], i, sourceLabel);
    if (res.warnings.length > 0) {
      warnings.push(...res.warnings);
    }
    if (!res.course) continue;
    if (seenIds.has(res.course.id)) {
      duplicateIds.push(res.course.id);
      warnings.push(`معرّف مكرر (${res.course.id}): تم تجاوز النسخة المكررة.`);
      continue;
    }
    seenIds.add(res.course.id);
    validCourses.push(res.course);
  }

  return { validCourses, warnings, duplicateIds };
}

interface CachedDbState {
  signature: string;
  unifiedCourses: Course[];
  jsonDatabaseCount: number;
  warnings: string[];
  sourceFiles: string[];
  lastLoadedAt: string;
}

let cachedDb: CachedDbState | null = null;

function computeFileSignature(): string {
  const parts: string[] = [];
  for (const filePath of JSON_DB_CANDIDATES) {
    try {
      const stat = fs.statSync(filePath);
      parts.push(`${filePath}:${stat.mtimeMs}:${stat.size}`);
    } catch {
      parts.push(`${filePath}:missing`);
    }
  }
  return parts.join('|');
}

function loadUnifiedCatalogFromDisk(): CachedDbState {
  const signature = computeFileSignature();
  const jsonCourses: Course[] = [];
  const warnings: string[] = [];
  const sourceFiles: string[] = [];

  for (const filePath of JSON_DB_CANDIDATES) {
    if (!filePath.startsWith(ROOT_DIR + path.sep)) continue;
    if (!fs.existsSync(filePath)) continue;

    try {
      const rawText = fs.readFileSync(filePath, 'utf8').trim();
      if (!rawText) continue;
      const parsed = JSON.parse(rawText);
      const items = Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === 'object' && Array.isArray((parsed as { courses?: unknown[] }).courses)
          ? (parsed as { courses: unknown[] }).courses
          : null;

      if (!items) {
        warnings.push(`الملف ${path.relative(ROOT_DIR, filePath)} يجب أن يحتوي على مصفوفة JSON أو كائن بمفتاح courses.`);
        continue;
      }

      const validation = validateCoursesPayload(items, `قاعدة بيانات JSON (${path.basename(filePath)})`);
      jsonCourses.push(...validation.validCourses);
      warnings.push(...validation.warnings);
      sourceFiles.push(path.relative(ROOT_DIR, filePath));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'خطأ في قراءة JSON';
      warnings.push(`تعذر قراءة ${path.relative(ROOT_DIR, filePath)}: ${msg}`);
    }
  }

  // الأولوية لسجلات قاعدة بيانات JSON ثم تُضاف سجلات الدليل المرجعي غير المكررة
  const byId = new Map<string, Course>();
  for (const c of jsonCourses) {
    byId.set(c.id, c);
  }
  for (const base of MOCK_COURSES) {
    if (!byId.has(base.id)) {
      byId.set(base.id, base);
    }
  }

  return {
    signature,
    unifiedCourses: Array.from(byId.values()),
    jsonDatabaseCount: jsonCourses.length,
    warnings,
    sourceFiles,
    lastLoadedAt: new Date().toISOString(),
  };
}

function getDbState(): CachedDbState {
  const currentSig = computeFileSignature();
  if (!cachedDb || cachedDb.signature !== currentSig) {
    cachedDb = loadUnifiedCatalogFromDisk();
    if (cachedDb.warnings.length > 0) {
      console.warn(`[courseDatabase] ${cachedDb.warnings.length} validation warning(s):`, cachedDb.warnings.slice(0, 5));
    }
  }
  return cachedDb;
}

export function getUnifiedCatalog(): Course[] {
  return getDbState().unifiedCourses;
}

export function getDatabaseStatus() {
  const state = getDbState();
  return {
    baseCatalogCount: MOCK_COURSES.length,
    jsonDatabaseCount: state.jsonDatabaseCount,
    totalCoursesCount: state.unifiedCourses.length,
    sourceFiles: state.sourceFiles,
    warningsCount: state.warnings.length,
    warningsPreview: state.warnings.slice(0, 10),
    lastLoadedAt: state.lastLoadedAt,
  };
}

export function mergeCatalogPlatforms(
  basePlatforms: PlatformInfo[],
  courses: Course[]
): PlatformInfo[] {
  const knownNames = new Set(basePlatforms.map((p) => p.name));
  const extraPlatforms: PlatformInfo[] = [];

  for (const course of courses) {
    if (!knownNames.has(course.platform)) {
      knownNames.add(course.platform);
      extraPlatforms.push({
        id: `custom-${course.platform.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/gi, '-')}`,
        name: course.platform,
        region: /[\u0600-\u06ff]/.test(course.platform) ? 'arabic' : 'global',
        officialUrl: course.platform_url,
        description: `دورات مفهرسة من منصة ${course.platform} عبر قاعدة بيانات MDTD.`,
        typicalModel: 'بحسب صفحة كل دورة في المنصة',
        integrationReadiness: 'structured_import',
      });
    }
  }

  return [...basePlatforms, ...extraPlatforms];
}
