/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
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
import { MediaDetailsModal } from './components/MediaDetailsModal';
import { VideoPlayerModal } from './components/VideoPlayerModal';
import { LatestEpisodesRow } from './components/LatestEpisodesRow';
import { getLatestEpisodeNumber } from './utils/imageHelper';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminDashboard } from './components/AdminDashboard';
import { KubeIntroModal } from './components/KubeIntroModal';
import { KubeLogo } from './components/KubeLogo';
import { AdSlot } from './components/AdSlot';

import {
  Film,
  Bookmark,
  Search,
  Shield
} from 'lucide-react';

export default function App() {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>(getStoredMediaItems);
  const [myListIds, setMyListIds] = useState<string[]>(getMyListIds);
  const [isAdmin, setIsAdmin] = useState<boolean>(isAdminLoggedIn);

  const [activeTab, setActiveTab] = useState<string>('home');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<CategoryId | null>(null);

  const [playingMedia, setPlayingMedia] = useState<MediaItem | null>(null);
  const [playingEpisodeId, setPlayingEpisodeId] = useState<string | undefined>(undefined);
  const [detailsMedia, setDetailsMedia] = useState<MediaItem | null>(null);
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

    fetchGlobalMediaCatalog().then((items) => {
      setMediaItems(items);
    });

    const unsubscribeCatalog = subscribeToGlobalMediaCatalog((cloudItems) => {
      setMediaItems(cloudItems);
    });

    const unsubscribeAds = subscribeToAdSettings((newAds) => {
      setAdSettings(newAds);
    });

    return () => {
      if (typeof unsubscribeCatalog === 'function') unsubscribeCatalog();
      if (typeof unsubscribeAds === 'function') unsubscribeAds();
    };
  }, []);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const watchId = params.get('watch');
      const epParam = params.get('ep') || params.get('episode');
      const searchParam = params.get('search');
      const tabParam = params.get('tab');

      if (watchId && !detailsMedia && !playingMedia) {
        const found = mediaItems.find(i => i.id === watchId);
        if (found) {
          if (epParam && found.type === 'series' && found.seasons) {
            const targetNum = Number(epParam);
            let targetEpId: string | undefined = undefined;
            for (const s of found.seasons) {
              const matched = s.episodes?.find(e => e.episodeNumber === targetNum || e.id === epParam);
              if (matched) {
                targetEpId = matched.id;
                break;
              }
            }
            if (targetEpId) {
              setPlayingMedia(found);
              setPlayingEpisodeId(targetEpId);
            } else {
              setDetailsMedia(found);
            }
          } else {
            setDetailsMedia(found);
          }
        }
      }
      if (searchParam) {
        setSearchQuery(searchParam);
      }
      if (tabParam) {
        setActiveTab(tabParam);
      }
    } catch (e) {
      console.warn('URL param parse error:', e);
    }
  }, [mediaItems]);

  useEffect(() => {
    const activeItem = detailsMedia || playingMedia;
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

    if (activeItem) {
      const isMovie = activeItem.type === 'movie';

      let currentEpNumber: number | null = null;
      if (!isMovie) {
        if (playingEpisodeId && activeItem.seasons) {
          for (const s of activeItem.seasons) {
            const found = s.episodes?.find(e => e.id === playingEpisodeId);
            if (found && typeof found.episodeNumber === 'number') {
              currentEpNumber = found.episodeNumber;
              break;
            }
          }
        }
        if (currentEpNumber === null) {
          currentEpNumber = getLatestEpisodeNumber(activeItem);
        }
      }

      const pageTitle = isMovie
        ? `مشاهدة فيلم ${activeItem.title} مترجم كامل HD اون لاين | كيوبي موفي KuBe Movie`
        : currentEpNumber
          ? `مشاهدة مسلسل ${activeItem.title} الحلقة ${currentEpNumber} مترجمة HD اون لاين | كيوبي موفي KuBe Movie`
          : `مشاهدة مسلسل ${activeItem.title} كامل مترجم بجودة عالية FHD | كيوبي موفي KuBe Movie`;

      const metaDesc = isMovie
        ? `مشاهدة وتحميل ${activeItem.title} (${activeItem.releaseYear}) فيلم ${activeItem.genres?.join('، ') || ''} بجودة 1080p FHD مع روابط وسيرفرات سريعة VIP على كيوبي موفي KuBe Movie.`
        : currentEpNumber
          ? `مشاهدة وتحميل مسلسل ${activeItem.title} الحلقة ${currentEpNumber} (${activeItem.releaseYear}) مترجمة كاملة بجودة عالية 1080p FHD مع سيرفرات مشاهدة سريعة VIP على كيوبي موفي.`
          : `مشاهدة وتحميل مسلسل ${activeItem.title} (${activeItem.releaseYear}) كامل مترجم بجودة 1080p FHD مع سيرفرات مشاهدة مباشرة VIP على كيوبي موفي.`;

      const currentUrl = `${origin}${window.location.pathname}?watch=${activeItem.id}${currentEpNumber ? `&ep=${currentEpNumber}` : ''}`;
      const posterImg = activeItem.posterUrl || activeItem.backdropUrl || `${origin}/favicon.ico`;

      document.title = pageTitle;
      setMeta('description', metaDesc);
      setMeta('og:title', pageTitle, true);
      setMeta('og:description', metaDesc, true);
      setMeta('og:url', currentUrl, true);
      setCanonical(currentUrl);
      if (posterImg) {
        setMeta('og:image', posterImg, true);
        setMeta('twitter:image', posterImg);
      }
      setMeta('og:type', isMovie ? 'video.movie' : 'video.tv_show', true);
      setMeta('twitter:title', pageTitle);
      setMeta('twitter:description', metaDesc);

      const url = new URL(window.location.href);
      url.searchParams.set('watch', activeItem.id);
      if (currentEpNumber) {
        url.searchParams.set('ep', String(currentEpNumber));
      } else {
        url.searchParams.delete('ep');
      }
      window.history.replaceState({}, '', url.toString());

      let script = document.getElementById('kube-schema-jsonld') as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.id = 'kube-schema-jsonld';
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      const categoryNames: Record<string, string> = {
        arabic_cinema: 'أفلام ومسلسلات عربية',
        foreign_action: 'أفلام ومسلسلات أكشن وإثارة',
        foreign_drama: 'مسلسلات وأفلام دراما أجنبية',
        foreign_scifi: 'أفلام ومسلسلات خيال علمي ورعب'
      };
      const catLabel = categoryNames[activeItem.categoryId] || 'أفلام ومسلسلات';

      const schemaData = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': isMovie ? 'Movie' : currentEpNumber ? 'TVEpisode' : 'TVSeries',
            'name': isMovie
              ? activeItem.title
              : currentEpNumber
                ? `${activeItem.title} الحلقة ${currentEpNumber}`
                : activeItem.title,
            'alternateName': activeItem.originalTitle || undefined,
            'headline': isMovie
              ? activeItem.title
              : currentEpNumber
                ? `${activeItem.title} الحلقة ${currentEpNumber}`
                : activeItem.title,
            'episodeNumber': currentEpNumber || undefined,
            'partOfSeries': !isMovie
              ? {
                  '@type': 'TVSeries',
                  'name': activeItem.title,
                  'url': `${origin}${window.location.pathname}?watch=${activeItem.id}`
                }
              : undefined,
            'image': posterImg,
            'description': activeItem.synopsis,
            'datePublished': `${activeItem.releaseYear}-01-01`,
            'genre': activeItem.genres,
            'inLanguage': 'ar',
            'aggregateRating': {
              '@type': 'AggregateRating',
              'ratingValue': activeItem.rating || 8.6,
              'bestRating': 10,
              'ratingCount': activeItem.views && activeItem.views > 20 ? activeItem.views : 1850
            },
            'offers': {
              '@type': 'Offer',
              'price': '0',
              'priceCurrency': 'USD',
              'availability': 'https://schema.org/InStock',
              'url': currentUrl
            }
          },
          {
            '@type': 'BreadcrumbList',
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'الرئيسية',
                'item': `${origin}/`
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': catLabel,
                'item': `${origin}/?tab=${activeItem.categoryId}`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': activeItem.title,
                'item': `${origin}/?watch=${activeItem.id}`
              },
              ...(currentEpNumber
                ? [
                    {
                      '@type': 'ListItem',
                      'position': 4,
                      'name': `الحلقة ${currentEpNumber}`,
                      'item': currentUrl
                    }
                  ]
                : [])
            ]
          }
        ]
      };
      script.text = JSON.stringify(schemaData);
    } else if (searchQuery.trim()) {
      document.title = `بحث عن "${searchQuery}" - مشاهدة أفلام ومسلسلات | كيوبي موفي KuBe Movie`;
    } else {
      document.title = 'كيوبي موفي KuBe Movie | موقع مشاهدة وتحميل الأفلام والمسلسلات العربية والأجنبية مترجمة';
      const homeDesc =
        'موقع كيوبي موفي KuBe Movie الرسمي لمشاهدة وتحميل أحدث الأفلام والمسلسلات العربية والمصرية والأجنبية المترجمة (أكشن، دراما، إثارة، خيال علمي) كاملة مجاناً وبأعلى جودة FHD.';
      setMeta('description', homeDesc);
      setMeta('og:title', 'كيوبي موفي KuBe Movie | أفلام ومسلسلات عربية وأجنبية مترجمة', true);
      setMeta('og:description', homeDesc, true);
      setCanonical(`${origin}/`);

      const url = new URL(window.location.href);
      if (url.searchParams.has('watch')) {
        url.searchParams.delete('watch');
        url.searchParams.delete('ep');
        window.history.replaceState(
          {},
          '',
          url.pathname + (url.searchParams.toString() ? `?${url.searchParams.toString()}` : '')
        );
      }
    }
  }, [detailsMedia, playingMedia, playingEpisodeId, searchQuery]);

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

  const handleToggleWatchlist = (id: string) => {
    const updated = toggleMyList(id);
    setMyListIds(updated);
  };

  const isSavedInList = (id: string) => myListIds.includes(id);

  const handleAdminLoginSuccess = () => {
    setIsAdmin(true);
    setIsAdminDashboardOpen(true);
  };

  const handleAdminLogout = () => {
    logoutAdmin();
    setIsAdmin(false);
    setIsAdminDashboardOpen(false);
  };

  const handlePlayMedia = (item: MediaItem, episodeId?: string) => {
    const updated = recordMediaView(item.id);
    setMediaItems(updated);

    setPlayingMedia(item);
    setPlayingEpisodeId(episodeId);
    setDetailsMedia(null);
  };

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

  return (
    <div className="min-h-screen bg-[#060608] text-zinc-100 flex flex-col selection:bg-red-600 selection:text-white">
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setSearchQuery('');
          setSelectedCategoryFilter(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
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
                    onPlay={handlePlayMedia}
                    onOpenDetails={setDetailsMedia}
                    isSavedInList={isSavedInList(item.id)}
                    onToggleList={handleToggleWatchlist}
                  />
                ))}
              </div>
            )}
          </div>
        ) : activeTab === 'home' ? (
          <div>
            {featuredItem && (
              <HeroBanner
                item={featuredItem}
                onPlay={handlePlayMedia}
                onMoreInfo={setDetailsMedia}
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
                <Top10Row
                  items={mediaItems}
                  onPlay={handlePlayMedia}
                  onOpenDetails={setDetailsMedia}
                  isSavedInList={isSavedInList}
                  onToggleList={handleToggleWatchlist}
                />

                {adSettings.isEnabled && adSettings.homeBannerHtml && (
                  <div className="max-w-7xl mx-auto px-4 md:px-8 my-4">
                    <AdSlot htmlContent={adSettings.homeBannerHtml} label="إعلان ممول" />
                  </div>
                )}

                <LatestEpisodesRow
                  items={mediaItems}
                  onPlayEpisode={(item, epId) => {
                    setPlayingMedia(item);
                    setPlayingEpisodeId(epId);
                    setDetailsMedia(null);
                  }}
                  onOpenDetails={setDetailsMedia}
                />

                <div id="section-arabic_cinema">
                  <CategoryRow
                    category={CATEGORIES_ORDERED[0]}
                    items={mediaItems.filter(i => i.categoryId === 'arabic_cinema')}
                    onPlay={handlePlayMedia}
                    onOpenDetails={setDetailsMedia}
                    isSavedInList={isSavedInList}
                    onToggleList={handleToggleWatchlist}
                  />
                </div>

                <div id="section-foreign_action">
                  <CategoryRow
                    category={CATEGORIES_ORDERED[1]}
                    items={mediaItems.filter(i => i.categoryId === 'foreign_action')}
                    onPlay={handlePlayMedia}
                    onOpenDetails={setDetailsMedia}
                    isSavedInList={isSavedInList}
                    onToggleList={handleToggleWatchlist}
                  />
                </div>

                <div id="section-foreign_drama">
                  <CategoryRow
                    category={CATEGORIES_ORDERED[2]}
                    items={mediaItems.filter(i => i.categoryId === 'foreign_drama')}
                    onPlay={handlePlayMedia}
                    onOpenDetails={setDetailsMedia}
                    isSavedInList={isSavedInList}
                    onToggleList={handleToggleWatchlist}
                  />
                </div>

                <div id="section-foreign_scifi">
                  <CategoryRow
                    category={CATEGORIES_ORDERED[3]}
                    items={mediaItems.filter(i => i.categoryId === 'foreign_scifi')}
                    onPlay={handlePlayMedia}
                    onOpenDetails={setDetailsMedia}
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
                      onClick={() => setActiveTab('home')}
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
                    onPlay={handlePlayMedia}
                    onOpenDetails={setDetailsMedia}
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

          <div className="flex flex-wrap items-center justify-center gap-6 text-zinc-400">
            <button
              onClick={() => {
                if (isAdmin) {
                  setIsAdminDashboardOpen(true);
                } else {
                  setIsAdminLoginOpen(true);
                }
              }}
              className="hover:text-[#D4A373] transition-colors flex items-center gap-1 font-medium"
            >
              <Shield className="w-3.5 h-3.5 text-[#C68B59]" />
              <span>{isAdmin ? 'لوحة تحكم المشرف' : 'تسجيل دخول المشرف (kube)'}</span>
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-6 pt-5 border-t border-zinc-800/50 flex flex-col sm:flex-row items-center justify-between text-[11px] text-zinc-500 gap-2">
          <span>جميع الحقوق محفوظة © {new Date().getFullYear()} كيوبي موفي KuBe Movie</span>
          <span className="font-mono">KuBe Movie Stream Engine</span>
        </div>
      </footer>

      {playingMedia && (
        <VideoPlayerModal
          item={playingMedia}
          initialEpisodeId={playingEpisodeId}
          onClose={() => setPlayingMedia(null)}
          onRecordView={(mediaId) => {
            const updated = recordMediaView(mediaId);
            setMediaItems(updated);
          }}
        />
      )}

      {detailsMedia && (
        <MediaDetailsModal
          item={detailsMedia}
          onClose={() => setDetailsMedia(null)}
          onPlay={handlePlayMedia}
          isSavedInList={isSavedInList(detailsMedia.id)}
          onToggleList={handleToggleWatchlist}
        />
      )}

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
