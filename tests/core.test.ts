import assert from 'node:assert/strict';
import test from 'node:test';
import { CAREER_TRACKS } from '../src/data/careerTracks.ts';
import { MOCK_COURSES } from '../src/data/mockCourses.ts';
import { PLATFORMS_DIRECTORY } from '../src/data/platforms.ts';
import {
  getUnifiedCatalog,
  mergeCatalogPlatforms,
  normalizeCourseRecord,
  validateCoursesPayload,
} from '../src/services/courseDatabase.ts';
import { expandSearchTerms } from '../src/services/livePlatformSearch.ts';
import {
  getDirectoryStatsFromCatalog,
  getFilterOptionsFromCatalog,
  getPlatformsWithCounts,
  getSuggestionsFromCatalog,
  recommendCoursesFromCatalog,
  searchCoursesInCatalog,
} from '../src/services/searchEngine.ts';
import {
  normalizeArabicText,
  safeExternalUrl,
} from '../src/utils/arabicLabels.ts';
import { buildSearchString, parseRouteFromLocation } from '../src/utils/urlRouting.ts';

test('normalizeArabicText normalizes hamza, ta marbuta, alif maqsura, and diacritics', () => {
  assert.equal(normalizeArabicText('الإِدَارَةُ المَالِيَّةُ'), 'الاداره الماليه');
  assert.equal(normalizeArabicText('مُبتَدِئ علىٰ'), 'مبتدي علي');
  assert.equal(normalizeArabicText('   Python   للمبتدئين  '), 'python للمبتديين');
});

test('safeExternalUrl accepts http/https URLs and blocks unsafe schemes', () => {
  assert.equal(safeExternalUrl('https://www.coursera.org/learn/python'), 'https://www.coursera.org/learn/python');
  assert.equal(safeExternalUrl('  http://example.org/course  '), 'http://example.org/course');
  assert.equal(safeExternalUrl('javascript:alert(1)'), null);
  assert.equal(safeExternalUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(safeExternalUrl('vbscript:msgbox(1)'), null);
  assert.equal(safeExternalUrl('not-a-valid-url'), null);
  assert.equal(safeExternalUrl(''), null);
  assert.equal(safeExternalUrl(null), null);
});

test('searchCoursesInCatalog handles Arabic stop-words and semantic attribute indexing', () => {
  const pythonBeginners = searchCoursesInCatalog(MOCK_COURSES, {
    q: 'بايثون للمبتدئين',
    page: 1,
    pageSize: 20,
  });
  assert.ok(pythonBeginners.total >= 1, 'Expected at least 1 Python beginner course');
  assert.ok(
    pythonBeginners.items.every((c) => c.level === 'beginner'),
    'Expected matched courses for للمبتدئين to be beginner level'
  );

  const freeCoursesQuery = searchCoursesInCatalog(MOCK_COURSES, {
    q: 'دورات مجانية',
    page: 1,
    pageSize: 20,
  });
  assert.ok(freeCoursesQuery.total >= 1, 'Expected free courses when searching دورات مجانية');
  assert.ok(
    freeCoursesQuery.items.some((c) => c.cost_type === 'free' || c.cost_type === 'audit_free_paid_cert'),
    'Expected free/audit-free courses in results'
  );
});

test('searchCoursesInCatalog filters and paginates accurately', () => {
  const res = searchCoursesInCatalog(MOCK_COURSES, {
    cost_type: 'free',
    language: 'العربية',
    certificate_status: 'available',
    page: 1,
    pageSize: 5,
  });

  assert.ok(res.total >= 1);
  assert.ok(res.items.length <= 5);
  assert.equal(res.page, 1);
  for (const course of res.items) {
    assert.equal(course.cost_type, 'free');
    assert.equal(course.language, 'العربية');
    assert.equal(course.certificate_status, 'available');
  }
});

test('searchCoursesInCatalog sorts by shortest duration and price_asc', () => {
  const shortest = searchCoursesInCatalog(MOCK_COURSES, {
    duration: 'short',
    sort: 'shortest',
    page: 1,
    pageSize: 10,
  });
  assert.ok(shortest.items.length >= 2);
  for (let i = 1; i < shortest.items.length; i++) {
    const prev = shortest.items[i - 1].duration_hours ?? Number.MAX_SAFE_INTEGER;
    const curr = shortest.items[i].duration_hours ?? Number.MAX_SAFE_INTEGER;
    assert.ok(prev <= curr, 'Courses should be sorted ascending by duration_hours');
  }

  const cheapest = searchCoursesInCatalog(MOCK_COURSES, {
    sort: 'price_asc',
    page: 1,
    pageSize: 15,
  });
  assert.equal(cheapest.items[0]?.cost_type, 'free');
});

test('getDirectoryStatsFromCatalog and getPlatformsWithCounts compute live counts', () => {
  const stats = getDirectoryStatsFromCatalog(MOCK_COURSES);
  assert.equal(stats.totalCourses, MOCK_COURSES.length);
  assert.ok(stats.totalPlatforms >= 5);
  assert.ok(stats.totalCategories >= 5);

  const platformsWithCounts = getPlatformsWithCounts(PLATFORMS_DIRECTORY, MOCK_COURSES);
  const totalCounted = platformsWithCounts.reduce((acc, p) => acc + (p.courseCount ?? 0), 0);
  assert.ok(totalCounted > 0);
  assert.ok(platformsWithCounts.every((p) => typeof p.courseCount === 'number'));

  const filterOpts = getFilterOptionsFromCatalog(MOCK_COURSES);
  assert.ok(filterOpts.categories.length >= 5);
  assert.ok(filterOpts.platforms.length >= 5);
  assert.ok(filterOpts.languages.includes('العربية'));
});

test('getSuggestionsFromCatalog returns relevant categories, platforms, or courses', () => {
  const suggestions = getSuggestionsFromCatalog(MOCK_COURSES, 'بايثون', 5);
  assert.ok(suggestions.length >= 1);
  assert.ok(suggestions.length <= 5);
});

test('buildSearchString encodes tracks deep-links and search filters, and parseRouteFromLocation works without window', () => {
  const trackUrl = buildSearchString({
    page: 'tracks',
    trackId: 'track-data-analyst',
    query: {},
    viewMode: 'grid',
  });
  assert.equal(trackUrl, '?view=tracks&track=track-data-analyst');

  const searchUrl = buildSearchString({
    page: 'search',
    query: {
      q: 'Python',
      cost_type: 'free',
      language: 'العربية',
      page: 2,
    },
    viewMode: 'list',
  });
  assert.equal(searchUrl, '?view=search&q=Python&cost=free&lang=%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9&p=2&layout=list');

  const ssrDefault = parseRouteFromLocation();
  assert.equal(ssrDefault.page, 'home');
});

test('all CAREER_TRACKS courseIds reference existing courses in MOCK_COURSES', () => {
  const validIds = new Set(MOCK_COURSES.map((c) => c.id));
  for (const track of CAREER_TRACKS) {
    assert.ok(track.courseIds.length > 0, `Track ${track.id} must contain courses`);
    for (const cid of track.courseIds) {
      assert.ok(validIds.has(cid), `Track ${track.id} references missing course ${cid}`);
    }
  }
});

test('catalog contains more than 150 unique courses and every course has a valid cover_image', () => {
  assert.ok(MOCK_COURSES.length >= 150, `Expected >= 150 courses, got ${MOCK_COURSES.length}`);
  const ids = new Set(MOCK_COURSES.map((c) => c.id));
  assert.equal(ids.size, MOCK_COURSES.length, 'Course IDs must be unique');
  for (const course of MOCK_COURSES) {
    assert.ok(
      typeof course.cover_image === 'string' && course.cover_image.startsWith('/src/assets/images/'),
      `Course ${course.id} must have a cover_image path`
    );
  }
});

test('recommendCoursesFromCatalog ranks matching courses with clear Arabic reasons', () => {
  const result = recommendCoursesFromCatalog(
    MOCK_COURSES,
    {
      category: 'البرمجة وتطوير البرمجيات',
      level: 'beginner',
      language: 'العربية',
      budget: 'free_with_cert',
      duration: 'all',
    },
    6
  );

  assert.equal(result.items.length, 6);
  assert.ok(result.totalMatching >= 1);
  assert.equal(result.items[0]?.course.category, 'البرمجة وتطوير البرمجيات');
  assert.ok(result.items[0]?.reasons.length >= 1);
  for (let i = 1; i < result.items.length; i++) {
    assert.ok(result.items[i - 1].matchScore >= result.items[i].matchScore);
  }
});

test('expandSearchTerms performs bilingual Arabic-English concept expansion without false substring collisions', () => {
  const cyber = expandSearchTerms('دورات الأمن السيبراني');
  assert.ok(cyber.primaryTokens.includes('الامن'));
  assert.ok(cyber.primaryTokens.includes('السيبراني'));
  assert.ok(!cyber.primaryTokens.includes('دورات'));
  assert.ok(cyber.expandedTokens.includes('cybersecurity'));

  const flutter = expandSearchTerms('تطوير تطبيقات فلاتر');
  assert.ok(flutter.expandedTokens.includes('flutter'));
  assert.ok(flutter.expandedTokens.includes('mobile'));

  const java = expandSearchTerms('جافا');
  assert.ok(java.expandedTokens.includes('java'));

  const photoshop = expandSearchTerms('كورس فوتوشوب للمبتدئين');
  assert.ok(photoshop.expandedTokens.includes('photoshop'));
  assert.equal(photoshop.intent.preferBeginner, true);

  // التأكد من عدم تصادم كلمة "بلغة" مع محفز اللغة الإنجليزية
  const pythonLang = expandSearchTerms('بلغة بايثون');
  assert.ok(pythonLang.expandedTokens.includes('python'));
  assert.ok(!pythonLang.expandedTokens.includes('english'));
});

test('courseDatabase validates, normalizes minimal JSON course records, blocks unsafe URLs, and flags duplicates', () => {
  const valid = normalizeCourseRecord(
    {
      id: 'custom-ps-001',
      title: 'احتراف فوتوشوب للمبتدئين',
      platform: 'Udemy',
      course_url: 'https://www.udemy.com/course/photoshop-test/',
      category: 'التصميم وتجربة المستخدم',
      language: 'العربية',
      cost_type: 'paid',
    },
    0
  );
  assert.ok(valid.course);
  assert.equal(valid.course.platform_url, 'https://www.udemy.com');
  assert.ok(valid.course.cover_image?.startsWith('/src/assets/images/'));
  assert.equal(valid.warnings.length, 0);

  const unsafe = normalizeCourseRecord(
    {
      id: 'bad-001',
      title: 'دورة غير آمنة',
      platform: 'Test',
      course_url: 'javascript:alert(1)',
    },
    1
  );
  assert.equal(unsafe.course, null);
  assert.ok(unsafe.warnings.length >= 1);

  const batch = validateCoursesPayload([
    {
      id: 'dup-1',
      title: 'دورة أولى',
      platform: 'معارف (Maarif)',
      course_url: 'https://www.m3aarf.com/course/1',
      category: 'البرمجة وتطوير البرمجيات',
      language: 'العربية',
      cost_type: 'free',
    },
    {
      id: 'dup-1',
      title: 'دورة مكررة',
      platform: 'معارف (Maarif)',
      course_url: 'https://www.m3aarf.com/course/2',
    },
  ]);
  assert.equal(batch.validCourses.length, 1);
  assert.deepEqual(batch.duplicateIds, ['dup-1']);

  const mergedPlatforms = mergeCatalogPlatforms(PLATFORMS_DIRECTORY, batch.validCourses);
  assert.ok(mergedPlatforms.some((p) => p.name === 'معارف (Maarif)'));
  assert.ok(getUnifiedCatalog().length >= MOCK_COURSES.length);
});
