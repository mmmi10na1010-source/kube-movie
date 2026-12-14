/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  MediaItem,
  CategoryId,
  CATEGORIES_ORDERED,
  AdSettings
} from './types';
import {
  getStoredMediaItems,
  KUBE_MEDIA_STORAGE_KEY,
  resetMediaCatalogToDefault,
  getMyListIds,
  toggleMyList,
  isAdminLoggedIn,
  logoutAdmin,
  recordMediaView,
  subscribeToGlobalMediaCatalog,
  fetchGlobalMediaCatalog,
  subscribeToAdSettings,
  getStoredAdSettings,
  testFirestoreConnection
} from './services/storage';

import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { BrandHub } from './components/BrandHub';
import { CategoryRow } from './components/CategoryRow';
import { Top10Row } from './components/Top10Row';
import { MediaCard } from './components/MediaCard';
import { MediaPage } from './components/MediaPage';
import { LatestEpisodesRow } from './components/LatestEpisodesRow';
import { getLatestEpisodeNumber } from './utils/imageHelper';
import {
  parseAppRoute,
  ParsedAppRoute,
  getHomeUrl,
  getMediaUrl,
  getMoviePlayUrl,
  getEpisodeUrl
} from './utils/routes';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminDashboard } from './components/AdminDashboard';
import { KubeIntroModal } from './components/KubeIntroModal';
import { KubeLogo } from './components/KubeLogo';
import { AdSlot } from './components/AdSlot';

import {
  Film,
  Bookmark,
  Search,
  Shield,
  ArrowRight
} from 'lucide-react';

export default function App() {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>(getStoredMediaItems);
  const [isCatalogLoaded, setIsCatalogLoaded] = useState<boolean>(false);
  const [myListIds, setMyListIds] = useState<string[]>(getMyListIds);
  const [isAdmin, setIsAdmin] = useState<boolean>(isAdminLoggedIn);

  const initialRoute = useMemo(() => parseAppRoute(), []);
  const [route, setRoute] = useState<ParsedAppRoute>(initialRoute);
  const [activeTab, setActiveTab] = useState<string>(initialRoute.tab || 'home');
  const [searchQuery, setSearchQuery] = useState<string>(initialRoute.search || '');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<CategoryId | null>(null);

  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState<boolean>(false);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState<boolean>(false);
  const [isIntroOpen, setIsIntroOpen] = useState<boolean>(false);

  const [adSettings, setAdSettings] = useState<AdSettings>(getStoredAdSettings);

  useEffect(() => {
    try {
      if (adSettings?.isEnabled && adSettings?.headerScript) {
        const existing = document.getElementById('kube-injected-header-script');
        if (existing) existing.remove();

        const container = document.createElement('div');
        container.id = 'kube-injected-header-script';
        container.innerHTML = adSettings.headerScript;
        Array.from(container.childNodes).forEach(node => {
          if (node.nodeName === 'SCRIPT') {
            const oldScript = node as HTMLScriptElement;
            const s = document.createElement('script');
            Array.from(oldScript.attributes).forEach(attr => s.setAttribute(attr.name, attr.value));
            if (oldScript.innerHTML) s.innerHTML = oldScript.innerHTML;
            document.head.appendChild(s);
          }
        });
      }
    } catch (e) {
      console.warn('Ad script injection notice:', e);
    }
  }, [adSettings]);

  useEffect(() => {
    testFirestoreConnection();

    fetchGlobalMediaCatalog()
      .then((items) => {
        setMediaItems(items);
        setIsCatalogLoaded(true);
      })
      .catch(() => {
        setIsCatalogLoaded(true);
      });

    const unsubscribeCatalog = subscribeToGlobalMediaCatalog((cloudItems) => {
      setMediaItems(cloudItems);
      setIsCatalogLoaded(true);
    });

    const unsubscribeAds = subscribeToAdSettings((newAds) => {
      setAdSettings(newAds);
    });

    return () => {
      if (typeof unsubscribeCatalog === 'function') unsubscribeCatalog();
      if (typeof unsubscribeAds === 'function') unsubscribeAds();
    };
  }, []);

  // Sync browser Back / Forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const next = parseAppRoute();
      setRoute(next);
      if (next.mode === 'home') {
        setActiveTab(next.tab || 'home');
        setSearchQuery(next.search || '');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const pushPath = useCallback((targetPath: string, replace = false) => {
    const current = window.location.pathname + window.location.search;
    if (current !== targetPath) {
      if (replace) {
        window.history.replaceState({}, '', targetPath);
      } else {
        window.history.pushState({}, '', targetPath);
      }
    }
  }, []);

  const navigateHome = useCallback((tab: string = 'home') => {
    setActiveTab(tab);
    setSearchQuery('');
    setSelectedCategoryFilter(null);
    setRoute({ mode: 'home', tab });
    pushPath(getHomeUrl(tab));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pushPath]);

  const navigateToMedia = useCallback((item: MediaItem, autoplay = false) => {
    setSearchQuery('');
    if (autoplay && item.type === 'series') {
      const latestEp = getLatestEpisodeNumber(item);
      if (latestEp !== null) {
        setRoute({
          mode: 'episode',
          watchId: item.id,
          epParam: String(latestEp),
          autoplay: true
        });
        pushPath(getEpisodeUrl(item.id, latestEp));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
    setRoute({
      mode: 'details',
      watchId: item.id,
      autoplay,
      isPlay: autoplay && item.type === 'movie'
    });
    pushPath(autoplay && item.type === 'movie' ? getMoviePlayUrl(item.id) : getMediaUrl(item.id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pushPath]);

  const navigateToEpisode = useCallback((item: MediaItem, epNumberOrId: number | string) => {
    setSearchQuery('');
    let epNumber: number | string = epNumberOrId;

    if (item.seasons) {
      for (const s of item.seasons) {
        const matched = s.episodes?.find(
          e => e.id === String(epNumberOrId) || String(e.episodeNumber) === String(epNumberOrId)
        );
        if (matched && typeof matched.episodeNumber === 'number') {
          epNumber = matched.episodeNumber;
          break;
        }
      }
    }

    setRoute({
      mode: 'episode',
      watchId: item.id,
      epParam: String(epNumber),
      autoplay: true
    });
    pushPath(getEpisodeUrl(item.id, epNumber));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pushPath]);

  const activeRouteItem = useMemo(() => {
    if (route.mode === 'home' || !route.watchId) return null;
    return mediaItems.find(i => i.id === route.watchId) || null;
  }, [route.mode, route.watchId, mediaItems]);

  // Normalize legacy ?watch= URLs cleanly to /watch/... without forcing reload
  useEffect(() => {
    if (!activeRouteItem || route.mode === 'home') return;
    const params = new URLSearchParams(window.location.search);
    if (params.has('watch')) {
      let targetUrl = getMediaUrl(activeRouteItem.id);
      if (route.mode === 'episode' && route.epParam) {
        let epNum: number | string = route.epParam;
        if (activeRouteItem.seasons) {
          for (const s of activeRouteItem.seasons) {
            const matched = s.episodes?.find(
              e => e.id === route.epParam || String(e.episodeNumber) === String(route.epParam)
            );
            if (matched) {
              epNum = matched.episodeNumber;
              break;
            }
          }
        }
        targetUrl = getEpisodeUrl(activeRouteItem.id, epNum);
      }
      pushPath(targetUrl, true);
    }
  }, [activeRouteItem, route.mode, route.epParam, pushPath]);

  const isInvalidEpisodeRoute = useMemo(() => {
    if (route.mode !== 'episode' || !activeRouteItem) return false;
    if (activeRouteItem.type === 'movie') return true;
    const targetNum = Number(route.epParam);
    for (const s of activeRouteItem.seasons || []) {
      const found = s.episodes?.find(
        e => e.episodeNumber === targetNum || String(e.id) === String(route.epParam)
      );
      if (found) return false;
    }
    return true;
  }, [route.mode, route.epParam, activeRouteItem]);

  // Dynamic SEO Head Metadata & Schema.org JSON-LD per standalone page
  useEffect(() => {
    const origin = window.location.origin;
    const setMeta = (name: string, content: string, isProperty = false) => {
      const attr = isProperty ? 'property' : 'name';
      let meta = document.querySelector(`meta[${attr}="${name}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attr, name);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    const setCanonical = (href: string) => {
      let link = document.getElementById('kube-canonical-link') as HTMLLinkElement | null;
      if (!link) {
        link = document.querySelector('link[rel="canonical"]');
      }
      if (!link) {
        link = document.createElement('link');
        link.id = 'kube-canonical-link';
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', href);
    };

    const setRelLink = (rel: 'prev' | 'next', href: string | null) => {
      const existing = document.querySelector(`link[rel="${rel}"][data-kube-nav="true"]`);
      if (!href) {
        if (existing) existing.remove();
        return;
      }
      const linkEl = (existing as HTMLLinkElement) || document.createElement('link');
      linkEl.setAttribute('rel', rel);
      linkEl.setAttribute('href', href);
      linkEl.setAttribute('data-kube-nav', 'true');
      if (!existing) document.head.appendChild(linkEl);
    };

    let script = document.getElementById('kube-schema-jsonld') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'kube-schema-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const is404 =
      route.mode === 'notfound' ||
      (route.mode !== 'home' && isCatalogLoaded && (!activeRouteItem || isInvalidEpisodeRoute));

    if (is404) {
      setRelLink('prev', null);
      setRelLink('next', null);
      const pageTitle = 'الصفحة غير موجودة (404) | كيوبي موفي KuBe Movie';
      const metaDesc = 'عذراً، الصفحة أو العمل المطلوب غير متوفر حالياً على منصة كيوبي موفي KuBe Movie.';
      document.title = pageTitle;
      setMeta('robots', 'noindex, nofollow');
      setMeta('googlebot', 'noindex, nofollow');
      setMeta('description', metaDesc);
      setMeta('og:title', pageTitle, true);
      setMeta('og:description', metaDesc, true);
      setMeta('og:url', `${origin}/`, true);
      setCanonical(`${origin}/`);
      script.text = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: pageTitle,
        description: metaDesc,
        url: `${origin}/`,
        inLanguage: 'ar'
      });
      return;
    }

    if (activeRouteItem && (route.mode === 'details' || route.mode === 'episode')) {
      const isMovie = activeRouteItem.type === 'movie';
      let currentEpNumber: number | null = null;
      let prevEpUrl: string | null = null;
      let nextEpUrl: string | null = null;
      let matchedSeasonNum = 1;
      let matchedEpDesc = '';

      if (!isMovie && route.mode === 'episode' && activeRouteItem.seasons) {
        const flatEps: Array<{ seasonNum: number; epNum: number; desc: string }> = [];
        for (const s of activeRouteItem.seasons) {
          for (const e of s.episodes || []) {
            if (typeof e.episodeNumber === 'number') {
              flatEps.push({ seasonNum: s.seasonNumber || 1, epNum: e.episodeNumber, desc: e.description || '' });
            }
          }
        }
        flatEps.sort((a, b) => a.epNum - b.epNum);
        const targetNum = Number(route.epParam);
        const idx = flatEps.findIndex(e => e.epNum === targetNum);
        if (idx >= 0) {
          currentEpNumber = flatEps[idx].epNum;
          matchedSeasonNum = flatEps[idx].seasonNum;
          matchedEpDesc = flatEps[idx].desc;
          if (idx > 0) prevEpUrl = `${origin}${getEpisodeUrl(activeRouteItem.id, flatEps[idx - 1].epNum)}`;
          if (idx < flatEps.length - 1) nextEpUrl = `${origin}${getEpisodeUrl(activeRouteItem.id, flatEps[idx + 1].epNum)}`;
        }
      }

      const canonicalPath =
        !isMovie && currentEpNumber !== null
          ? getEpisodeUrl(activeRouteItem.id, currentEpNumber)
          : getMediaUrl(activeRouteItem.id);
      const currentUrl = `${origin}${canonicalPath}`;

      const pageTitle = isMovie
        ? `مشاهدة فيلم ${activeRouteItem.title} (${activeRouteItem.releaseYear}) كامل HD اون لاين | كيوبي موفي KuBe Movie`
        : currentEpNumber !== null
          ? `مشاهدة مسلسل ${activeRouteItem.title} الحلقة ${currentEpNumber} HD اون لاين | كيوبي موفي KuBe Movie`
          : `مشاهدة مسلسل ${activeRouteItem.title} (${activeRouteItem.releaseYear}) كامل بجودة عالية FHD | كيوبي موفي KuBe Movie`;

      const metaDesc = isMovie
        ? `مشاهدة وتحميل فيلم ${activeRouteItem.title} (${activeRouteItem.releaseYear}) ${activeRouteItem.genres?.join('، ') || ''} بجودة 1080p FHD على كيوبي موفي KuBe Movie.`
        : currentEpNumber !== null
          ? `مشاهدة وتحميل مسلسل ${activeRouteItem.title} الحلقة ${currentEpNumber} (${activeRouteItem.releaseYear}) كاملة بجودة عالية 1080p FHD على كيوبي موفي.`
          : `مشاهدة وتحميل مسلسل ${activeRouteItem.title} (${activeRouteItem.releaseYear}) كامل جميع الحلقات بجودة 1080p FHD على كيوبي موفي.`;

      const posterImg = activeRouteItem.posterUrl || activeRouteItem.backdropUrl || '';
      const robotsValue = route.isPlay
        ? 'noindex, follow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

      document.title = pageTitle;
      setMeta('robots', robotsValue);
      setMeta('googlebot', robotsValue);
      setMeta('description', metaDesc);
      setMeta('og:title', pageTitle, true);
      setMeta('og:description', metaDesc, true);
      setMeta('og:url', currentUrl, true);
      setCanonical(currentUrl);
      setRelLink('prev', prevEpUrl);
      setRelLink('next', nextEpUrl);
      if (posterImg) {
        setMeta('og:image', posterImg, true);
        setMeta('twitter:image', posterImg);
      }
      setMeta('og:type', isMovie ? 'video.movie' : currentEpNumber !== null ? 'video.episode' : 'video.tv_show', true);
      setMeta('twitter:title', pageTitle);
      setMeta('twitter:description', metaDesc);

      const categoryNames: Record<string, string> = {
        arabic_cinema: 'أفلام ومسلسلات عربية',
        foreign_action: 'أفلام ومسلسلات أكشن وإثارة',
        foreign_drama: 'مسلسلات وأفلام دراما أجنبية',
        foreign_scifi: 'أفلام ومسلسلات خيال علمي ورعب'
      };
      const categoryTabs: Record<string, string> = {
        arabic_cinema: 'arabic',
        foreign_action: 'action',
        foreign_drama: 'drama',
        foreign_scifi: 'scifi'
      };
      const catLabel = categoryNames[activeRouteItem.categoryId] || 'أفلام ومسلسلات';
      const catTab = categoryTabs[activeRouteItem.categoryId] || 'home';

      const mainEntity: Record<string, unknown> = isMovie
        ? {
            '@type': 'Movie',
            name: activeRouteItem.title,
            alternateName: activeRouteItem.originalTitle || undefined,
            image: posterImg || undefined,
            description: activeRouteItem.synopsis || metaDesc,
            datePublished: `${activeRouteItem.releaseYear}-01-01`,
            genre: activeRouteItem.genres,
            inLanguage: 'ar',
            url: currentUrl
          }
        : currentEpNumber !== null
          ? {
              '@type': 'TVEpisode',
              name: `${activeRouteItem.title} - الحلقة ${currentEpNumber}`,
              episodeNumber: currentEpNumber,
              description: matchedEpDesc || activeRouteItem.synopsis || metaDesc,
              image: posterImg || undefined,
              inLanguage: 'ar',
              url: currentUrl,
              partOfSeason: {
                '@type': 'TVSeason',
                seasonNumber: matchedSeasonNum,
                name: `الموسم ${matchedSeasonNum}`
              },
              partOfSeries: {
                '@type': 'TVSeries',
                name: activeRouteItem.title,
                url: `${origin}${getMediaUrl(activeRouteItem.id)}`
              }
            }
          : {
              '@type': 'TVSeries',
              name: activeRouteItem.title,
              alternateName: activeRouteItem.originalTitle || undefined,
              image: posterImg || undefined,
              description: activeRouteItem.synopsis || metaDesc,
              datePublished: `${activeRouteItem.releaseYear}-01-01`,
              genre: activeRouteItem.genres,
              numberOfSeasons: activeRouteItem.seasons?.length || undefined,
              inLanguage: 'ar',
              url: currentUrl
            };

      script.text = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          mainEntity,
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${origin}/` },
              { '@type': 'ListItem', position: 2, name: catLabel, item: `${origin}${getHomeUrl(catTab)}` },
              { '@type': 'ListItem', position: 3, name: activeRouteItem.title, item: `${origin}${getMediaUrl(activeRouteItem.id)}` },
              ...(currentEpNumber !== null
                ? [{ '@type': 'ListItem', position: 4, name: `الحلقة ${currentEpNumber}`, item: currentUrl }]
                : [])
            ]
          }
        ]
      });
    } else if (searchQuery.trim()) {
      setRelLink('prev', null);
      setRelLink('next', null);
      const searchTitle = `نتائج البحث عن "${searchQuery.trim()}" | كيوبي موفي KuBe Movie`;
      const searchDesc = `نتائج البحث عن ${searchQuery.trim()} في أفلام ومسلسلات كيوبي موفي KuBe Movie.`;
      document.title = searchTitle;
      setMeta('robots', 'noindex, follow');
      setMeta('googlebot', 'noindex, follow');
      setMeta('description', searchDesc);
      setMeta('og:title', searchTitle, true);
      setMeta('og:description', searchDesc, true);
      setMeta('og:url', `${origin}/`, true);
      setCanonical(`${origin}/`);
    } else {
      setRelLink('prev', null);
      setRelLink('next', null);
      const isMyList = activeTab === 'mylist';
      const tabTitles: Record<string, string> = {
        home: 'كيوبي موفي KuBe Movie | موقع مشاهدة وتحميل الأفلام والمسلسلات العربية والأجنبية مترجمة',
        arabic: 'أفلام ومسلسلات عربية ومصرية حصرية HD | كيوبي موفي KuBe Movie',
        action: 'أفلام ومسلسلات أكشن وإثارة أجنبية مترجمة HD | كيوبي موفي KuBe Movie',
        drama: 'مسلسلات وأفلام دراما أجنبية مترجمة كاملة HD | كيوبي موفي KuBe Movie',
        scifi: 'أفلام ومسلسلات خيال علمي ورعب مترجمة 4K HD | كيوبي موفي KuBe Movie',
        movies: 'جميع الأفلام العربية والأجنبية المترجمة 4K HD | كيوبي موفي KuBe Movie',
        series: 'جميع المسلسلات العربية والأجنبية المترجمة كاملة HD | كيوبي موفي KuBe Movie',
        mylist: 'قائمتي الخاصة | كيوبي موفي KuBe Movie'
      };
      const pageTitle = tabTitles[activeTab] || tabTitles.home;
      const homeDesc =
        'موقع كيوبي موفي KuBe Movie الرسمي لمشاهدة وتحميل أحدث الأفلام والمسلسلات العربية والمصرية والأجنبية المترجمة (أكشن، دراما، إثارة، خيال علمي) كاملة مجاناً وبأعلى جودة FHD.';
      const canonicalHome = activeTab && activeTab !== 'home' && !isMyList ? `${origin}${getHomeUrl(activeTab)}` : `${origin}/`;
      const robotsVal = isMyList ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
      document.title = pageTitle;
      setMeta('robots', robotsVal);
      setMeta('googlebot', robotsVal);
      setMeta('description', homeDesc);
      setMeta('og:title', pageTitle, true);
      setMeta('og:description', homeDesc, true);
      setMeta('og:url', canonicalHome, true);
      setCanonical(canonicalHome);
    }
  }, [activeRouteItem, route.mode, route.epParam, route.isPlay, isCatalogLoaded, isInvalidEpisodeRoute, searchQuery, activeTab]);
  const featuredItem = useMemo(() => {
    return mediaItems.find(i => i.isFeatured) || mediaItems[0];
  }, [mediaItems]);

  const handleSaveItems = (newItems: MediaItem[]) => {
    setMediaItems(newItems);
    try {
      localStorage.setItem(KUBE_MEDIA_STORAGE_KEY, JSON.stringify(newItems));
    } catch {
      // ignore
    }
  };

  const handleResetCatalog = async () => {
    const defaultData = await resetMediaCatalogToDefault();
    setMediaItems(defaultData);
  };

  const handleToggleWatchlist = useCallback((id: string) => {
    const updated = toggleMyList(id);
    setMyListIds(updated);
  }, []);

  const isSavedInList = useCallback((id: string) => myListIds.includes(id), [myListIds]);

  const handleAdminLoginSuccess = () => {
    setIsAdmin(true);
    setIsAdminDashboardOpen(true);
  };

  const handleAdminLogout = () => {
    logoutAdmin();
    setIsAdmin(false);
    setIsAdminDashboardOpen(false);
  };

  const handleRecordView = useCallback((mediaId: string) => {
    const updated = recordMediaView(mediaId);
    setMediaItems(updated);
  }, []);

  const handleSelectCategoryFromHub = (categoryId: CategoryId) => {
    setSelectedCategoryFilter(categoryId);
    const element = document.getElementById(`section-${categoryId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const filteredMediaList = useMemo(() => {
    let result = mediaItems;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      return result.filter(item => {
        const latestEp = getLatestEpisodeNumber(item);
        const latestEpQueries =
          latestEp !== null
            ? [
                `الحلقة ${latestEp}`,
                `الحلقه ${latestEp}`,
                `حلقة ${latestEp}`,
                `حلقه ${latestEp}`,
                `الحلقة${latestEp}`,
                `حلقة${latestEp}`,
                `${item.title} ${latestEp}`,
                `${item.title} الحلقة ${latestEp}`,
                `${item.title} الحلقه ${latestEp}`
              ].map(s => s.toLowerCase())
            : [];

        const matchesLatestEp = latestEpQueries.some(term => term.includes(q) || q.includes(term));

        const matchesEpisodeDesc =
          item.type === 'series' &&
          item.seasons?.some(s =>
            s.episodes?.some(
              ep =>
                (ep.description && ep.description.toLowerCase().includes(q)) ||
                (ep.title && ep.title.toLowerCase().includes(q))
            )
          );

        return (
          item.title.toLowerCase().includes(q) ||
          matchesLatestEp ||
          matchesEpisodeDesc ||
          (item.originalTitle && item.originalTitle.toLowerCase().includes(q)) ||
          (Array.isArray(item.genres) && item.genres.some(g => g.toLowerCase().includes(q))) ||
          (item.synopsis && item.synopsis.toLowerCase().includes(q)) ||
          (item.keywords && item.keywords.some(k => k.toLowerCase().includes(q)))
        );
      });
    }

    if (activeTab === 'arabic') {
      result = result.filter(item => item.categoryId === 'arabic_cinema');
    } else if (activeTab === 'action') {
      result = result.filter(item => item.categoryId === 'foreign_action');
    } else if (activeTab === 'drama') {
      result = result.filter(item => item.categoryId === 'foreign_drama');
    } else if (activeTab === 'scifi') {
      result = result.filter(item => item.categoryId === 'foreign_scifi');
    } else if (activeTab === 'movies') {
      result = result.filter(item => item.type === 'movie');
    } else if (activeTab === 'series') {
      result = result.filter(item => item.type === 'series');
    } else if (activeTab === 'mylist') {
      result = result.filter(item => myListIds.includes(item.id));
    }

    if (selectedCategoryFilter && activeTab !== 'home') {
      result = result.filter(item => item.categoryId === selectedCategoryFilter);
    }

    return result;
  }, [mediaItems, searchQuery, activeTab, selectedCategoryFilter, myListIds]);

  const isWatchRoute = (route.mode === 'details' || route.mode === 'episode' || route.mode === 'notfound') && !searchQuery.trim();

  return (
    <div className="min-h-screen bg-[#060608] text-zinc-100 flex flex-col selection:bg-red-600 selection:text-white">
      <Navbar
        activeTab={isWatchRoute ? '' : activeTab}
        onSelectTab={(tab) => navigateHome(tab)}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (q.trim() && route.mode !== 'home') {
            setRoute({ mode: 'home', tab: 'home' });
            pushPath('/', true);
          }
        }}
        isAdmin={isAdmin}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
        onOpenAdminDashboard={() => setIsAdminDashboardOpen(true)}
        onAdminLogout={handleAdminLogout}
        myListCount={myListIds.length}
      />

      <main className="flex-1 pb-16">
        {searchQuery.trim() ? (
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
                  <Search className="w-5 h-5 text-[#D4A373]" />
                  <span>نتائج البحث عن: "{searchQuery}"</span>
                </h1>
                <p className="text-xs text-zinc-400 mt-1">
                  تم العثور على {filteredMediaList.length} عمل
                </p>
              </div>

              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-[#D4A373] hover:text-[#E8C088] underline"
              >
                مسح البحث
              </button>
            </div>

            {filteredMediaList.length === 0 ? (
              <div className="py-20 text-center text-zinc-400 space-y-3">
                <Search className="w-12 h-12 text-zinc-600 mx-auto" />
                <p className="text-base">لم نتمكن من العثور على أي عمل يطابق بحثك.</p>
                <p className="text-xs text-zinc-500">جرب البحث بكلمات أخرى أو تصفح الأقسام الرئيسية.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {filteredMediaList.map(item => (
                  <MediaCard
                    key={item.id}
                    item={item}
                    onPlay={(target) => navigateToMedia(target, true)}
                    onOpenDetails={(target) => navigateToMedia(target, false)}
                    isSavedInList={isSavedInList(item.id)}
                    onToggleList={handleToggleWatchlist}
                  />
                ))}
              </div>
            )}
          </div>
        ) : isWatchRoute ? (
          route.mode !== 'notfound' && activeRouteItem && !isInvalidEpisodeRoute ? (
            <MediaPage
              item={activeRouteItem}
              allItems={mediaItems}
              mode={route.mode === 'episode' ? 'episode' : 'details'}
              epParam={route.epParam}
              autoplay={route.autoplay}
              adSettings={adSettings}
              isSavedInList={isSavedInList(activeRouteItem.id)}
              isItemSaved={isSavedInList}
              onToggleList={handleToggleWatchlist}
              onNavigateHome={navigateHome}
              onNavigateToMedia={navigateToMedia}
              onNavigateToEpisode={navigateToEpisode}
              onRecordView={handleRecordView}
            />
          ) : !isCatalogLoaded ? (
            <div className="max-w-3xl mx-auto px-4 py-28 text-center space-y-4">
              <div className="w-10 h-10 border-4 border-[#881337]/30 border-t-[#D4A373] rounded-full animate-spin mx-auto" />
              <p className="text-sm text-zinc-400 font-medium">جاري تحميل صفحة العمل...</p>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-4">
              <Film className="w-14 h-14 text-zinc-600 mx-auto" />
              <h1 className="text-2xl font-black text-white">الصفحة غير موجودة</h1>
              <p className="text-sm text-zinc-400">
                تعذر العثور على الفيلم أو المسلسل المطلوب. ربما تم حذفه أو تغيير رابطه.
              </p>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateHome('home');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#881337] hover:bg-[#9F1239] text-white text-sm font-bold transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
                <span>العودة للصفحة الرئيسية</span>
              </a>
            </div>
          )
        ) : activeTab === 'home' ? (
          <div>
            {featuredItem && (
              <HeroBanner
                item={featuredItem}
                onPlay={(target) => navigateToMedia(target, true)}
                onMoreInfo={(target) => navigateToMedia(target, false)}
                isSavedInList={isSavedInList(featuredItem.id)}
                onToggleList={handleToggleWatchlist}
              />
            )}

            <BrandHub onSelectCategory={handleSelectCategoryFromHub} />

            {mediaItems.length === 0 ? (
              <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-3">
                <Film className="w-12 h-12 text-zinc-600 mx-auto" />
                <p className="text-base font-bold text-white">لا توجد أعمال في الكتالوج حالياً</p>
                <p className="text-xs text-zinc-400">
                  يمكنك إضافة أفلام ومسلسلات جديدة من لوحة التحكم، أو استعادة القائمة الافتراضية.
                </p>
              </div>
            ) : (
              <>
                <LatestEpisodesRow
                  items={mediaItems}
                  onPlayEpisode={(item, epId) => navigateToEpisode(item, epId)}
                  onOpenDetails={(target) => navigateToMedia(target, false)}
                />

                {adSettings.isEnabled && adSettings.homeBannerHtml && (
                  <div className="max-w-7xl mx-auto px-4 md:px-8 my-4">
                    <AdSlot htmlContent={adSettings.homeBannerHtml} label="إعلان ممول" />
                  </div>
                )}

                <Top10Row
                  items={mediaItems}
                  onPlay={(target) => navigateToMedia(target, true)}
                  onOpenDetails={(target) => navigateToMedia(target, false)}
                  isSavedInList={isSavedInList}
                  onToggleList={handleToggleWatchlist}
                />

                <div id="section-arabic_cinema">
                  <CategoryRow
                    category={CATEGORIES_ORDERED[0]}
                    items={mediaItems.filter(i => i.categoryId === 'arabic_cinema')}
                    onPlay={(target) => navigateToMedia(target, true)}
                    onOpenDetails={(target) => navigateToMedia(target, false)}
                    isSavedInList={isSavedInList}
                    onToggleList={handleToggleWatchlist}
                  />
                </div>

                <div id="section-foreign_action">
                  <CategoryRow
                    category={CATEGORIES_ORDERED[1]}
                    items={mediaItems.filter(i => i.categoryId === 'foreign_action')}
                    onPlay={(target) => navigateToMedia(target, true)}
                    onOpenDetails={(target) => navigateToMedia(target, false)}
                    isSavedInList={isSavedInList}
                    onToggleList={handleToggleWatchlist}
                  />
                </div>

                <div id="section-foreign_drama">
                  <CategoryRow
                    category={CATEGORIES_ORDERED[2]}
                    items={mediaItems.filter(i => i.categoryId === 'foreign_drama')}
                    onPlay={(target) => navigateToMedia(target, true)}
                    onOpenDetails={(target) => navigateToMedia(target, false)}
                    isSavedInList={isSavedInList}
                    onToggleList={handleToggleWatchlist}
                  />
                </div>

                <div id="section-foreign_scifi">
                  <CategoryRow
                    category={CATEGORIES_ORDERED[3]}
                    items={mediaItems.filter(i => i.categoryId === 'foreign_scifi')}
                    onPlay={(target) => navigateToMedia(target, true)}
                    onOpenDetails={(target) => navigateToMedia(target, false)}
                    isSavedInList={isSavedInList}
                    onToggleList={handleToggleWatchlist}
                  />
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-black text-white">
                  {activeTab === 'arabic' && 'السينما والمسلسلات العربية'}
                  {activeTab === 'action' && 'أفلام ومسلسلات الأكشن والإثارة الأجنبية'}
                  {activeTab === 'drama' && 'الدراما والأفلام الأجنبية المترجمة'}
                  {activeTab === 'scifi' && 'أفلام ومسلسلات الخيال العلمي والرعب'}
                  {activeTab === 'movies' && 'الأفلام السينمائية'}
                  {activeTab === 'series' && 'المسلسلات الكاملة'}
                  {activeTab === 'mylist' && 'قائمتي الخاصة'}
                </h1>
                <p className="text-xs text-zinc-400 mt-1">
                  {activeTab === 'mylist'
                    ? 'الأعمال التي قمت بحفظها لمشاهدتها لاحقاً'
                    : `عرض وتصفح أحدث الأعمال (${filteredMediaList.length} عمل)`}
                </p>
              </div>
            </div>

            {filteredMediaList.length === 0 ? (
              <div className="py-24 text-center text-zinc-400 space-y-3">
                {activeTab === 'mylist' ? (
                  <>
                    <Bookmark className="w-12 h-12 text-zinc-600 mx-auto" />
                    <p className="text-base font-semibold">قائمتك فارغة حالياً</p>
                    <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                      يمكنك إضافة أي فيلم أو مسلسل إلى قائمتك بالنقر على زر (+) لحفظه والمشاهدة لاحقاً.
                    </p>
                    <button
                      onClick={() => navigateHome('home')}
                      className="mt-4 px-4 py-2 rounded-xl bg-[#881337] hover:bg-[#9F1239] text-white text-xs font-bold"
                    >
                      تصفح الأعمال الآن
                    </button>
                  </>
                ) : (
                  <>
                    <Film className="w-12 h-12 text-zinc-600 mx-auto" />
                    <p className="text-base">لا توجد أعمال في هذا التصنيف حالياً.</p>
                  </>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {filteredMediaList.map(item => (
                  <MediaCard
                    key={item.id}
                    item={item}
                    onPlay={(target) => navigateToMedia(target, true)}
                    onOpenDetails={(target) => navigateToMedia(target, false)}
                    isSavedInList={isSavedInList(item.id)}
                    onToggleList={handleToggleWatchlist}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="bg-[#09090d] border-t border-zinc-800/80 py-8 px-4 md:px-8 text-xs text-zinc-400">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center md:items-start gap-2">
            <KubeLogo size="sm" onClick={() => setIsIntroOpen(true)} />
            <p className="text-zinc-400 max-w-md text-center md:text-right leading-relaxed text-xs">
              منصة البث السينمائي كيوبي موفي KuBe Movie. تجربة مشاهدة فائقة السرعة مع سيرفرات متعددة وأحدث الأفلام والمسلسلات العربية والأجنبية المترجمة (أكشن، دراما، إثارة، خيال علمي).
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-zinc-300">
            <a
              href="https://egy-turk.mmmi10na1010.workers.dev/"
              rel="noopener"
              className="px-3 py-1.5 rounded-lg bg-[#14141c] border border-zinc-800 hover:border-[#D4A373]/70 hover:text-white transition-colors"
            >
              ايجي تورك EGY TURK
            </a>
            <a
              href="https://egyflix.mmmi10na1010.workers.dev/"
              rel="noopener"
              className="px-3 py-1.5 rounded-lg bg-[#14141c] border border-zinc-800 hover:border-[#D4A373]/70 hover:text-white transition-colors"
            >
              ايجي فليكس EGYFLIX
            </a>
            <a
              href="https://egy-anime.mmmi10na1010.workers.dev/"
              rel="noopener"
              className="px-3 py-1.5 rounded-lg bg-[#14141c] border border-zinc-800 hover:border-[#D4A373]/70 hover:text-white transition-colors"
            >
              ايجي أنمي EgyAnime
            </a>
            {isAdmin && (
              <button
                onClick={() => setIsAdminDashboardOpen(true)}
                className="hover:text-[#D4A373] transition-colors flex items-center gap-1 font-medium"
              >
                <Shield className="w-3.5 h-3.5 text-[#C68B59]" />
                <span>لوحة تحكم المشرف</span>
              </button>
            )}
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-6 pt-5 border-t border-zinc-800/50 flex flex-col sm:flex-row items-center justify-between text-[11px] text-zinc-500 gap-2">
          <span>جميع الحقوق محفوظة © {new Date().getFullYear()} كيوبي موفي KuBe Movie</span>
          <span className="font-mono">KuBe Movie Stream Engine</span>
        </div>
      </footer>

      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onSuccess={handleAdminLoginSuccess}
      />

      {isAdmin && isAdminDashboardOpen && (
        <AdminDashboard
          items={mediaItems}
          onSaveItems={handleSaveItems}
          onResetCatalog={handleResetCatalog}
          onClose={() => setIsAdminDashboardOpen(false)}
        />
      )}

      <KubeIntroModal
        isOpen={isIntroOpen}
        onClose={() => setIsIntroOpen(false)}
      />
    </div>
  );
}
