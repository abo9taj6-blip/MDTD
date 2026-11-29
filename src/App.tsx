import { useCallback, useEffect, useState } from 'react';
import { CompareModal } from './components/CompareModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { AboutPage } from './pages/AboutPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';
import { SearchPage } from './pages/SearchPage';
import { SourcesPage } from './pages/SourcesPage';
import { SuggestPage } from './pages/SuggestPage';
import { Course, CourseFilterQuery, ViewMode } from './types/course';
import {
  AppPage,
  buildSearchString,
  parseRouteFromLocation,
  RouteState,
} from './utils/urlRouting';

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parseRouteFromLocation());
  const [lastSearchState, setLastSearchState] = useState<{
    query: CourseFilterQuery;
    viewMode: ViewMode;
  }>(() => {
    const initial = parseRouteFromLocation();
    return { query: initial.query, viewMode: initial.viewMode };
  });
  const [compareCourses, setCompareCourses] = useState<Course[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  const handleToggleCompare = useCallback((course: Course) => {
    setCompareCourses((prev) => {
      const exists = prev.some((c) => c.id === course.id);
      if (exists) {
        const next = prev.filter((c) => c.id !== course.id);
        if (next.length < 2) {
          setCompareModalOpen(false);
        }
        return next;
      }
      if (prev.length >= 2) {
        return prev;
      }
      return [...prev, course];
    });
  }, []);

  const handleClearCompare = useCallback(() => {
    setCompareCourses([]);
    setCompareModalOpen(false);
  }, []);

  const commitRoute = useCallback((next: RouteState, replace = false) => {
    setRoute(next);
    if (next.page === 'search') {
      setLastSearchState({ query: next.query, viewMode: next.viewMode });
    }
    const nextUrl = buildSearchString(next);
    if (replace) {
      window.history.replaceState(next, '', nextUrl);
    } else {
      window.history.pushState(next, '', nextUrl);
    }
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRouteFromLocation();
      setRoute(parsed);
      if (parsed.page === 'search') {
        setLastSearchState({ query: parsed.query, viewMode: parsed.viewMode });
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToPage = (page: AppPage) => {
    if (page === 'search') {
      commitRoute({
        page: 'search',
        query: lastSearchState.query,
        viewMode: lastSearchState.viewMode,
      });
      return;
    }
    commitRoute({
      page,
      query: {},
      viewMode: route.viewMode,
    });
  };

  const handleSearchFromHome = (query: CourseFilterQuery) => {
    commitRoute({
      page: 'search',
      query: { ...query, pageSize: 9 },
      viewMode: route.viewMode,
    });
  };

  const handleUpdateSearchQuery = (nextQuery: CourseFilterQuery, resetPage = false) => {
    commitRoute(
      {
        page: 'search',
        query: { ...nextQuery, page: resetPage ? 1 : nextQuery.page ?? 1, pageSize: 9 },
        viewMode: route.viewMode,
      },
      true
    );
  };

  const handleChangeViewMode = (mode: ViewMode) => {
    commitRoute(
      {
        ...route,
        viewMode: mode,
      },
      true
    );
  };

  const handleSelectCourse = (courseId: string) => {
    commitRoute({
      page: 'course',
      courseId,
      query: lastSearchState.query,
      viewMode: lastSearchState.viewMode,
    });
  };

  const handleSuggestCorrection = (courseId: string) => {
    commitRoute({
      page: 'suggest',
      suggestCourseId: courseId,
      query: {},
      viewMode: route.viewMode,
    });
  };

  return (
    <div dir="rtl" className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#1C1F1D]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:z-50 focus:rounded-lg focus:bg-[#0F5132] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        تخطي إلى المحتوى الرئيسي
      </a>

      <Header currentPage={route.page} onNavigate={navigateToPage} />

      <main id="main-content" className="flex-1">
        {route.page === 'home' && (
          <HomePage
            onSearch={handleSearchFromHome}
            onSelectCourse={handleSelectCourse}
            onNavigateSources={() => navigateToPage('sources')}
          />
        )}

        {route.page === 'search' && (
          <SearchPage
            query={route.query}
            viewMode={route.viewMode}
            onUpdateQuery={handleUpdateSearchQuery}
            onChangeViewMode={handleChangeViewMode}
            onSelectCourse={handleSelectCourse}
            compareCourses={compareCourses}
            onToggleCompare={handleToggleCompare}
            onClearCompare={handleClearCompare}
            onOpenCompare={() => setCompareModalOpen(true)}
          />
        )}

        {route.page === 'course' && (
          <CourseDetailPage
            courseId={route.courseId ?? ''}
            onBackToSearch={() => navigateToPage('search')}
            onSelectCourse={handleSelectCourse}
            onSuggestCorrection={handleSuggestCorrection}
          />
        )}

        {route.page === 'about' && <AboutPage onNavigate={navigateToPage} />}

        {route.page === 'sources' && <SourcesPage />}

        {route.page === 'suggest' && (
          <SuggestPage prefillCourseId={route.suggestCourseId} />
        )}

        {route.page === 'legal' && <LegalPage />}
      </main>

      <Footer onNavigate={navigateToPage} />

      {compareModalOpen && compareCourses.length === 2 && (
        <CompareModal
          courses={[compareCourses[0], compareCourses[1]]}
          onClose={() => setCompareModalOpen(false)}
          onSelectCourse={handleSelectCourse}
          onRemoveCourse={(courseId) => {
            setCompareCourses((prev) => prev.filter((c) => c.id !== courseId));
            setCompareModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
