import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Server,
  Maximize2,
  Tv,
  ChevronLeft,
  Download,
  Zap
} from 'lucide-react';
import { MediaItem, ServerSource, Episode, Season } from '../types';
import { getStoredAdSettings } from '../services/storage';
import { AdSlot } from './AdSlot';

interface VideoPlayerModalProps {
  item: MediaItem;
  initialEpisodeId?: string;
  onClose: () => void;
  onSelectEpisode?: (episodeId: string) => void;
  onRecordView?: (mediaId: string) => void;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  item,
  initialEpisodeId,
  onClose,
  onRecordView
}) => {
  const isSeries = item.type === 'series' && (item.seasons?.length ?? 0) > 0;

  const initialSeason = item.seasons?.[0];
  const [selectedSeason, setSelectedSeason] = useState<Season | undefined>(initialSeason);

  const findInitialEp = (): Episode | undefined => {
    if (!isSeries || !item.seasons) return undefined;
    if (initialEpisodeId) {
      for (const season of item.seasons) {
        const found = season.episodes.find(e => e.id === initialEpisodeId);
        if (found) return found;
      }
    }
    return initialSeason?.episodes[0];
  };

  const [currentEpisode, setCurrentEpisode] = useState<Episode | undefined>(findInitialEp);

  const availableServers: ServerSource[] = isSeries
    ? currentEpisode?.servers || []
    : item.servers || [];

  const [selectedServerIndex, setSelectedServerIndex] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isTheaterMode, setIsTheaterMode] = useState<boolean>(false);
  const videoContainerRef = useRef<HTMLDivElement>(null);
  const adSettings = getStoredAdSettings();

  const currentDownloadUrl = isSeries
    ? currentEpisode?.downloadUrl || item.downloadUrl || ''
    : item.downloadUrl || '';

  const resolveStreamingUrl = (rawUrl: string): { url: string; isEmbed: boolean } => {
    if (!rawUrl) return { url: '', isEmbed: false };
    let trimmed = rawUrl.trim();

    const hrefMatch = trimmed.match(/<a\s+(?:[^>]*?\s+)?href=["']([^"']+)["']/i);
    if (hrefMatch && hrefMatch[1]) {
      trimmed = hrefMatch[1].trim();
    }

    const iframeSrcMatch = trimmed.match(/<iframe\s+(?:[^>]*?\s+)?src=["']([^"']+)["']/i);
    if (iframeSrcMatch && iframeSrcMatch[1]) {
      trimmed = iframeSrcMatch[1].trim();
    }

    if (trimmed.includes('cdnplus.') && !trimmed.includes('/embed-')) {
      trimmed = trimmed.replace(/cdnplus\.[a-z]+\/([a-zA-Z0-9]+)\.html/, 'cdnplus.org/embed-$1.html');
      return { url: trimmed, isEmbed: true };
    }

    if (trimmed.includes('vidspeed.org') && !trimmed.includes('/embed-')) {
      trimmed = trimmed.replace(/vidspeed\.org\/([a-zA-Z0-9]+)\.html/, 'vidspeed.org/embed-$1.html');
      return { url: trimmed, isEmbed: true };
    }

    if (trimmed.includes('anafast.org') && !trimmed.includes('/embed-')) {
      trimmed = trimmed.replace(/anafast\.org\/([a-zA-Z0-9]+)\.html/, 'anafast.org/embed-$1.html');
      return { url: trimmed, isEmbed: true };
    }

    if ((trimmed.includes('dood.') || trimmed.includes('ds2play') || trimmed.includes('doodstream')) && !trimmed.includes('/e/')) {
      trimmed = trimmed.replace(/\/(d|f)\//, '/e/');
      return { url: trimmed, isEmbed: true };
    }

    if (trimmed.includes('streamtape.com') && !trimmed.includes('/e/')) {
      trimmed = trimmed.replace('/v/', '/e/');
      return { url: trimmed, isEmbed: true };
    }

    if (trimmed.includes('vidmoly.me') && !trimmed.includes('/embed-')) {
      trimmed = trimmed.replace(/vidmoly\.me\/([a-zA-Z0-9]+)/, 'vidmoly.me/embed-$1.html');
      return { url: trimmed, isEmbed: true };
    }

    const isEmbedLikely =
      trimmed.includes('embed') ||
      trimmed.includes('/e/') ||
      trimmed.includes('youtube.com') ||
      trimmed.includes('youtu.be') ||
      trimmed.includes('vimeo.com') ||
      trimmed.includes('vidsrc') ||
      trimmed.includes('autoembed') ||
      trimmed.includes('ok.ru') ||
      trimmed.endsWith('.html');

    return { url: trimmed, isEmbed: isEmbedLikely };
  };

  useEffect(() => {
    setSelectedServerIndex(0);
    setIsLoading(true);
    if (onRecordView) {
      onRecordView(item.id);
    }
  }, [currentEpisode?.id, item.id]);

  const currentServer: ServerSource | undefined = availableServers[selectedServerIndex] || availableServers[0];
  const resolvedStream = currentServer ? resolveStreamingUrl(currentServer.url) : { url: '', isEmbed: false };
  const hasValidStreamUrl = Boolean(resolvedStream.url && resolvedStream.url.trim());

  useEffect(() => {
    if (!hasValidStreamUrl) {
      setIsLoading(false);
      return;
    }
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3500);
    return () => clearTimeout(timer);
  }, [selectedServerIndex, currentEpisode?.id, hasValidStreamUrl]);

  const handleServerSwitch = (index: number) => {
    setIsLoading(true);
    setSelectedServerIndex(index);
  };

  const handleNextEpisode = () => {
    if (!isSeries || !selectedSeason || !currentEpisode) return;
    const sorted = selectedSeason.episodes.slice().sort((a, b) => a.episodeNumber - b.episodeNumber);
    const currentIndex = sorted.findIndex(e => e.id === currentEpisode.id);
    if (currentIndex >= 0 && currentIndex < sorted.length - 1) {
      setCurrentEpisode(sorted[currentIndex + 1]);
    }
  };

  const hasNextEpisode = (): boolean => {
    if (!isSeries || !selectedSeason || !currentEpisode) return false;
    const sorted = selectedSeason.episodes.slice().sort((a, b) => a.episodeNumber - b.episodeNumber);
    const currentIndex = sorted.findIndex(e => e.id === currentEpisode.id);
    return currentIndex >= 0 && currentIndex < sorted.length - 1;
  };

  const toggleFullscreen = () => {
    if (!videoContainerRef.current) return;
    if (!document.fullscreenElement) {
      videoContainerRef.current.requestFullscreen().catch(err => {
        console.error('Error attempting to enable fullscreen:', err);
      });
    } else {
      document.exitFullscreen().catch(err => {
        console.error('Error attempting to exit fullscreen:', err);
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#050507] flex flex-col overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#0b0b10] border-b border-zinc-800 px-4 py-3 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            title="رجوع"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div>
            <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <span>{item.title}</span>
              <span className="text-xs px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800 hidden sm:inline">
                {item.type === 'movie' ? 'فيلم' : 'مسلسل'}
              </span>
            </h3>
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              {isSeries && currentEpisode && (
                <>
                  <span className="text-red-400 font-semibold">{currentEpisode.title}</span>
                  <span>·</span>
                </>
              )}
              {currentServer && (
                <span className="text-zinc-400 font-mono">
                  {selectedServerIndex === 0 ? 'سيرفر VIP' : `سيرفر ${selectedServerIndex}`}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {currentDownloadUrl && (
            <a
              href={currentDownloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-sm"
              title="تحميل الحلقة أو الفيلم"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">تحميل</span>
            </a>
          )}

          <button
            onClick={() => setIsTheaterMode(!isTheaterMode)}
            className={`p-2 rounded-lg transition-colors text-zinc-300 hover:text-white ${
              isTheaterMode ? 'bg-red-600/30 text-red-300' : 'hover:bg-zinc-800'
            }`}
            title={isTheaterMode ? 'الوضع العادي' : 'وضع المسرح'}
          >
            <Tv className="w-5 h-5" />
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
            title="ملء الشاشة"
          >
            <Maximize2 className="w-5 h-5" />
          </button>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-[#14141c] border border-zinc-700 text-zinc-300 hover:text-white hover:border-red-500 transition-colors"
            title="إغلاق المشغل"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row p-4 md:p-6 gap-6 max-w-7xl mx-auto w-full">
        <div className={`flex flex-col flex-1 ${isTheaterMode ? 'w-full' : ''}`}>
          <div
            ref={videoContainerRef}
            className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl border border-zinc-800"
          >
            {isLoading && hasValidStreamUrl && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm pointer-events-none">
                <div className="w-10 h-10 border-4 border-[#881337]/30 border-t-[#D4A373] rounded-full animate-spin mb-3" />
                <span className="text-sm text-[#E8C088] font-medium">جاري تحميل البث...</span>
              </div>
            )}

            {currentServer && hasValidStreamUrl ? (
              resolvedStream.isEmbed || currentServer.type === 'embed' ? (
                <iframe
                  key={resolvedStream.url}
                  src={resolvedStream.url}
                  title={item.title}
                  className="w-full h-full border-0 bg-black"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                  allowFullScreen
                  onLoad={() => setIsLoading(false)}
                />
              ) : (
                <video
                  key={resolvedStream.url}
                  src={resolvedStream.url}
                  controls
                  autoPlay
                  playsInline
                  onLoadedData={() => setIsLoading(false)}
                  className="w-full h-full object-contain bg-black"
                >
                  متصفحك لا يدعم تشغيل هذا الفيديو مباشرة.
                </video>
              )
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 p-8 text-center">
                <Server className="w-12 h-12 text-red-500 mb-2" />
                <p>لا يتوفر سيرفر مشاهدة حالياً لهذا العمل.</p>
              </div>
            )}
          </div>

          <div className="mt-4 p-3.5 sm:p-4 rounded-2xl bg-[#101016]/95 border border-zinc-800/80 backdrop-blur-md shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3 pb-2.5 border-b border-zinc-800/60">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#9F1239]" />
                <span className="text-xs sm:text-sm font-bold text-zinc-200">سيرفرات المشاهدة:</span>
              </div>

              {hasNextEpisode() && (
                <button
                  onClick={handleNextEpisode}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#881337] hover:bg-[#9F1239] text-white text-xs font-bold shadow-sm transition-all transform hover:scale-105 active:scale-95"
                >
                  <span>الحلقة التالية</span>
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {availableServers.map((server, idx) => {
                const isActive = selectedServerIndex === idx;
                const isVip = idx === 0;
                const label = isVip ? 'سيرفر VIP' : `سيرفر ${idx}`;

                return (
                  <button
                    key={server.id || idx}
                    onClick={() => handleServerSwitch(idx)}
                    title={server.name || label}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-black transition-all duration-200 active:scale-95 ${
                      isVip
                        ? isActive
                          ? 'bg-[#C68B59] border-[#E8C088] text-black shadow-md scale-105'
                          : 'bg-[#21170e] border-[#C68B59]/50 text-[#E8C088] hover:border-[#E8C088] hover:bg-[#2c1f13]'
                        : isActive
                          ? 'bg-[#881337] border-[#9F1239] text-white shadow-md scale-105'
                          : 'bg-[#1c0b10] border-[#881337]/60 text-zinc-200 hover:border-[#9F1239] hover:text-white hover:bg-[#2a0e17]'
                    }`}
                  >
                    {isVip && <Zap className="w-3.5 h-3.5 fill-current shrink-0" />}
                    <span>{label}</span>
                  </button>
                );
              })}

              {currentDownloadUrl && (
                <a
                  href={currentDownloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-emerald-500/70 bg-emerald-950/60 hover:bg-emerald-600 text-emerald-300 hover:text-white text-xs font-bold transition-all shadow-sm active:scale-95"
                  title="سيرفر تحميل مباشر"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>سيرفر تحميل</span>
                </a>
              )}
            </div>

            {/* Adsterra Smartlink (ID: 32516665) */}
            <div className="mt-3 pt-2.5 border-t border-zinc-800/60 flex flex-wrap items-center justify-between gap-2">
              <a
                href="https://directyp.org/4/3045e12dc43998cb111afaff856ab5cf"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#280914] to-[#1a1310] hover:from-[#3d0e1e] hover:to-[#291d16] border border-[#881337]/60 hover:border-[#D4A373]/70 text-[#E8C088] hover:text-white text-xs font-bold transition-all active:scale-95"
              >
                <Zap className="w-3.5 h-3.5 text-[#D4A373] shrink-0" />
                <span>رابط سريع إضافي للمشاهدة والتحميل (دعم الموقع)</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800/90 text-zinc-400 font-normal">إعلان</span>
              </a>
            </div>

            {adSettings.isEnabled && adSettings.playerBannerHtml && (
              <AdSlot htmlContent={adSettings.playerBannerHtml} label="إعلان ممول" className="mt-3" />
            )}
          </div>
        </div>

        {isSeries && item.seasons && item.seasons.length > 0 && (
          <div className="w-full lg:w-80 xl:w-96 flex flex-col bg-[#101016] rounded-xl border border-zinc-800 overflow-hidden shrink-0 max-h-[600px]">
            <div className="p-3.5 border-b border-zinc-800 bg-[#14141c] flex items-center justify-between">
              <span className="text-sm font-bold text-zinc-200">الحلقات</span>
              {item.seasons.length > 1 && (
                <select
                  value={selectedSeason?.id}
                  onChange={(e) => {
                    const s = item.seasons?.find(sn => sn.id === e.target.value);
                    setSelectedSeason(s);
                    if (s && s.episodes.length > 0) {
                      setCurrentEpisode(s.episodes[0]);
                    }
                  }}
                  className="bg-[#181822] border border-zinc-700 text-red-300 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none"
                >
                  {item.seasons.map((sn) => (
                    <option key={sn.id} value={sn.id}>
                      {sn.title}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-2 content-start">
              {selectedSeason?.episodes
                .slice()
                .sort((a, b) => (a.episodeNumber || 0) - (b.episodeNumber || 0))
                .map((ep) => {
                  const isSelected = currentEpisode?.id === ep.id;
                  return (
                    <button
                      key={ep.id}
                      onClick={() => setCurrentEpisode(ep)}
                      className={`aspect-square rounded-xl flex flex-col items-center justify-center transition-all border font-mono ${
                        isSelected
                          ? 'bg-[#881337] border-[#9F1239] text-white font-black shadow-md scale-105'
                          : 'bg-[#161620] border-zinc-800 text-zinc-200 hover:bg-[#1f1f2b] hover:border-[#881337]'
                      }`}
                      title={ep.title || `الحلقة ${ep.episodeNumber}`}
                    >
                      <span className="text-[9px] opacity-75 font-sans font-medium">حلقة</span>
                      <span className="text-base font-black leading-none">{ep.episodeNumber}</span>
                    </button>
                  );
                })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
