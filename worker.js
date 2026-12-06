const FIREBASE_PROJECT_ID = 'gen-lang-client-0321363508';
const FIREBASE_API_KEY = 'AIzaSyCqudTTPdwV3Ws301pweBZ5K00n8Ax6g3c';
const FIRESTORE_DB_ID = 'ai-studio-miflix-d0679bc1-734b-44f8-bee6-35655b5c4f62';
const FIRESTORE_COLLECTION = 'kube_media_items';
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/${FIRESTORE_DB_ID}/documents`;
const INDEXNOW_KEY = 'kubemovie9f4c2a8e1b7d3056a4e8c2f1';

const SISTER_SAME_AS = [
  'https://egy-turk.mmmi10na1010.workers.dev/',
  'https://egyflix.mmmi10na1010.workers.dev/',
  'https://egy-anime.mmmi10na1010.workers.dev/'
];

const CATEGORY_MAP = {
  arabic_cinema: { tab: 'arabic', label: 'أفلام ومسلسلات عربية ومصرية' },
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
      'شاهد وحمل أحدث الأفلام والمسلسلات العربية والمصرية كاملة بجودة عالية 1080p FHD على موقع كيوبي موفي KuBe Movie.',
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
  return {
    id: data.id || idFromName,
    ...data
  };
}

function normalizeImageUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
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

function sortByCreatedAtDesc(items) {
  return [...items].sort((a, b) => {
    const tA = (a.updatedAt || a.createdAt) ? new Date(a.updatedAt || a.createdAt).getTime() : 0;
    const tB = (b.updatedAt || b.createdAt) ? new Date(b.updatedAt || b.createdAt).getTime() : 0;
    return tB - tA;
  });
}

function parseWatchTarget(url) {
  const cleanPath = url.pathname.replace(/\/+$/, '') || '/';

  const epMatch = cleanPath.match(/^\/watch\/([^/]+)\/ep\/([^/]+)$/i);
  if (epMatch) {
    return {
      watchId: decodeURIComponent(epMatch[1]),
      epParam: decodeURIComponent(epMatch[2])
    };
  }

  const playMatch = cleanPath.match(/^\/watch\/([^/]+)\/play$/i);
  if (playMatch) {
    return {
      watchId: decodeURIComponent(playMatch[1]),
      epParam: null
    };
  }

  const watchMatch = cleanPath.match(/^\/watch\/([^/]+)$/i);
  if (watchMatch) {
    return {
      watchId: decodeURIComponent(watchMatch[1]),
      epParam: null
    };
  }

  const qWatch = url.searchParams.get('watch');
  if (qWatch) {
    return {
      watchId: qWatch,
      epParam: url.searchParams.get('ep') || url.searchParams.get('episode') || null
    };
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
        limit: 1000
      }
    })
  });
  if (!res.ok) return items;
  const rows = await res.json();
  if (Array.isArray(rows)) {
    for (const row of rows) {
      if (!row?.document) continue;
      const parsed = parseFirestoreDoc(row.document);
      if (parsed && parsed.id && parsed.title) {
        items.push(parsed);
      }
    }
  }
  return sortByCreatedAtDesc(items);
}

function buildSitemapXml(origin, items) {
  const today = new Date().toISOString().slice(0, 10);
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    `  <url><loc>${escapeXml(origin)}/</loc><lastmod>${today}</lastmod><changefreq>hourly</changefreq><priority>1.0</priority></url>`,
    `  <url><loc>${escapeXml(origin)}/?tab=arabic</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>0.9</priority></url>`,
    `  <url><loc>${escapeXml(origin)}/?tab=action</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>0.9</priority></url>`,
    `  <url><loc>${escapeXml(origin)}/?tab=drama</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>0.9</priority></url>`,
    `  <url><loc>${escapeXml(origin)}/?tab=scifi</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>0.9</priority></url>`,
    `  <url><loc>${escapeXml(origin)}/?tab=movies</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>0.9</priority></url>`,
    `  <url><loc>${escapeXml(origin)}/?tab=series</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>0.9</priority></url>`
  ];

  for (const item of items) {
    const rawDate = item.updatedAt || item.createdAt;
    const lastmod =
      typeof rawDate === 'string' && /^\d{4}-\d{2}-\d{2}/.test(rawDate)
        ? rawDate.slice(0, 10)
        : today;
    const posterImg = normalizeImageUrl(item.posterUrl || item.backdropUrl);
    const imgBlock = posterImg
      ? `<image:image><image:loc>${escapeXml(posterImg)}</image:loc><image:title>${escapeXml(item.title)}</image:title></image:image>`
      : '';

    const mediaLoc = `${origin}/watch/${encodeURIComponent(item.id)}`;
    lines.push(
      `  <url><loc>${escapeXml(mediaLoc)}</loc><lastmod>${lastmod}</lastmod><changefreq>daily</changefreq><priority>0.90</priority>${imgBlock}</url>`
    );

    if (item.type === 'series' && Array.isArray(item.seasons)) {
      for (const season of item.seasons) {
        if (!Array.isArray(season?.episodes)) continue;
        for (const ep of season.episodes) {
          const epNum = ep?.episodeNumber ?? ep?.id;
          if (epNum === undefined || epNum === null || epNum === '') continue;
          const epLoc = `${origin}/watch/${encodeURIComponent(item.id)}/ep/${encodeURIComponent(String(epNum))}`;
          const epTitle = `مسلسل ${item.title} الحلقة ${epNum} مترجمة`;
          const epImgBlock = posterImg
            ? `<image:image><image:loc>${escapeXml(posterImg)}</image:loc><image:title>${escapeXml(epTitle)}</image:title></image:image>`
            : '';
          lines.push(
            `  <url><loc>${escapeXml(epLoc)}</loc><lastmod>${lastmod}</lastmod><changefreq>daily</changefreq><priority>0.85</priority>${epImgBlock}</url>`
          );
        }
      }
    }
  }

  lines.push('</urlset>');
  return lines.join('\n');
}

function buildRssXml(origin, items) {
  const nowRfc = new Date().toUTCString();
  const feedItems = items.slice(0, 40).map(item => {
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
    const posterImg = normalizeImageUrl(item.posterUrl || item.backdropUrl);
    const desc =
      (isSeriesEp && latest.ep?.description) ||
      item.synopsis ||
      `مشاهدة وتحميل ${item.title} بجودة عالية FHD على موقع كيوبي موفي KuBe Movie.`;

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
    '    <title>كيوبي موفي KuBe Movie - أحدث الأفلام والمسلسلات العربية والأجنبية</title>',
    `    <link>${escapeXml(origin)}/</link>`,
    `    <atom:link href="${escapeXml(origin)}/rss.xml" rel="self" type="application/rss+xml" />`,
    '    <description>تحديثات الأفلام والمسلسلات العربية والأجنبية المترجمة على منصة كيوبي موفي KuBe Movie</description>',
    '    <language>ar</language>',
    `    <lastBuildDate>${escapeXml(nowRfc)}</lastBuildDate>`,
    ...feedItems,
    '  </channel>',
    '</rss>'
  ].join('\n');
}

function injectCatalogSeoIntoHtml(html, origin, tab, items) {
  const safeTab = TAB_SEO_META[tab] ? tab : 'home';
  const meta = TAB_SEO_META[safeTab];
  const canonicalUrl = safeTab === 'home' ? `${origin}/` : `${origin}/?tab=${encodeURIComponent(safeTab)}`;

  let filtered = items;
  if (safeTab === 'arabic') filtered = items.filter(i => i.categoryId === 'arabic_cinema');
  else if (safeTab === 'action') filtered = items.filter(i => i.categoryId === 'foreign_action');
  else if (safeTab === 'drama') filtered = items.filter(i => i.categoryId === 'foreign_drama');
  else if (safeTab === 'scifi') filtered = items.filter(i => i.categoryId === 'foreign_scifi');
  else if (safeTab === 'movies') {
    filtered = items.filter(i => i.type === 'movie');
  } else if (safeTab === 'series') {
    filtered = items.filter(i => i.type === 'series');
  }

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

  const schemaData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        url: `${origin}/`,
        name: 'كيوبي موفي KuBe Movie',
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
        name: 'كيوبي موفي KuBe Movie',
        url: `${origin}/`,
        sameAs: SISTER_SAME_AS
      },
      {
        '@type': 'ItemList',
        name: meta.heading,
        url: canonicalUrl,
        numberOfItems: itemListElements.length,
        itemListElement: itemListElements
      }
    ]
  };

  const catalogLinksHtml = listSlice
    .map(item => {
      const latest = getLatestEpisode(item);
      const itemHref = `/watch/${encodeURIComponent(item.id)}`;
      const epHref = latest
        ? `/watch/${encodeURIComponent(item.id)}/ep/${encodeURIComponent(String(latest.num))}`
        : null;
      return `<li><a href="${escapeHtml(itemHref)}" style="color:#fff;">${escapeHtml(item.title)} (${escapeHtml(item.releaseYear || 2026)})</a>${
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
  )}</p></header><nav style="margin:16px 0;"><a href="/">الرئيسية</a> | <a href="/?tab=arabic">أفلام ومسلسلات عربية</a> | <a href="/?tab=action">أكشن وإثارة</a> | <a href="/?tab=drama">دراما أجنبية</a> | <a href="/?tab=scifi">خيال علمي ورعب</a> | <a href="/?tab=movies">أفلام</a> | <a href="/?tab=series">مسلسلات</a> | <a href="https://egy-turk.mmmi10na1010.workers.dev/">ايجي تورك EGY TURK</a> | <a href="https://egyflix.mmmi10na1010.workers.dev/">ايجي فليكس EGYFLIX</a> | <a href="https://egy-anime.mmmi10na1010.workers.dev/">ايجي أنمي EgyAnime</a></nav><section><h2>أحدث الأفلام والمسلسلات</h2><ul style="line-height:2;">${catalogLinksHtml}</ul></section></article></div>`;

  let out = html;
  out = out.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(meta.title)}</title>`);
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="description" content="${escapeHtml(meta.description)}" />`
  );
  out = out.replace(
    /<link\s+rel="canonical"[^>]*>/i,
    () => `<link rel="canonical" id="kube-canonical-link" href="${escapeHtml(canonicalUrl)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:title" content="${escapeHtml(meta.title)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:description" content="${escapeHtml(meta.description)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`
  );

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

function injectSeoIntoHtml(html, origin, item, epParam) {
  const isMovie = item.type !== 'series';
  let matchedEpisode = null;
  let currentEpNumber = null;
  let prevEpNumber = null;
  let nextEpNumber = null;

  if (!isMovie && epParam && Array.isArray(item.seasons)) {
    const targetNum = Number(epParam);
    for (const season of item.seasons) {
      if (!Array.isArray(season?.episodes)) continue;
      const eps = [...season.episodes].sort((a, b) => (a?.episodeNumber || 0) - (b?.episodeNumber || 0));
      const idx = eps.findIndex(
        e => e?.episodeNumber === targetNum || String(e?.id) === String(epParam)
      );
      if (idx >= 0) {
        matchedEpisode = eps[idx];
        currentEpNumber = matchedEpisode.episodeNumber ?? epParam;
        if (idx > 0 && eps[idx - 1]?.episodeNumber !== undefined) {
          prevEpNumber = eps[idx - 1].episodeNumber;
        }
        if (idx < eps.length - 1 && eps[idx + 1]?.episodeNumber !== undefined) {
          nextEpNumber = eps[idx + 1].episodeNumber;
        }
        break;
      }
    }
  }

  const canonicalPath =
    !isMovie && currentEpNumber !== null
      ? `/watch/${encodeURIComponent(item.id)}/ep/${encodeURIComponent(String(currentEpNumber))}`
      : `/watch/${encodeURIComponent(item.id)}`;
  const canonicalUrl = `${origin}${canonicalPath}`;

  const prevEpUrl =
    !isMovie && prevEpNumber !== null
      ? `${origin}/watch/${encodeURIComponent(item.id)}/ep/${encodeURIComponent(String(prevEpNumber))}`
      : null;
  const nextEpUrl =
    !isMovie && nextEpNumber !== null
      ? `${origin}/watch/${encodeURIComponent(item.id)}/ep/${encodeURIComponent(String(nextEpNumber))}`
      : null;

  const pageTitle = isMovie
    ? `مشاهدة فيلم ${item.title} كامل HD اون لاين | كيوبي موفي KuBe Movie`
    : currentEpNumber !== null
      ? `مشاهدة مسلسل ${item.title} الحلقة ${currentEpNumber} HD اون لاين | كيوبي موفي KuBe Movie`
      : `مشاهدة مسلسل ${item.title} كامل بجودة عالية FHD | كيوبي موفي KuBe Movie`;

  const genresStr = Array.isArray(item.genres) ? item.genres.join('، ') : '';
  const releaseYear = item.releaseYear || 2026;
  const metaDesc = isMovie
    ? `مشاهدة وتحميل فيلم ${item.title} (${releaseYear}) ${genresStr} بجودة 1080p FHD مع سيرفرات سريعة VIP على كيوبي موفي KuBe Movie.`
    : currentEpNumber !== null
      ? `مشاهدة وتحميل مسلسل ${item.title} الحلقة ${currentEpNumber} (${releaseYear}) كاملة بجودة عالية 1080p FHD على كيوبي موفي KuBe Movie.`
      : `مشاهدة وتحميل مسلسل ${item.title} (${releaseYear}) كامل جميع الحلقات بجودة 1080p FHD على كيوبي موفي KuBe Movie.`;

  const posterImg =
    normalizeImageUrl(item.posterUrl || item.backdropUrl) || `${origin}/favicon.ico`;
  const backdropImg = normalizeImageUrl(item.backdropUrl || item.posterUrl) || posterImg;
  const uploadIso =
    typeof item.createdAt === 'string' && item.createdAt
      ? item.createdAt
      : `${releaseYear}-01-01T00:00:00Z`;

  const keywordsList = [
    ...(Array.isArray(item.keywords) ? item.keywords : []),
    currentEpNumber !== null ? `مسلسل ${item.title} الحلقة ${currentEpNumber}` : `${item.title}`,
    'كيوبي موفي',
    'KuBe Movie'
  ];
  const metaKeywords = Array.from(new Set(keywordsList)).join('، ');

  const catInfo = CATEGORY_MAP[item.categoryId] || { tab: 'home', label: 'أفلام ومسلسلات' };

  const graphNodes = [
    {
      '@type': isMovie ? 'Movie' : currentEpNumber !== null ? 'TVEpisode' : 'TVSeries',
      name: isMovie
        ? item.title
        : currentEpNumber !== null
          ? `${item.title} الحلقة ${currentEpNumber}`
          : item.title,
      alternateName: item.originalTitle || undefined,
      headline: pageTitle,
      episodeNumber: currentEpNumber !== null ? Number(currentEpNumber) || currentEpNumber : undefined,
      partOfSeries: !isMovie
        ? {
            '@type': 'TVSeries',
            name: item.title,
            url: `${origin}/watch/${encodeURIComponent(item.id)}`
          }
        : undefined,
      image: posterImg,
      description: matchedEpisode?.description || item.synopsis || metaDesc,
      datePublished: `${releaseYear}-01-01`,
      genre: Array.isArray(item.genres) ? item.genres : undefined,
      inLanguage: 'ar',
      url: canonicalUrl,
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: item.rating || 8.6,
        bestRating: 10,
        ratingCount: item.views && item.views > 20 ? item.views : 1850
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: canonicalUrl
      }
    },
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
  ];

  if (isMovie || currentEpNumber !== null) {
    graphNodes.push({
      '@type': 'VideoObject',
      name: pageTitle,
      description: matchedEpisode?.description || metaDesc,
      thumbnailUrl: Array.from(new Set([posterImg, backdropImg].filter(Boolean))),
      uploadDate: uploadIso,
      inLanguage: 'ar',
      embedUrl: canonicalUrl,
      url: canonicalUrl,
      potentialAction: {
        '@type': 'WatchAction',
        target: canonicalUrl
      }
    });
  }

  const schemaData = {
    '@context': 'https://schema.org',
    '@graph': graphNodes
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
  if (!isMovie && Array.isArray(item.seasons)) {
    const links = [];
    for (const season of item.seasons) {
      if (!Array.isArray(season?.episodes)) continue;
      for (const ep of season.episodes) {
        const epNum = ep?.episodeNumber ?? ep?.id;
        if (epNum === undefined || epNum === null) continue;
        const epHref = `/watch/${encodeURIComponent(item.id)}/ep/${encodeURIComponent(String(epNum))}`;
        links.push(
          `<li><a href="${escapeHtml(epHref)}">مشاهدة مسلسل ${escapeHtml(item.title)} الحلقة ${escapeHtml(epNum)} HD</a></li>`
        );
      }
    }
    if (links.length > 0) {
      episodeLinksHtml = `<section><h2>جميع حلقات مسلسل ${escapeHtml(item.title)}</h2><ul>${links.join('')}</ul></section>`;
    }
  }

  const rootFallbackHtml = `<div id="root"><article style="max-width:960px;margin:0 auto;padding:24px;color:#eee;"><nav><a href="/">الرئيسية</a> &gt; <a href="/?tab=${escapeHtml(catInfo.tab)}">${escapeHtml(catInfo.label)}</a> &gt; <a href="/watch/${encodeURIComponent(item.id)}">${escapeHtml(item.title)}</a></nav><h1>${escapeHtml(
    isMovie
      ? `مشاهدة فيلم ${item.title} (${releaseYear}) HD`
      : currentEpNumber !== null
        ? `مشاهدة مسلسل ${item.title} الحلقة ${currentEpNumber} HD`
        : `مشاهدة مسلسل ${item.title} (${releaseYear}) كامل`
  )}</h1>${episodeNavHtml}<p>${escapeHtml(matchedEpisode?.description || item.synopsis || metaDesc)}</p>${episodeLinksHtml}</article></div>`;

  let out = html;

  out = out.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(pageTitle)}</title>`);
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="description" content="${escapeHtml(metaDesc)}" />`
  );
  out = out.replace(
    /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="keywords" content="${escapeHtml(metaKeywords)}" />`
  );
  out = out.replace(
    /<link\s+rel="canonical"[^>]*>/i,
    () => `<link rel="canonical" id="kube-canonical-link" href="${escapeHtml(canonicalUrl)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:title" content="${escapeHtml(pageTitle)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:description" content="${escapeHtml(metaDesc)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:type" content="${isMovie ? 'video.movie' : currentEpNumber !== null ? 'video.episode' : 'video.tv_show'}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="twitter:title" content="${escapeHtml(pageTitle)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="twitter:description" content="${escapeHtml(metaDesc)}" />`
  );

  out = out.replace(/<meta\s+property="og:image(?::alt)?"[^>]*>\s*/gi, '');
  out = out.replace(/<meta\s+name="twitter:image"[^>]*>\s*/gi, '');
  out = out.replace(/<link\s+rel="(?:prev|next)"[^>]*>\s*/gi, '');

  const headExtra = [
    `<meta property="og:image" content="${escapeHtml(posterImg)}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(pageTitle)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(posterImg)}" />`,
    prevEpUrl ? `<link rel="prev" href="${escapeHtml(prevEpUrl)}" />` : '',
    nextEpUrl ? `<link rel="next" href="${escapeHtml(nextEpUrl)}" />` : ''
  ]
    .filter(Boolean)
    .join('\n    ');
  out = out.replace(/<\/head>/i, () => `    ${headExtra}\n  </head>`);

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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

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
        '',
        'User-agent: Googlebot',
        'Allow: /',
        '',
        'User-agent: Bingbot',
        'Allow: /',
        '',
        `Sitemap: ${url.origin}/sitemap.xml`,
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

    // 3. Dynamic XML Sitemap directly from Firestore
    if (url.pathname === '/sitemap.xml') {
      try {
        const items = await fetchAllMediaItems();
        if (items.length > 0) {
          const xml = buildSitemapXml(url.origin, items);
          return new Response(xml, {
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

    // 4. Dynamic RSS 2.0 Feed
    if (url.pathname === '/rss.xml' || url.pathname === '/feed.xml') {
      try {
        const items = await fetchAllMediaItems();
        const rss = buildRssXml(url.origin, items);
        return new Response(rss, {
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

    // 5. Edge SSR Metadata & Crawlable HTML for /watch/* and legacy ?watch=*
    const target = parseWatchTarget(url);
    if (target && target.watchId) {
      const indexReq = new Request(new URL('/index.html', url.origin).toString(), {
        method: 'GET',
        headers: request.headers
      });
      const [assetRes, item] = await Promise.all([
        env.ASSETS.fetch(indexReq),
        fetchMediaItemById(target.watchId)
      ]);

      const html = await assetRes.text();
      if (!item || !item.title) {
        return new Response(html, {
          status: 200,
          headers: {
            'content-type': 'text/html; charset=utf-8',
            'cache-control': 'public, max-age=60'
          }
        });
      }

      const seoHtml = injectSeoIntoHtml(html, url.origin, item, target.epParam);
      return new Response(seoHtml, {
        status: 200,
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'public, max-age=120'
        }
      });
    }

    // 6. Edge SSR Crawlable Catalog & Metadata for Homepage / and Category Tabs
    if (url.pathname === '/' || url.pathname === '/index.html') {
      const indexReq = new Request(new URL('/index.html', url.origin).toString(), {
        method: 'GET',
        headers: request.headers
      });
      const [assetRes, items] = await Promise.all([
        env.ASSETS.fetch(indexReq),
        fetchAllMediaItems().catch(() => [])
      ]);
      const html = await assetRes.text();
      const tab = url.searchParams.get('tab') || 'home';
      const seoHtml = injectCatalogSeoIntoHtml(html, url.origin, tab, items);
      return new Response(seoHtml, {
        status: 200,
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'public, max-age=180'
        }
      });
    }

    // 7. Default static assets / SPA shell
    return env.ASSETS.fetch(request);
  }
};
