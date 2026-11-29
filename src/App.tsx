import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { AboutPage } from './pages/AboutPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';
import { SearchPage } from './pages/SearchPage';
import { SourcesPage } from './pages/SourcesPage';
import { SuggestPage } from './pages/SuggestPage';
import { TracksPage } from './pages/TracksPage';
import { CourseFilterQuery, ViewMode } from './types/course';
import {
  AppPage,
  buildSearchString,
  parseRouteFromLocation,
  RouteState,
} from './utils/urlRouting';

const FAVORITES_STORAGE_KEY = 'mdtd_favorite_ids';

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parseRouteFromLocation());
  const [lastSearchState, setLastSearchState] = useState<{
    query: CourseFilterQuery;
    viewMode: ViewMode;
  }>(() => {
    const initial = parseRouteFromLocation();
    return { query: initial.query, viewMode: initial.viewMode };
  });
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const stored = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed.filter((x): x is string => typeof x === 'string');
        }
      }
    } catch {
      // تجاهل أخطاء التخزين المحلي
    }
    return [];
  });

  const handleToggleFavorite = useCallback((courseId: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [courseId, ...prev];
      try {
        window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // تجاهل أخطاء التخزين المحلي
      }
      return next;
    });
  }, []);

  const handleClearFavorites = useCallback(() => {
    setFavoriteIds([]);
    try {
      window.localStorage.removeItem(FAVORITES_STORAGE_KEY);
    } catch {
      // تجاهل أخطاء التخزين المحلي
    }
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
    <div
      dir="rtl"
      className="flex min-h-screen flex-col bg-[var(--color-canvas)] text-[var(--color-ink)]"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:z-50 focus:rounded-lg focus:bg-[var(--color-brand)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        تخطي إلى المحتوى الرئيسي
      </a>

      <Header
        currentPage={route.page}
        favoritesCount={favoriteIds.length}
        onNavigate={navigateToPage}
      />

      <main id="main-content" className="flex-1">
        {route.page === 'home' && (
          <HomePage
            onSearch={handleSearchFromHome}
            onSelectCourse={handleSelectCourse}
            onNavigateTracks={() => navigateToPage('tracks')}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {route.page === 'search' && (
          <SearchPage
            query={route.query}
            viewMode={route.viewMode}
            onUpdateQuery={handleUpdateSearchQuery}
            onChangeViewMode={handleChangeViewMode}
            onSelectCourse={handleSelectCourse}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {route.page === 'tracks' && (
          <TracksPage
            onSelectCourse={handleSelectCourse}
            onExploreCategory={() => navigateToPage('search')}
          />
        )}

        {route.page === 'favorites' && (
          <FavoritesPage
            favoriteIds={favoriteIds}
            onSelectCourse={handleSelectCourse}
            onToggleFavorite={handleToggleFavorite}
            onClearFavorites={handleClearFavorites}
            onExplore={() => navigateToPage('search')}
          />
        )}

        {route.page === 'course' && (
          <CourseDetailPage
            courseId={route.courseId ?? ''}
            onBackToSearch={() => navigateToPage('search')}
            onSelectCourse={handleSelectCourse}
            onSuggestCorrection={handleSuggestCorrection}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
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
    </div>
  );
}
