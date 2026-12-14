const FIREBASE_PROJECT_ID = 'gen-lang-client-0321363508';
const FIREBASE_API_KEY = 'AIzaSyCqudTTPdwV3Ws301pweBZ5K00n8Ax6g3c';
const FIRESTORE_DB_ID = 'ai-studio-miflix-d0679bc1-734b-44f8-bee6-35655b5c4f62';
const FIRESTORE_COLLECTION = 'kube_media_items';
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/${FIRESTORE_DB_ID}/documents`;
const INDEXNOW_KEY = 'kubemovie9f4c2a8e1b7d3056a4e8c2f1';
const SITE_NAME = 'كيوبي موفي KuBe Movie';
const SITEMAP_CHUNK_SIZE = 5000;

const SISTER_SAME_AS = [
  'https://egy-turk.mmmi10na1010.workers.dev/',
  'https://egyflix.mmmi10na1010.workers.dev/',
  'https://egy-anime.mmmi10na1010.workers.dev/'
];

const CATEGORY_MAP = {
  arabic_cinema: { tab: 'arabic', label: 'أفلام ومسلسلات عربية' },
  foreign_action: { tab: 'action', label: 'أفلام ومسلسلات أكشن وإثارة' },
  foreign_drama: { tab: 'drama', label: 'مسلسلات وأفلام دراما أجنبية' },
  foreign_scifi: { tab: 'scifi', label: 'أفلام ومسلسلات خيال علمي ورعب' }
};

const TAB_SEO_META = {
  home: {
    title: 'كيوبي موفي KuBe Movie | موقع مشاهدة وتحميل الأفلام والمسلسلات العربية والأجنبية مترجمة',
    description:
      'موقع كيوبي موفي KuBe Movie الرسمي لمشاهدة وتحميل أحدث الأفلام والمسلسلات العربية والمصرية والأجنبية المترجمة (أكشن، دراما، إثارة، خيال علمي) كاملة مجاناً وبأعلى جودة FHD.',
    heading: 'كيوبي موفي KuBe Movie - أحدث الأفلام والمسلسلات العربية والأجنبية'
  },
  arabic: {
    title: 'أفلام ومسلسلات عربية ومصرية حصرية HD | كيوبي موفي KuBe Movie',
    description:
      'شاهد وحمل أحدث الأفلام والمسلسلات العربية والمصرية والخليجية بجودة عالية 1080p FHD فور صدورها على موقع كيوبي موفي KuBe Movie.',
    heading: 'الأفلام والمسلسلات العربية والمصرية'
  },
  action: {
    title: 'أفلام ومسلسلات أكشن وإثارة أجنبية مترجمة HD | كيوبي موفي KuBe Movie',
    description:
      'أقوى أفلام ومسلسلات الأكشن والإثارة الأجنبية المترجمة بجودة فائقة وسيرفرات سريعة على كيوبي موفي KuBe Movie.',
    heading: 'أفلام ومسلسلات الأكشن والإثارة'
  },
  drama: {
    title: 'مسلسلات وأفلام دراما أجنبية مترجمة كاملة HD | كيوبي موفي KuBe Movie',
    description:
      'مشاهدة وتحميل أحدث مسلسلات وأفلام الدراما الأجنبية المترجمة للعربية كاملة بجودة عالية FHD على كيوبي موفي KuBe Movie.',
    heading: 'مسلسلات وأفلام الدراما المترجمة'
  },
  scifi: {
    title: 'أفلام ومسلسلات خيال علمي ورعب مترجمة 4K HD | كيوبي موفي KuBe Movie',
    description:
      'أحدث أفلام ومسلسلات الخيال العلمي والرعب والفانتازيا المترجمة للعربية كاملة مجاناً بجودة عالية على منصة كيوبي موفي KuBe Movie.',
    heading: 'أفلام ومسلسلات الخيال العلمي والرعب'
  },
  movies: {
    title: 'جميع الأفلام العربية والأجنبية المترجمة 4K HD | كيوبي موفي KuBe Movie',
    description:
      'تصفح ومشاهدة كافة الأفلام العربية والأجنبية الجديدة والحصرية مترجمة للعربية فور نزولها على كيوبي موفي KuBe Movie.',
    heading: 'جميع الأفلام المترجمة والحصرية'
  },
  series: {
    title: 'جميع المسلسلات العربية والأجنبية المترجمة كاملة HD | كيوبي موفي KuBe Movie',
    description:
      'تصفح ومشاهدة كافة المسلسلات العربية والأجنبية الجديدة والحصرية مترجمة للعربية جميع الحلقات على كيوبي موفي KuBe Movie.',
    heading: 'جميع المسلسلات الكاملة'
  }
};

function parseFirestoreValue(val) {
  if (!val || typeof val !== 'object') return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('nullValue' in val) return null;
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) {
    const arr = val.arrayValue.values || [];
    return arr.map(parseFirestoreValue).filter(v => v !== undefined);
  }
  if ('mapValue' in val) {
    return parseFirestoreFields(val.mapValue.fields || {});
  }
  return undefined;
}

function parseFirestoreFields(fields) {
  const out = {};
  if (!fields || typeof fields !== 'object') return out;
  for (const [k, v] of Object.entries(fields)) {
    const parsed = parseFirestoreValue(v);
    if (parsed !== undefined) {
      out[k] = parsed;
    }
  }
  return out;
}

function parseFirestoreDoc(doc) {
  if (!doc || !doc.name) return null;
  const idFromName = doc.name.split('/').pop();
  const data = parseFirestoreFields(doc.fields || {});
  if (data.deleted === true) return null;
  return {
    id: data.id || idFromName,
    ...data
  };
}

function normalizeImageUrl(url, origin = '') {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return origin ? `${origin}${trimmed}` : trimmed;
  const gDriveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (gDriveMatch && gDriveMatch[1]) {
    return `https://drive.google.com/uc?export=view&id=${gDriveMatch[1]}`;
  }
  if (trimmed.includes('dropbox.com') && trimmed.includes('dl=0')) {
    return trimmed.replace('dl=0', 'raw=1');
  }
  return trimmed;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function normalizeDateOnly(raw, fallbackYear) {
  if (typeof raw === 'string' && raw.trim()) {
    const t = Date.parse(raw);
    if (!Number.isNaN(t)) {
      return new Date(t).toISOString().slice(0, 10);
    }
  }
  if (fallbackYear && Number(fallbackYear) >= 1950 && Number(fallbackYear) <= 2030) {
    return `${fallbackYear}-01-01`;
  }
  return new Date().toISOString().slice(0, 10);
}

function toIsoDuration(raw) {
  if (!raw || typeof raw !== 'string') return undefined;
  const m = raw.match(/(\d+)\s*(?:m|min|د|دقيقة)?/i);
  if (!m) return undefined;
  const mins = Number(m[1]);
  if (!Number.isFinite(mins) || mins <= 0 || mins > 600) return undefined;
  return `PT${mins}M`;
}

function getLatestEpisode(item) {
  if (!item || item.type !== 'series' || !Array.isArray(item.seasons)) return null;
  let latest = null;
  for (const season of item.seasons) {
    if (!Array.isArray(season?.episodes)) continue;
    for (const ep of season.episodes) {
      const num = Number(ep?.episodeNumber);
      if (!Number.isNaN(num) && (latest === null || num > latest.num)) {
        latest = { num, ep };
      }
    }
  }
  return latest;
}

function flattenEpisodes(item) {
  const flat = [];
  if (!item || item.type !== 'series' || !Array.isArray(item.seasons)) return flat;
  for (const season of item.seasons) {
    const sNum = Number(season?.seasonNumber || 1);
    const eps = Array.isArray(season?.episodes) ? season.episodes : [];
    for (const ep of eps) {
      const epNum = Number(ep?.episodeNumber);
      if (!Number.isNaN(epNum)) {
        flat.push({ seasonNumber: sNum, seasonTitle: season?.title || `الموسم ${sNum}`, ep, epNum });
      }
    }
  }
  flat.sort((a, b) => a.epNum - b.epNum);
  return flat;
}

function sortByCreatedAtDesc(items) {
  return [...items].sort((a, b) => {
    const tA = (a.updatedAt || a.createdAt) ? new Date(a.updatedAt || a.createdAt).getTime() : 0;
    const tB = (b.updatedAt || b.createdAt) ? new Date(b.updatedAt || b.createdAt).getTime() : 0;
    return tB - tA;
  });
}

function pickRelatedItems(item, allItems, limit = 8) {
  if (!item || !Array.isArray(allItems)) return [];
  const itemGenres = new Set(Array.isArray(item.genres) ? item.genres : []);
  return allItems
    .filter(x => x && x.id && x.id !== item.id && !x.deleted)
    .map(x => {
      let score = 0;
      if (x.categoryId && x.categoryId === item.categoryId) score += 10;
      if (x.type === item.type) score += 3;
      if (Array.isArray(x.genres)) {
        for (const g of x.genres) {
          if (itemGenres.has(g)) score += 2;
        }
      }
      return { x, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(r => r.x);
}

function parseWatchTarget(url) {
  const cleanPath = url.pathname.replace(/\/+$/, '') || '/';
  if (cleanPath === '/watch' || cleanPath.startsWith('/watch/')) {
    const epMatch = cleanPath.match(/^\/watch\/([^/]+)\/ep\/([^/]+)$/i);
    if (epMatch) {
      return {
        watchId: decodeURIComponent(epMatch[1]),
        epParam: decodeURIComponent(epMatch[2]),
        isPlay: false,
        invalidWatchSubpath: false
      };
    }
    const playMatch = cleanPath.match(/^\/watch\/([^/]+)\/play$/i);
    if (playMatch) {
      return {
        watchId: decodeURIComponent(playMatch[1]),
        epParam: null,
        isPlay: true,
        invalidWatchSubpath: false
      };
    }
    const watchMatch = cleanPath.match(/^\/watch\/([^/]+)$/i);
    if (watchMatch) {
      return {
        watchId: decodeURIComponent(watchMatch[1]),
        epParam: null,
        isPlay: false,
        invalidWatchSubpath: false
      };
    }
    return { watchId: null, epParam: null, isPlay: false, invalidWatchSubpath: true };
  }
  return null;
}

async function fetchMediaItemById(id) {
  try {
    const res = await fetch(
      `${FIRESTORE_BASE}/${FIRESTORE_COLLECTION}/${encodeURIComponent(id)}?key=${FIREBASE_API_KEY}`
    );
    if (!res.ok) return null;
    const doc = await res.json();
    return parseFirestoreDoc(doc);
  } catch {
    return null;
  }
}

async function fetchAllMediaItems() {
  const items = [];
  const res = await fetch(`${FIRESTORE_BASE}:runQuery?key=${FIREBASE_API_KEY}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: FIRESTORE_COLLECTION }],
        limit: 2000
      }
    })
  });
  if (!res.ok) return items;
  const rows = await res.json();
  if (Array.isArray(rows)) {
    for (const row of rows) {
      if (!row?.document) continue;
      const parsed = parseFirestoreDoc(row.document);
      if (parsed && parsed.id && parsed.title && !parsed.deleted) {
        items.push(parsed);
      }
    }
  }
  return sortByCreatedAtDesc(items);
}

function buildSitemapEntries(origin, items) {
  const today = new Date().toISOString().slice(0, 10);
  const seenLocs = new Set();
  const entries = [];

  const pushEntry = (loc, lastmod, changefreq, priority, imageLoc = '', imageTitle = '') => {
    if (!loc || seenLocs.has(loc)) return;
    seenLocs.add(loc);
    const imgBlock = imageLoc
      ? `<image:image><image:loc>${escapeXml(imageLoc)}</image:loc><image:title>${escapeXml(imageTitle)}</image:title></image:image>`
      : '';
    entries.push(
      `  <url><loc>${escapeXml(loc)}</loc><lastmod>${escapeXml(lastmod)}</lastmod><changefreq>${changefreq}</changefreq><priority>${priority}</priority>${imgBlock}</url>`
    );
  };

  pushEntry(`${origin}/`, today, 'hourly', '1.0');
  for (const tab of ['arabic', 'action', 'drama', 'scifi', 'movies', 'series']) {
    pushEntry(`${origin}/?tab=${tab}`, today, 'daily', '0.9');
  }

  for (const item of items) {
    if (!item || !item.id || item.deleted) continue;
    const lastmod = normalizeDateOnly(item.updatedAt || item.createdAt, item.releaseYear);
    const posterImg = normalizeImageUrl(item.posterUrl || item.backdropUrl, origin);
    const mediaLoc = `${origin}/watch/${encodeURIComponent(item.id)}`;
    pushEntry(
      mediaLoc,
      lastmod,
      item.type === 'series' ? 'daily' : 'weekly',
      '0.95',
      posterImg,
      item.title
    );

    if (item.type === 'series' && Array.isArray(item.seasons)) {
      for (const season of item.seasons) {
        if (!Array.isArray(season?.episodes)) continue;
        for (const ep of season.episodes) {
          const epNum = ep?.episodeNumber ?? ep?.id;
          if (epNum === undefined || epNum === null || epNum === '') continue;
          const epLoc = `${origin}/watch/${encodeURIComponent(item.id)}/ep/${encodeURIComponent(String(epNum))}`;
          const epTitle = `مسلسل ${item.title} الحلقة ${epNum} مترجمة`;
          pushEntry(epLoc, lastmod, 'daily', '0.85', posterImg, epTitle);
        }
      }
    }
  }
  return entries;
}

function buildSitemapXml(origin, items, pageNum = null) {
  const entries = buildSitemapEntries(origin, items);
  const totalPages = Math.max(1, Math.ceil(entries.length / SITEMAP_CHUNK_SIZE));
  if (pageNum === null && entries.length > SITEMAP_CHUNK_SIZE) {
    const today = new Date().toISOString().slice(0, 10);
    const indexLines = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    ];
    for (let p = 1; p <= totalPages; p++) {
      indexLines.push(`  <sitemap><loc>${escapeXml(origin)}/sitemap-${p}.xml</loc><lastmod>${today}</lastmod></sitemap>`);
    }
    indexLines.push('</sitemapindex>');
    return indexLines.join('\n');
  }

  const slice = pageNum !== null
    ? entries.slice((pageNum - 1) * SITEMAP_CHUNK_SIZE, pageNum * SITEMAP_CHUNK_SIZE)
    : entries;

  if (pageNum !== null && slice.length === 0) return null;

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...slice,
    '</urlset>'
  ].join('\n');
}

function buildRssXml(origin, items) {
  const nowRfc = new Date().toUTCString();
  const feedItems = items.filter(x => x && !x.deleted).slice(0, 40).map(item => {
    const latest = getLatestEpisode(item);
    const isSeriesEp = item.type === 'series' && latest !== null;
    const itemTitle = isSeriesEp
      ? `مشاهدة مسلسل ${item.title} الحلقة ${latest.num} مترجمة HD`
      : item.type === 'series'
        ? `مشاهدة مسلسل ${item.title} كامل HD`
        : `مشاهدة فيلم ${item.title} كامل HD`;
    const link = isSeriesEp
      ? `${origin}/watch/${encodeURIComponent(item.id)}/ep/${encodeURIComponent(String(latest.num))}`
      : `${origin}/watch/${encodeURIComponent(item.id)}`;
    const pubDate = (item.updatedAt || item.createdAt) ? new Date(item.updatedAt || item.createdAt).toUTCString() : nowRfc;
    const posterImg = normalizeImageUrl(item.posterUrl || item.backdropUrl, origin);
    const desc =
      (isSeriesEp && latest.ep?.description) ||
      item.synopsis ||
      `مشاهدة وتحميل ${item.title} بجودة عالية FHD على موقع ${SITE_NAME}.`;
    return [
      '    <item>',
      `      <title>${escapeXml(itemTitle)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
      `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
      `      <description>${escapeXml(desc)}</description>`,
      posterImg ? `      <enclosure url="${escapeXml(posterImg)}" type="image/jpeg" />` : '',
      '    </item>'
    ]
      .filter(Boolean)
      .join('\n');
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${SITE_NAME} - أحدث الأفلام والمسلسلات العربية والأجنبية</title>`,
    `    <link>${escapeXml(origin)}/</link>`,
    `    <atom:link href="${escapeXml(origin)}/rss.xml" rel="self" type="application/rss+xml" />`,
    `    <description>تحديثات الأفلام والمسلسلات العربية والأجنبية المترجمة على منصة ${SITE_NAME}</description>`,
    '    <language>ar</language>',
    `    <lastBuildDate>${escapeXml(nowRfc)}</lastBuildDate>`,
    ...feedItems,
    '  </channel>',
    '</rss>'
  ].join('\n');
}

function updateRobotsAndCanonicalTags(html, canonicalUrl, robotsContent) {
  let out = html;
  if (/<meta\s+name="robots"/i.test(out)) {
    out = out.replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta name="robots" content="${escapeHtml(robotsContent)}" />`
    );
  } else {
    out = out.replace(/<\/head>/i, () => `    <meta name="robots" content="${escapeHtml(robotsContent)}" />\n  </head>`);
  }
  if (/<meta\s+name="googlebot"/i.test(out)) {
    out = out.replace(
      /<meta\s+name="googlebot"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta name="googlebot" content="${escapeHtml(robotsContent)}" />`
    );
  } else {
    out = out.replace(/<\/head>/i, () => `    <meta name="googlebot" content="${escapeHtml(robotsContent)}" />\n  </head>`);
  }
  out = out.replace(
    /<link\s+rel="canonical"[^>]*>/i,
    () => `<link rel="canonical" id="kube-canonical-link" href="${escapeHtml(canonicalUrl)}" />`
  );
  return out;
}

function injectNotFoundSeoIntoHtml(html, origin) {
  const pageTitle = `الصفحة غير موجودة (404) | ${SITE_NAME}`;
  const metaDesc = `عذراً، الصفحة أو العمل المطلوب غير متوفر حالياً على منصة ${SITE_NAME}.`;
  const canonicalUrl = `${origin}/`;
  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: pageTitle,
    description: metaDesc,
    url: canonicalUrl,
    inLanguage: 'ar'
  };
  const rootFallbackHtml = `<div id="root"><article style="max-width:720px;margin:48px auto;padding:24px;color:#eee;text-align:center;"><h1 style="color:#dc2626;font-size:28px;margin-bottom:12px;">الصفحة غير موجودة (404)</h1><p style="color:#aaa;font-size:15px;margin-bottom:20px;">${escapeHtml(metaDesc)}</p><nav><a href="/" style="color:#fff;">العودة إلى الصفحة الرئيسية</a> | <a href="/?tab=movies" style="color:#D4A373;">جميع الأفلام</a> | <a href="/?tab=series" style="color:#D4A373;">جميع المسلسلات</a></nav></article></div>`;
  let out = html;
  out = out.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(pageTitle)}</title>`);
  out = out.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="description" content="${escapeHtml(metaDesc)}" />`);
  out = out.replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:title" content="${escapeHtml(pageTitle)}" />`);
  out = out.replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:description" content="${escapeHtml(metaDesc)}" />`);
  out = out.replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`);
  out = out.replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:title" content="${escapeHtml(pageTitle)}" />`);
  out = out.replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:description" content="${escapeHtml(metaDesc)}" />`);
  out = out.replace(/<link\s+rel="(?:prev|next)"[^>]*>\s*/gi, '');
  out = updateRobotsAndCanonicalTags(out, canonicalUrl, 'noindex, nofollow');
  const safeJsonLd = JSON.stringify(schemaData).replace(/<\/script/gi, '<\\/script');
  out = out.replace(
    /<script\s+id="kube-schema-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    () => `<script id="kube-schema-jsonld" type="application/ld+json">${safeJsonLd}</script>`
  );
  out = out.replace(
    /<!-- KUBE_SEO_ROOT_START -->[\s\S]*?<!-- KUBE_SEO_ROOT_END -->/i,
    () => `<!-- KUBE_SEO_ROOT_START -->${rootFallbackHtml}<!-- KUBE_SEO_ROOT_END -->`
  );
  return out;
}

function injectSeoIntoHtml(html, origin, item, epParam, allItems = [], isPlay = false) {
  const isMovie = item.type === 'movie';
  let currentEpNumber = null;
  let matchedEpisode = null;
  let prevEpUrl = null;
  let nextEpUrl = null;
  let prevEpNumber = null;
  let nextEpNumber = null;
  let matchedSeasonNum = 1;

  const flatEps = flattenEpisodes(item);
  if (!isMovie && epParam && flatEps.length > 0) {
    const targetNum = Number(epParam);
    const idx = flatEps.findIndex(
      e => e.epNum === targetNum || String(e.ep?.id) === String(epParam)
    );
    if (idx < 0) {
      return null; // Invalid episode -> caller returns 404
    }
    matchedEpisode = flatEps[idx].ep;
    currentEpNumber = flatEps[idx].epNum;
    matchedSeasonNum = flatEps[idx].seasonNumber;
    if (idx > 0) {
      prevEpNumber = flatEps[idx - 1].epNum;
      prevEpUrl = `${origin}/watch/${encodeURIComponent(item.id)}/ep/${encodeURIComponent(String(prevEpNumber))}`;
    }
    if (idx < flatEps.length - 1) {
      nextEpNumber = flatEps[idx + 1].epNum;
      nextEpUrl = `${origin}/watch/${encodeURIComponent(item.id)}/ep/${encodeURIComponent(String(nextEpNumber))}`;
    }
  } else if (isMovie && epParam) {
    return null; // Episode route on a movie -> caller returns 404
  }

  const canonicalUrl =
    !isMovie && currentEpNumber !== null
      ? `${origin}/watch/${encodeURIComponent(item.id)}/ep/${encodeURIComponent(String(currentEpNumber))}`
      : `${origin}/watch/${encodeURIComponent(item.id)}`;

  const releaseYear = item.releaseYear || 2026;
  const pageTitle = isMovie
    ? `مشاهدة فيلم ${item.title} (${releaseYear}) كامل HD اون لاين | ${SITE_NAME}`
    : currentEpNumber !== null
      ? `مشاهدة مسلسل ${item.title} الحلقة ${currentEpNumber} HD اون لاين | ${SITE_NAME}`
      : `مشاهدة مسلسل ${item.title} (${releaseYear}) كامل بجودة عالية FHD | ${SITE_NAME}`;

  const genresStr = Array.isArray(item.genres) ? item.genres.join('، ') : '';
  const epDescSnippet = matchedEpisode?.description ? `${matchedEpisode.description} ` : '';
  const synopsisSnippet = item.synopsis ? `${item.synopsis} ` : '';
  const metaDesc = isMovie
    ? `مشاهدة وتحميل فيلم ${item.title} (${releaseYear}) ${genresStr} بجودة ${item.quality || '1080p FHD'}. ${synopsisSnippet}على ${SITE_NAME}.`
    : currentEpNumber !== null
      ? `مشاهدة وتحميل مسلسل ${item.title} الحلقة ${currentEpNumber} (${releaseYear}) كاملة بجودة ${item.quality || '1080p FHD'}. ${epDescSnippet}على ${SITE_NAME}.`
      : `مشاهدة وتحميل مسلسل ${item.title} (${releaseYear}) كامل جميع الحلقات بجودة ${item.quality || '1080p FHD'}. ${synopsisSnippet}على ${SITE_NAME}.`;

  const posterImg = normalizeImageUrl(item.posterUrl || item.backdropUrl, origin);
  const keywordsList = [
    ...(Array.isArray(item.keywords) ? item.keywords : []),
    currentEpNumber !== null ? `مسلسل ${item.title} الحلقة ${currentEpNumber}` : `${item.title}`,
    'كيوبي موفي',
    'KuBe Movie'
  ];
  const metaKeywords = Array.from(new Set(keywordsList)).join('، ');
  const catInfo = CATEGORY_MAP[item.categoryId] || { tab: 'home', label: 'أفلام ومسلسلات' };
  const datePublished = `${releaseYear}-01-01`;
  const isoDuration = toIsoDuration(matchedEpisode?.duration || item.duration);
  const castArray = Array.isArray(item.cast) && item.cast.length > 0
    ? item.cast.map(name => ({ '@type': 'Person', name }))
    : undefined;

  const mainEntity = isMovie
    ? {
        '@type': 'Movie',
        name: item.title,
        alternateName: item.originalTitle || undefined,
        image: posterImg || undefined,
        description: item.synopsis || metaDesc,
        datePublished,
        genre: Array.isArray(item.genres) && item.genres.length > 0 ? item.genres : undefined,
        duration: isoDuration,
        countryOfOrigin: item.country ? { '@type': 'Country', name: item.country } : undefined,
        actor: castArray,
        inLanguage: 'ar',
        url: canonicalUrl
      }
    : currentEpNumber !== null
      ? {
          '@type': 'TVEpisode',
          name: `${item.title} - الحلقة ${currentEpNumber}`,
          episodeNumber: Number(currentEpNumber) || currentEpNumber,
          description: matchedEpisode?.description || item.synopsis || metaDesc,
          image: posterImg || undefined,
          duration: isoDuration,
          inLanguage: 'ar',
          url: canonicalUrl,
          partOfSeason: {
            '@type': 'TVSeason',
            seasonNumber: matchedSeasonNum,
            name: `الموسم ${matchedSeasonNum}`
          },
          partOfSeries: {
            '@type': 'TVSeries',
            name: item.title,
            url: `${origin}/watch/${encodeURIComponent(item.id)}`
          },
          actor: castArray
        }
      : {
          '@type': 'TVSeries',
          name: item.title,
          alternateName: item.originalTitle || undefined,
          image: posterImg || undefined,
          description: item.synopsis || metaDesc,
          datePublished,
          genre: Array.isArray(item.genres) && item.genres.length > 0 ? item.genres : undefined,
          numberOfSeasons: Array.isArray(item.seasons) ? item.seasons.length : undefined,
          numberOfEpisodes: flatEps.length > 0 ? flatEps.length : undefined,
          countryOfOrigin: item.country ? { '@type': 'Country', name: item.country } : undefined,
          actor: castArray,
          inLanguage: 'ar',
          url: canonicalUrl
        };

  const schemaData = {
    '@context': 'https://schema.org',
    '@graph': [
      mainEntity,
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: catInfo.label, item: `${origin}/?tab=${catInfo.tab}` },
          {
            '@type': 'ListItem',
            position: 3,
            name: item.title,
            item: `${origin}/watch/${encodeURIComponent(item.id)}`
          },
          ...(currentEpNumber !== null
            ? [
                {
                  '@type': 'ListItem',
                  position: 4,
                  name: `الحلقة ${currentEpNumber}`,
                  item: canonicalUrl
                }
              ]
            : [])
        ]
      }
    ]
  };

  let episodeNavHtml = '';
  if (prevEpUrl || nextEpUrl) {
    episodeNavHtml = `<nav style="margin:14px 0;">${
      prevEpUrl ? `<a href="${escapeHtml(prevEpUrl)}">الحلقة السابقة (${escapeHtml(prevEpNumber)})</a>` : ''
    }${prevEpUrl && nextEpUrl ? ' | ' : ''}${
      nextEpUrl ? `<a href="${escapeHtml(nextEpUrl)}">الحلقة التالية (${escapeHtml(nextEpNumber)})</a>` : ''
    }</nav>`;
  }

  let episodeLinksHtml = '';
  if (!isMovie && flatEps.length > 0) {
    const links = flatEps.map(({ epNum }) => {
      const epHref = `/watch/${encodeURIComponent(item.id)}/ep/${encodeURIComponent(String(epNum))}`;
      return `<li><a href="${escapeHtml(epHref)}">مشاهدة مسلسل ${escapeHtml(item.title)} الحلقة ${escapeHtml(epNum)} HD</a></li>`;
    });
    episodeLinksHtml = `<section><h2>جميع حلقات مسلسل ${escapeHtml(item.title)}</h2><ul>${links.join('')}</ul></section>`;
  }

  const related = pickRelatedItems(item, allItems, 8);
  const relatedHtml = related.length > 0
    ? `<aside><h2>أعمال مشابهة قد تعجبك</h2><ul>${related
        .map(r => `<li><a href="/watch/${encodeURIComponent(r.id)}">${escapeHtml(r.title)} (${escapeHtml(r.releaseYear || 2026)})</a></li>`)
        .join('')}</ul></aside>`
    : '';

  const specs = [
    item.releaseYear ? `<li>سنة الإنتاج: ${escapeHtml(item.releaseYear)}</li>` : '',
    genresStr ? `<li>التصنيف: ${escapeHtml(genresStr)}</li>` : '',
    item.quality ? `<li>الجودة: ${escapeHtml(item.quality)}</li>` : '',
    item.duration ? `<li>المدة: ${escapeHtml(item.duration)}</li>` : '',
    item.country ? `<li>الدولة: ${escapeHtml(item.country)}</li>` : '',
    Array.isArray(item.cast) && item.cast.length > 0 ? `<li>طاقم العمل: ${escapeHtml(item.cast.join('، '))}</li>` : ''
  ].filter(Boolean).join('');

  const posterAlt = isMovie
    ? `بوستر فيلم ${item.title}`
    : currentEpNumber !== null
      ? `بوستر مسلسل ${item.title} الحلقة ${currentEpNumber}`
      : `بوستر مسلسل ${item.title}`;

  const rootFallbackHtml = `<div id="root"><article style="max-width:960px;margin:0 auto;padding:24px;color:#eee;"><nav aria-label="Breadcrumb"><a href="/">الرئيسية</a> &gt; <a href="/?tab=${escapeHtml(catInfo.tab)}">${escapeHtml(catInfo.label)}</a> &gt; <a href="/watch/${encodeURIComponent(item.id)}">${escapeHtml(item.title)}</a>${currentEpNumber !== null ? ` &gt; <span>الحلقة ${escapeHtml(currentEpNumber)}</span>` : ''}</nav><h1>${escapeHtml(
    isMovie
      ? `مشاهدة فيلم ${item.title} (${releaseYear}) HD`
      : currentEpNumber !== null
        ? `مشاهدة مسلسل ${item.title} الحلقة ${currentEpNumber} HD`
        : `مشاهدة مسلسل ${item.title} (${releaseYear}) كامل`
  )}</h1>${posterImg ? `<img src="${escapeHtml(posterImg)}" alt="${escapeHtml(posterAlt)}" width="240" height="360" />` : ''}${episodeNavHtml}<p>${escapeHtml(matchedEpisode?.description || item.synopsis || metaDesc)}</p>${specs ? `<ul>${specs}</ul>` : ''}${episodeLinksHtml}${relatedHtml}</article></div>`;

  const robotsContent = isPlay
    ? 'noindex, follow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  let out = html;
  out = out.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(pageTitle)}</title>`);
  out = out.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="description" content="${escapeHtml(metaDesc)}" />`);
  out = out.replace(/<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="keywords" content="${escapeHtml(metaKeywords)}" />`);
  out = out.replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:title" content="${escapeHtml(pageTitle)}" />`);
  out = out.replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:description" content="${escapeHtml(metaDesc)}" />`);
  out = out.replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`);
  out = out.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:type" content="${isMovie ? 'video.movie' : currentEpNumber !== null ? 'video.episode' : 'video.tv_show'}" />`
  );
  out = out.replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:title" content="${escapeHtml(pageTitle)}" />`);
  out = out.replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:description" content="${escapeHtml(metaDesc)}" />`);
  out = out.replace(/<meta\s+property="og:image(?::alt)?"[^>]*>\s*/gi, '');
  out = out.replace(/<meta\s+name="twitter:image"[^>]*>\s*/gi, '');
  out = out.replace(/<link\s+rel="(?:prev|next)"[^>]*>\s*/gi, '');
  out = updateRobotsAndCanonicalTags(out, canonicalUrl, robotsContent);

  const headExtra = [
    posterImg ? `<meta property="og:image" content="${escapeHtml(posterImg)}" />` : '',
    posterImg ? `<meta property="og:image:alt" content="${escapeHtml(pageTitle)}" />` : '',
    posterImg ? `<meta name="twitter:image" content="${escapeHtml(posterImg)}" />` : '',
    prevEpUrl ? `<link rel="prev" href="${escapeHtml(prevEpUrl)}" />` : '',
    nextEpUrl ? `<link rel="next" href="${escapeHtml(nextEpUrl)}" />` : ''
  ].filter(Boolean).join('\n    ');
  if (headExtra) {
    out = out.replace(/<\/head>/i, () => `    ${headExtra}\n  </head>`);
  }
  const safeJsonLd = JSON.stringify(schemaData).replace(/<\/script/gi, '<\\/script');
  out = out.replace(
    /<script\s+id="kube-schema-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    () => `<script id="kube-schema-jsonld" type="application/ld+json">${safeJsonLd}</script>`
  );
  out = out.replace(
    /<!-- KUBE_SEO_ROOT_START -->[\s\S]*?<!-- KUBE_SEO_ROOT_END -->/i,
    () => `<!-- KUBE_SEO_ROOT_START -->${rootFallbackHtml}<!-- KUBE_SEO_ROOT_END -->`
  );
  return { html: out, robotsContent };
}

function injectCatalogSeoIntoHtml(html, origin, tab, items, searchQuery = '') {
  const isSearch = Boolean(searchQuery && searchQuery.trim());
  const isMyList = tab === 'mylist';
  const safeTab = TAB_SEO_META[tab] ? tab : 'home';
  const meta = isSearch
    ? {
        title: `نتائج البحث عن "${searchQuery.trim()}" | ${SITE_NAME}`,
        description: `نتائج البحث عن ${searchQuery.trim()} في أفلام ومسلسلات ${SITE_NAME}.`,
        heading: `نتائج البحث عن "${searchQuery.trim()}"`
      }
    : isMyList
      ? {
          title: `قائمتي الخاصة | ${SITE_NAME}`,
          description: `قائمة الأفلام والمسلسلات المحفوظة للمشاهدة لاحقاً على ${SITE_NAME}.`,
          heading: 'قائمتي الخاصة'
        }
      : TAB_SEO_META[safeTab];

  const canonicalUrl =
    isSearch || isMyList || safeTab === 'home'
      ? `${origin}/`
      : `${origin}/?tab=${encodeURIComponent(safeTab)}`;

  const robotsContent =
    isSearch || isMyList
      ? 'noindex, follow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  let filtered = items.filter(x => x && !x.deleted);
  if (isSearch) {
    const q = searchQuery.trim().toLowerCase();
    filtered = filtered.filter(
      i =>
        (i.title && i.title.toLowerCase().includes(q)) ||
        (i.originalTitle && i.originalTitle.toLowerCase().includes(q)) ||
        (Array.isArray(i.genres) && i.genres.some(g => g.toLowerCase().includes(q)))
    );
  } else if (safeTab === 'arabic') filtered = filtered.filter(i => i.categoryId === 'arabic_cinema');
  else if (safeTab === 'action') filtered = filtered.filter(i => i.categoryId === 'foreign_action');
  else if (safeTab === 'drama') filtered = filtered.filter(i => i.categoryId === 'foreign_drama');
  else if (safeTab === 'scifi') filtered = filtered.filter(i => i.categoryId === 'foreign_scifi');
  else if (safeTab === 'movies') filtered = filtered.filter(i => i.type === 'movie');
  else if (safeTab === 'series') filtered = filtered.filter(i => i.type === 'series');

  const listSlice = filtered.slice(0, 60);
  const itemListElements = listSlice.map((item, idx) => {
    const latest = getLatestEpisode(item);
    const href =
      item.type === 'series' && latest
        ? `${origin}/watch/${encodeURIComponent(item.id)}/ep/${encodeURIComponent(String(latest.num))}`
        : `${origin}/watch/${encodeURIComponent(item.id)}`;
    return {
      '@type': 'ListItem',
      position: idx + 1,
      name: item.title,
      url: href
    };
  });

  const graph = isSearch
    ? [
        {
          '@type': 'SearchResultsPage',
          name: meta.heading,
          url: canonicalUrl,
          inLanguage: 'ar'
        }
      ]
    : isMyList
      ? [
          {
            '@type': 'WebPage',
            name: meta.heading,
            url: canonicalUrl,
            inLanguage: 'ar'
          }
        ]
      : [
          {
            '@type': 'WebSite',
            '@id': `${origin}/#website`,
            url: `${origin}/`,
            name: SITE_NAME,
            alternateName: ['كيوبي موفي', 'كيوبي موفى', 'كيوبي سينما', 'موقع كيوبي موفي', 'KuBe Movie', 'KubeMovie', 'kubemovie'],
            description: meta.description,
            inLanguage: 'ar',
            potentialAction: {
              '@type': 'SearchAction',
              target: `${origin}/?search={search_term_string}`,
              'query-input': 'required name=search_term_string'
            }
          },
          {
            '@type': 'Organization',
            '@id': `${origin}/#organization`,
            name: SITE_NAME,
            url: `${origin}/`,
            sameAs: SISTER_SAME_AS
          },
          ...(safeTab !== 'home'
            ? [
                {
                  '@type': 'CollectionPage',
                  name: meta.heading,
                  description: meta.description,
                  url: canonicalUrl,
                  inLanguage: 'ar'
                },
                {
                  '@type': 'BreadcrumbList',
                  itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${origin}/` },
                    { '@type': 'ListItem', position: 2, name: meta.heading, item: canonicalUrl }
                  ]
                }
              ]
            : []),
          {
            '@type': 'ItemList',
            name: meta.heading,
            url: canonicalUrl,
            numberOfItems: itemListElements.length,
            itemListElement: itemListElements
          }
        ];

  const schemaData = { '@context': 'https://schema.org', '@graph': graph };

  const catalogLinksHtml = listSlice
    .map(item => {
      const latest = getLatestEpisode(item);
      const itemHref = `/watch/${encodeURIComponent(item.id)}`;
      const epHref = latest
        ? `/watch/${encodeURIComponent(item.id)}/ep/${encodeURIComponent(String(latest.num))}`
        : null;
      const poster = normalizeImageUrl(item.posterUrl || item.backdropUrl, origin);
      const imgTag = poster
        ? `<img src="${escapeHtml(poster)}" alt="${escapeHtml(`بوستر ${item.title}`)}" width="90" height="135" loading="lazy" /> `
        : '';
      return `<li>${imgTag}<a href="${escapeHtml(itemHref)}" style="color:#fff;">${escapeHtml(item.title)} (${escapeHtml(item.releaseYear || 2026)})</a>${
        epHref
          ? ` — <a href="${escapeHtml(epHref)}" style="color:#ef4444;">الحلقة ${escapeHtml(latest.num)}</a>`
          : ''
      }</li>`;
    })
    .join('');

  const rootFallbackHtml = `<div id="root"><article style="max-width:960px;margin:0 auto;padding:24px;color:#eee;"><header style="padding-bottom:16px;border-bottom:1px solid #222;"><h1 style="color:#dc2626;font-size:26px;margin:0 0 10px 0;">${escapeHtml(
    meta.heading
  )}</h1><p style="color:#aaa;font-size:14px;">${escapeHtml(
    meta.description
  )}</p></header><nav style="margin:16px 0;"><a href="/">الرئيسية</a> | <a href="/?tab=arabic">أفلام ومسلسلات عربية</a> | <a href="/?tab=action">أكشن وإثارة</a> | <a href="/?tab=drama">دراما أجنبية</a> | <a href="/?tab=scifi">خيال علمي ورعب</a> | <a href="/?tab=movies">أفلام</a> | <a href="/?tab=series">مسلسلات</a> | <a href="https://egy-turk.mmmi10na1010.workers.dev/">ايجي تورك EGY TURK</a> | <a href="https://egyflix.mmmi10na1010.workers.dev/">ايجي فليكس EGYFLIX</a> | <a href="https://egy-anime.mmmi10na1010.workers.dev/">ايجي أنمي EgyAnime</a></nav><section><h2>${escapeHtml(meta.heading)}</h2><ul style="line-height:2;">${catalogLinksHtml}</ul></section></article></div>`;

  let out = html;
  out = out.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(meta.title)}</title>`);
  out = out.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="description" content="${escapeHtml(meta.description)}" />`);
  out = out.replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:title" content="${escapeHtml(meta.title)}" />`);
  out = out.replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:description" content="${escapeHtml(meta.description)}" />`);
  out = out.replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`);
  out = out.replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`);
  out = out.replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`);
  out = out.replace(/<link\s+rel="(?:prev|next)"[^>]*>\s*/gi, '');
  out = updateRobotsAndCanonicalTags(out, canonicalUrl, robotsContent);

  const safeJsonLd = JSON.stringify(schemaData).replace(/<\/script/gi, '<\\/script');
  out = out.replace(
    /<script\s+id="kube-schema-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    () => `<script id="kube-schema-jsonld" type="application/ld+json">${safeJsonLd}</script>`
  );
  out = out.replace(
    /<!-- KUBE_SEO_ROOT_START -->[\s\S]*?<!-- KUBE_SEO_ROOT_END -->/i,
    () => `<!-- KUBE_SEO_ROOT_START -->${rootFallbackHtml}<!-- KUBE_SEO_ROOT_END -->`
  );
  return { html: out, robotsContent };
}

async function fetchRootShellHtml(env, origin) {
  let indexRes = await env.ASSETS.fetch(
    new Request(`${origin}/`, { method: 'GET', headers: { accept: 'text/html' } })
  );
  if (indexRes.status >= 300 && indexRes.status < 400) {
    const loc = indexRes.headers.get('location');
    if (loc) {
      indexRes = await env.ASSETS.fetch(
        new Request(new URL(loc, origin).toString(), {
          method: 'GET',
          headers: { accept: 'text/html' }
        })
      );
    }
  }
  let baseHtml = indexRes.ok ? await indexRes.text() : '';
  if (!baseHtml || !baseHtml.includes('</head>')) {
    const fallbackRes = await env.ASSETS.fetch(
      new Request(`${origin}/index.html`, {
        method: 'GET',
        headers: { accept: 'text/html' }
      })
    );
    if (fallbackRes.ok) {
      baseHtml = await fallbackRes.text();
    }
  }
  return baseHtml;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = url.origin;

    // 0. Monetag Service Worker route
    if (url.pathname === '/sw.js') {
      const swBody = [
        'self.options = {',
        '    "domain": "3nbf4.com",',
        '    "zoneId": 12366641',
        '}',
        'self.lary = ""',
        "importScripts('https://3nbf4.com/act/files/service-worker.min.js?r=sw')",
        ''
      ].join('\n');
      return new Response(swBody, {
        status: 200,
        headers: {
          'content-type': 'application/javascript; charset=utf-8',
          'service-worker-allowed': '/',
          'cache-control': 'no-cache, no-store, must-revalidate'
        }
      });
    }

    // 1. IndexNow Verification Key file
    if (url.pathname === `/${INDEXNOW_KEY}.txt`) {
      return new Response(INDEXNOW_KEY, {
        status: 200,
        headers: {
          'content-type': 'text/plain; charset=utf-8',
          'cache-control': 'public, max-age=86400'
        }
      });
    }

    // 2. Dynamic robots.txt
    if (url.pathname === '/robots.txt') {
      const body = [
        'User-agent: *',
        'Allow: /',
        'Allow: /assets/',
        'Allow: /src/assets/',
        '',
        'User-agent: Googlebot',
        'Allow: /',
        'Allow: /assets/',
        'Allow: /src/assets/',
        '',
        'User-agent: Bingbot',
        'Allow: /',
        'Allow: /assets/',
        'Allow: /src/assets/',
        '',
        `Sitemap: ${origin}/sitemap.xml`,
        ''
      ].join('\n');
      return new Response(body, {
        status: 200,
        headers: {
          'content-type': 'text/plain; charset=utf-8',
          'cache-control': 'public, max-age=3600'
        }
      });
    }

    // 3. Dynamic XML Sitemap & Sitemap Index
    if (url.pathname === '/sitemap.xml') {
      try {
        const items = await fetchAllMediaItems();
        if (items.length > 0) {
          return new Response(buildSitemapXml(origin, items), {
            status: 200,
            headers: {
              'content-type': 'application/xml; charset=utf-8',
              'cache-control': 'public, max-age=300'
            }
          });
        }
      } catch {
        // Fallback to static sitemap asset
      }
      return env.ASSETS.fetch(request);
    }

    const sitemapPageMatch = url.pathname.match(/^\/sitemap-(\d+)\.xml$/);
    if (sitemapPageMatch) {
      const pageNum = Number(sitemapPageMatch[1]);
      if (pageNum >= 1) {
        const items = await fetchAllMediaItems().catch(() => []);
        const xml = buildSitemapXml(origin, items, pageNum);
        if (xml) {
          return new Response(xml, {
            status: 200,
            headers: {
              'content-type': 'application/xml; charset=utf-8',
              'cache-control': 'public, max-age=300'
            }
          });
        }
      }
      return new Response('Sitemap Not Found', { status: 404 });
    }

    // 4. Dynamic RSS 2.0 Feed
    if (url.pathname === '/rss.xml' || url.pathname === '/feed.xml') {
      try {
        const items = await fetchAllMediaItems();
        return new Response(buildRssXml(origin, items), {
          status: 200,
          headers: {
            'content-type': 'application/rss+xml; charset=utf-8',
            'cache-control': 'public, max-age=300'
          }
        });
      } catch {
        // Ignore error
      }
    }

    // 5. Legacy ?watch= redirect (301 to canonical /watch/...)
    const qWatch = url.searchParams.get('watch');
    if (qWatch && (url.pathname === '/' || url.pathname === '/index.html')) {
      const item = await fetchMediaItemById(qWatch);
      if (item && item.title) {
        const qEp = url.searchParams.get('ep') || url.searchParams.get('episode');
        let targetUrl = `${origin}/watch/${encodeURIComponent(item.id)}`;
        if (qEp && item.type === 'series') {
          const flat = flattenEpisodes(item);
          const matched = flat.find(e => e.epNum === Number(qEp) || String(e.ep?.id) === String(qEp));
          if (matched) {
            targetUrl = `${origin}/watch/${encodeURIComponent(item.id)}/ep/${encodeURIComponent(String(matched.epNum))}`;
          } else {
            const baseHtml = await fetchRootShellHtml(env, origin);
            return new Response(injectNotFoundSeoIntoHtml(baseHtml, origin), {
              status: 404,
              headers: {
                'content-type': 'text/html; charset=utf-8',
                'x-robots-tag': 'noindex, nofollow',
                'cache-control': 'no-store'
              }
            });
          }
        }
        return Response.redirect(targetUrl, 301);
      }
      const baseHtml = await fetchRootShellHtml(env, origin);
      return new Response(injectNotFoundSeoIntoHtml(baseHtml, origin), {
        status: 404,
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'x-robots-tag': 'noindex, nofollow',
          'cache-control': 'no-store'
        }
      });
    }

    // 6. Redirect /index.html -> / cleanly
    if (url.pathname === '/index.html') {
      const target = new URL('/', origin);
      if (url.search) target.search = url.search;
      return Response.redirect(target.toString(), 301);
    }

    // 6b. Edge poster proxy for anti-hotlink thumbnails
    const posterProxyMatch = url.pathname.match(/^\/poster-cdn\/([a-zA-Z0-9._-]+)$/);
    if (posterProxyMatch) {
      const thumbFile = posterProxyMatch[1];
      const upstreamUrl = `https://e.cimalight.co/uploads/thumbs/${thumbFile}`;
      try {
        const imgRes = await fetch(upstreamUrl, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0 Safari/537.36",
            "Referer": "https://e.cimalight.co/"
          }
        });
        if (!imgRes.ok) {
          return new Response("Poster Not Found", { status: 404 });
        }
        const headers = new Headers();
        headers.set("content-type", imgRes.headers.get("content-type") || "image/jpeg");
        headers.set("cache-control", "public, max-age=604800");
        headers.set("access-control-allow-origin", "*");
        return new Response(imgRes.body, { status: 200, headers });
      } catch {
        return new Response("Upstream Error", { status: 502 });
      }
    }

    // 7. Static files with extensions (excluding /watch/*) pass directly to ASSETS without SPA 200 fallback
    const isWatchPath = /^\/watch(\/|$)/.test(url.pathname);
    const hasFileExt = /\.[a-zA-Z0-9]{1,8}$/.test(url.pathname);
    if (hasFileExt && !isWatchPath) {
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes.status === 404) {
        return new Response('Not Found', {
          status: 404,
          headers: { 'content-type': 'text/plain; charset=utf-8' }
        });
      }
      return assetRes;
    }

    // 8. Watch routes (/watch/:id, /watch/:id/play, /watch/:id/ep/:ep)
    const target = parseWatchTarget(url);
    if (target) {
      if (target.invalidWatchSubpath || !target.watchId) {
        const baseHtml = await fetchRootShellHtml(env, origin);
        return new Response(injectNotFoundSeoIntoHtml(baseHtml, origin), {
          status: 404,
          headers: {
            'content-type': 'text/html; charset=utf-8',
            'x-robots-tag': 'noindex, nofollow',
            'cache-control': 'no-store'
          }
        });
      }

      const [baseHtml, item, allItems] = await Promise.all([
        fetchRootShellHtml(env, origin),
        fetchMediaItemById(target.watchId),
        fetchAllMediaItems().catch(() => [])
      ]);

      if (!item || !item.title) {
        return new Response(injectNotFoundSeoIntoHtml(baseHtml, origin), {
          status: 404,
          headers: {
            'content-type': 'text/html; charset=utf-8',
            'x-robots-tag': 'noindex, nofollow',
            'cache-control': 'no-store'
          }
        });
      }

      const result = injectSeoIntoHtml(baseHtml, origin, item, target.epParam, allItems, target.isPlay);
      if (!result) {
        return new Response(injectNotFoundSeoIntoHtml(baseHtml, origin), {
          status: 404,
          headers: {
            'content-type': 'text/html; charset=utf-8',
            'x-robots-tag': 'noindex, nofollow',
            'cache-control': 'no-store'
          }
        });
      }

      return new Response(result.html, {
        status: 200,
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'x-robots-tag': result.robotsContent,
          'cache-control': 'public, max-age=120'
        }
      });
    }

    // 9. Homepage & Category Tabs (/)
    const cleanPath = url.pathname.replace(/\/+$/, '') || '/';
    if (cleanPath === '/') {
      const searchQ = url.searchParams.get('search') || '';
      const tabParam = url.searchParams.get('tab');
      const isKnownTab = !tabParam || tabParam === 'home' || tabParam === 'mylist' || Boolean(TAB_SEO_META[tabParam]);

      const [baseHtml, items] = await Promise.all([
        fetchRootShellHtml(env, origin),
        fetchAllMediaItems().catch(() => [])
      ]);

      if (!isKnownTab && !searchQ.trim()) {
        return new Response(injectNotFoundSeoIntoHtml(baseHtml, origin), {
          status: 404,
          headers: {
            'content-type': 'text/html; charset=utf-8',
            'x-robots-tag': 'noindex, nofollow',
            'cache-control': 'no-store'
          }
        });
      }

      const { html, robotsContent } = injectCatalogSeoIntoHtml(
        baseHtml,
        origin,
        tabParam || 'home',
        items,
        searchQ
      );
      return new Response(html, {
        status: 200,
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'x-robots-tag': robotsContent,
          'cache-control': 'public, max-age=180'
        }
      });
    }

    // 10. Real 404 for unknown routes
    const baseHtml = await fetchRootShellHtml(env, origin);
    return new Response(injectNotFoundSeoIntoHtml(baseHtml, origin), {
      status: 404,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'x-robots-tag': 'noindex, nofollow',
        'cache-control': 'no-store'
      }
    });
  }
};
