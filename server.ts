import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { CAREER_TRACKS } from './src/data/careerTracks.ts';
import { PLATFORMS_DIRECTORY } from './src/data/platforms.ts';
import {
  getDatabaseStatus,
  getUnifiedCatalog,
  mergeCatalogPlatforms,
} from './src/services/courseDatabase.ts';
import {
  getLiveCachedCourseById,
  searchLiveTrainingPlatforms,
  warmLiveCatalogInBackground,
} from './src/services/livePlatformSearch.ts';
import {
  getDirectoryStatsFromCatalog,
  getFeaturedCoursesFromCatalog,
  getFilterOptionsFromCatalog,
  getPlatformsWithCounts,
  getRelatedCoursesFromCatalog,
  getSuggestionsFromCatalog,
  recommendCoursesFromCatalog,
  searchCoursesInCatalog,
} from './src/services/searchEngine.ts';
import type {
  AdvisorBudgetPreference,
  CertificateStatus,
  ContentType,
  CorrectionIssueType,
  CostType,
  CourseLevel,
  CourseRecommendationCriteria,
  CourseSuggestionRecord,
  DeliveryMode,
  DurationRange,
  LiveCourseSearchQuery,
  SortOption,
} from './src/types/course.ts';
import { safeExternalUrl } from './src/utils/arabicLabels.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '.mdtd-data');
const SUGGESTIONS_FILE = path.resolve(DATA_DIR, 'suggestions.json');

const ALLOWED_ISSUE_TYPES = new Set<CorrectionIssueType>([
  'broken_link',
  'cost_change',
  'certificate_change',
  'other',
]);

const ALLOWED_LEVELS = new Set<CourseLevel | 'all'>([
  'all',
  'beginner',
  'intermediate',
  'advanced',
  'unspecified',
]);

const ALLOWED_BUDGETS = new Set<AdvisorBudgetPreference>([
  'free',
  'free_with_cert',
  'paid_or_any',
]);

const ALLOWED_DURATIONS = new Set<DurationRange>([
  'all',
  'short',
  'medium',
  'long',
  'unspecified',
]);

const ALLOWED_COST_TYPES = new Set<CostType | 'all'>([
  'all',
  'free',
  'paid',
  'audit_free_paid_cert',
  'unspecified',
]);

const ALLOWED_CERT_STATUSES = new Set<CertificateStatus | 'all'>([
  'all',
  'available',
  'unavailable',
  'unspecified',
]);

const ALLOWED_CONTENT_TYPES = new Set<ContentType | 'all'>([
  'all',
  'course',
  'track',
  'program',
  'professional_certificate',
  'unspecified',
]);

const ALLOWED_DELIVERY_MODES = new Set<DeliveryMode | 'all'>([
  'all',
  'self_paced',
  'scheduled',
  'hybrid',
  'unspecified',
]);

const ALLOWED_SORTS = new Set<SortOption>([
  'relevance',
  'newest_verified',
  'shortest',
  'price_asc',
]);

function ensureDataFile(): void {
  if (!SUGGESTIONS_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid suggestions file path');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(SUGGESTIONS_FILE)) {
    fs.writeFileSync(SUGGESTIONS_FILE, '[]', 'utf8');
  }
}

function readStoredSuggestions(): CourseSuggestionRecord[] {
  try {
    ensureDataFile();
    const raw = fs.readFileSync(SUGGESTIONS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CourseSuggestionRecord[]) : [];
  } catch {
    return [];
  }
}

function writeStoredSuggestions(records: CourseSuggestionRecord[]): void {
  ensureDataFile();
  const tempPath = path.resolve(DATA_DIR, `suggestions.${process.pid}.tmp`);
  if (!tempPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp file path');
  }
  fs.writeFileSync(tempPath, JSON.stringify(records, null, 2), 'utf8');
  fs.renameSync(tempPath, SUGGESTIONS_FILE);
}

function readStringParam(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val.trim() : fallback;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProduction = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    const dbStatus = getDatabaseStatus();
    res.json({
      ok: true,
      mode: isProduction ? 'production' : 'development',
      catalogCount: dbStatus.totalCoursesCount,
      jsonDatabaseCount: dbStatus.jsonDatabaseCount,
      sourceFiles: dbStatus.sourceFiles,
    });
  });

  app.get('/api/database/status', (_req, res) => {
    res.json(getDatabaseStatus());
  });

  app.get('/api/courses/featured', (req, res) => {
    const rawLimit = Number.parseInt(readStringParam(req.query.limit, '6'), 10);
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 24) : 6;
    res.json({ items: getFeaturedCoursesFromCatalog(getUnifiedCatalog(), limit) });
  });

  app.get('/api/courses/filters', (_req, res) => {
    const opts = getFilterOptionsFromCatalog(getUnifiedCatalog());
    const platforms = Array.from(new Set([...opts.platforms, 'Microsoft Learn'])).sort((a, b) =>
      a.localeCompare(b, 'ar')
    );
    res.json({ ...opts, platforms });
  });

  app.get('/api/courses/suggestions', (req, res) => {
    const q = readStringParam(req.query.q);
    const rawLimit = Number.parseInt(readStringParam(req.query.limit, '7'), 10);
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 15) : 7;
    res.json({ items: getSuggestionsFromCatalog(getUnifiedCatalog(), q, limit) });
  });

  app.post('/api/courses/recommend', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'بيانات طلب الاقتراح غير صالحة.' });
      return;
    }

    const rawLevel = readStringParam(body.level, 'all') as CourseLevel | 'all';
    const rawBudget = readStringParam(body.budget, 'paid_or_any') as AdvisorBudgetPreference;
    const rawDuration = readStringParam(body.duration, 'all') as DurationRange;
    const rawLimit = typeof body.limit === 'number' ? body.limit : Number.parseInt(readStringParam(body.limit, '6'), 10);

    const criteria: CourseRecommendationCriteria = {
      category: readStringParam(body.category, 'all').slice(0, 120),
      level: ALLOWED_LEVELS.has(rawLevel) ? rawLevel : 'all',
      language: readStringParam(body.language, 'all').slice(0, 80),
      budget: ALLOWED_BUDGETS.has(rawBudget) ? rawBudget : 'paid_or_any',
      duration: ALLOWED_DURATIONS.has(rawDuration) ? rawDuration : 'all',
    };

    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 12) : 6;
    res.json(recommendCoursesFromCatalog(getUnifiedCatalog(), criteria, limit));
  });

  app.post('/api/courses/live-search', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'بيانات طلب البحث الذكي غير صالحة.' });
      return;
    }

    const q = readStringParam(body.q).slice(0, 160);
    if (q.length < 2) {
      res.status(400).json({
        error: 'يرجى كتابة كلمة بحث واضحة (حرفين على الأقل) للبحث في المنصات التدريبية.',
      });
      return;
    }

    const rawLevel = readStringParam(body.level, 'all') as CourseLevel | 'all';
    const rawCost = readStringParam(body.cost_type, 'all') as CostType | 'all';
    const rawCert = readStringParam(body.certificate_status, 'all') as CertificateStatus | 'all';
    const rawDuration = readStringParam(body.duration, 'all') as DurationRange;
    const rawContentType = readStringParam(body.content_type, 'all') as ContentType | 'all';
    const rawDeliveryMode = readStringParam(body.delivery_mode, 'all') as DeliveryMode | 'all';
    const rawSort = readStringParam(body.sort, 'relevance') as SortOption;

    const query: LiveCourseSearchQuery = {
      q,
      category: readStringParam(body.category, 'all').slice(0, 120),
      language: readStringParam(body.language, 'all').slice(0, 80),
      platform: readStringParam(body.platform, 'all').slice(0, 80),
      level: ALLOWED_LEVELS.has(rawLevel) ? rawLevel : 'all',
      cost_type: ALLOWED_COST_TYPES.has(rawCost) ? rawCost : 'all',
      certificate_status: ALLOWED_CERT_STATUSES.has(rawCert) ? rawCert : 'all',
      duration: ALLOWED_DURATIONS.has(rawDuration) ? rawDuration : 'all',
      content_type: ALLOWED_CONTENT_TYPES.has(rawContentType) ? rawContentType : 'all',
      delivery_mode: ALLOWED_DELIVERY_MODES.has(rawDeliveryMode) ? rawDeliveryMode : 'all',
      sort: ALLOWED_SORTS.has(rawSort) ? rawSort : 'relevance',
    };

    try {
      const result = await searchLiveTrainingPlatforms(query);
      res.json(result);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'تعذر إجراء البحث الذكي في المنصات حاليًا.';
      console.error('[live-search] error:', message);
      res.status(502).json({ error: message });
    }
  });

  app.get('/api/courses', (req, res) => {
    const pageRaw = Number.parseInt(readStringParam(req.query.p, '1'), 10);
    const pageSizeRaw = Number.parseInt(readStringParam(req.query.pageSize, '9'), 10);

    const response = searchCoursesInCatalog(getUnifiedCatalog(), {
      q: readStringParam(req.query.q),
      category: readStringParam(req.query.category, 'all'),
      platform: readStringParam(req.query.platform, 'all'),
      cost_type: readStringParam(req.query.cost, 'all') as CostType | 'all',
      language: readStringParam(req.query.lang, 'all'),
      duration: readStringParam(req.query.duration, 'all') as DurationRange,
      certificate_status: readStringParam(req.query.cert, 'all') as CertificateStatus | 'all',
      level: readStringParam(req.query.level, 'all') as CourseLevel | 'all',
      content_type: readStringParam(req.query.type, 'all') as ContentType | 'all',
      delivery_mode: readStringParam(req.query.mode, 'all') as DeliveryMode | 'all',
      sort: readStringParam(req.query.sort, 'relevance') as SortOption,
      page: Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1,
      pageSize: Number.isFinite(pageSizeRaw) && pageSizeRaw > 0 ? pageSizeRaw : 9,
    });

    res.json(response);
  });

  app.get('/api/courses/:id', (req, res) => {
    const catalog = getUnifiedCatalog();
    const course =
      catalog.find((c) => c.id === req.params.id) ??
      getLiveCachedCourseById(req.params.id);
    if (!course) {
      res.status(404).json({ error: 'لم يتم العثور على الدورة المطلوبة.' });
      return;
    }
    const rawLimit = Number.parseInt(readStringParam(req.query.limit, '3'), 10);
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 12) : 3;
    const related = getRelatedCoursesFromCatalog(catalog, course, limit);
    res.json({ course, related });
  });

  app.get('/api/tracks', (_req, res) => {
    res.json({ items: CAREER_TRACKS });
  });

  app.get('/api/platforms', (_req, res) => {
    const catalog = getUnifiedCatalog();
    const allPlatforms = mergeCatalogPlatforms(PLATFORMS_DIRECTORY, catalog);
    res.json({ items: getPlatformsWithCounts(allPlatforms, catalog) });
  });

  app.get('/api/stats', (_req, res) => {
    res.json({
      stats: getDirectoryStatsFromCatalog(getUnifiedCatalog()),
    });
  });

  app.post('/api/suggestions', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'بيانات الطلب غير صالحة.' });
      return;
    }

    const submissionType =
      body.submissionType === 'correction' ? 'correction' : 'new_course';
    const courseTitle = readStringParam(body.courseTitle).slice(0, 180);
    const platformName = readStringParam(body.platformName).slice(0, 120);
    const category = readStringParam(body.category, 'غير محدد').slice(0, 120);
    const details = readStringParam(body.details).slice(0, 1500);
    const submitterNote = readStringParam(body.submitterNote).slice(0, 400);
    const courseId = readStringParam(body.courseId).slice(0, 64);
    const rawUrl = readStringParam(body.courseUrl).slice(0, 500);
    const rawIssue = readStringParam(body.issueType) as CorrectionIssueType;

    if (!courseTitle || !platformName || !details) {
      res.status(400).json({
        error: 'يرجى تعبئة اسم الدورة واسم المنصة وتفاصيل الاقتراح أو التصحيح.',
      });
      return;
    }

    let safeUrl = 'غير مرفق';
    if (rawUrl && rawUrl !== 'غير مرفق') {
      const validated = safeExternalUrl(rawUrl);
      if (!validated) {
        res.status(400).json({
          error: 'يجب أن يبدأ رابط الدورة بـ https:// أو http://',
        });
        return;
      }
      safeUrl = validated;
    }

    const record: CourseSuggestionRecord = {
      referenceId: `MDTD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      submissionType,
      issueType:
        submissionType === 'correction' && ALLOWED_ISSUE_TYPES.has(rawIssue)
          ? rawIssue
          : undefined,
      courseId: courseId || undefined,
      courseTitle,
      platformName,
      courseUrl: safeUrl,
      category,
      details,
      submitterNote: submitterNote || undefined,
      submittedAt: new Date().toISOString(),
      storageMode: 'server',
    };

    const existing = readStoredSuggestions();
    const updated = [record, ...existing].slice(0, 200);
    writeStoredSuggestions(updated);

    res.status(201).json({ record });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'المسار المطلوب غير موجود.' });
  });

  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`MDTD server listening on http://0.0.0.0:${port}`);
    warmLiveCatalogInBackground();
  });
}

startServer().catch((err) => {
  console.error('Failed to start MDTD server:', err);
  process.exit(1);
});
