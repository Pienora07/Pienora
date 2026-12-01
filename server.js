import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { ONLINE_WEB_APPS } from "./online-sites.js";
import { LEGACY_PUBLISHED_APPS } from "./legacy-apps.js";
import {
  SEO_COLLECTIONS,
  SEO_COLLECTION_BY_SLUG,
  getCollectionApps,
  searchApps
} from "./seo-collections.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set("trust proxy", true);
app.set("etag", "strong");

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const BUILD_DATE = new Date().toISOString().slice(0, 10);
const DEFAULT_IMAGE = "https://i.postimg.cc/cLkzvmp2/file-000000000378820786c8c650aaec7bc8.png";

const INDEX_HTML = fs
  .readFileSync(path.join(__dirname, "index.html"), "utf8")
  .replace(/(["'])\.\//g, "$1/");

const CATEGORIES = [
  "Games",
  "Tools",
  "Productivity",
  "Education",
  "Entertainment",
  "Photography",
  "Social",
  "Music & Audio",
  "Personalization",
  "Finance",
  "Weather",
  "Other"
];

function slugifyCategory(cat) {
  return String(cat || "other")
    .toLowerCase()
    .replace(/&/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const CATEGORY_BY_SLUG = new Map(CATEGORIES.map(c => [slugifyCategory(c), c]));

const APPS_BY_ID = new Map();
const APPS_BY_SLUG = new Map();
const APPS_BY_CATEGORY = new Map(CATEGORIES.map(c => [c, []]));

for (const entry of [...LEGACY_PUBLISHED_APPS, ...ONLINE_WEB_APPS]) {
  APPS_BY_ID.set(entry.id, entry);
  APPS_BY_SLUG.set(entry.slug, entry);
  const bucket = APPS_BY_CATEGORY.get(entry.category) || APPS_BY_CATEGORY.get("Other");
  bucket.push(entry);
}

const DIR_PAGE_SIZE = 100;
const DIR_TOTAL_PAGES = Math.max(1, Math.ceil(ONLINE_WEB_APPS.length / DIR_PAGE_SIZE));
const LIST_PAGE_SIZE = 48;

const SCHEMA_CATEGORIES = {
  Games: "GameApplication",
  Tools: "UtilitiesApplication",
  Education: "EducationalApplication",
  Entertainment: "EntertainmentApplication",
  Photography: "PhotographyApplication",
  Productivity: "ProductivityApplication",
  Social: "SocialNetworkingApplication",
  "Music & Audio": "MusicApplication",
  Personalization: "LifestyleApplication",
  Finance: "FinanceApplication",
  Weather: "WeatherApplication",
  Other: "WebApplication"
};

const BLOCKED_FILES = new Set([
  "/server.js",
  "/package.json",
  "/package-lock.json",
  "/.env",
  "/.env.example",
  "/firestore.rules",
  "/draft_firestore.rules",
  "/security_spec.md",
  "/firestore.rules.test.ts",
  "/firebase-blueprint.json",
  "/eslint.config.js"
]);

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[ch]));
}

function getOrigin(req) {
  const configured = String(process.env.APP_URL || "").trim().replace(/\/+$/, "");
  const proto = String(req.headers["x-forwarded-proto"] || req.protocol || "https").split(",")[0].trim();
  const host = String(req.headers["x-forwarded-host"] || req.get("host") || "").split(",")[0].trim();
  if (host && !/^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/i.test(host)) {
    return `${proto}://${host}`;
  }
  if (configured) return configured;
  return `${proto}://${host || `localhost:${PORT}`}`;
}

function formatClicks(n) {
  const num = Number(n) || 0;
  if (num >= 1000) return `${(num / 1000).toFixed(num >= 10000 ? 0 : 1).replace(/\.0$/, "")}k`;
  return String(num);
}

function renderSsrCard(entry) {
  const metaParts = [entry.developerName];
  if (entry.seedRating) metaParts.push(`★ ${Number(entry.seedRating).toFixed(1)}`);
  if (Number(entry.downloads) > 0) metaParts.push(`${formatClicks(entry.downloads)} clicks`);
  return `<article class="app-card"><div class="app-card-top"><img class="app-icon" src="${escapeHtml(entry.iconUrl)}" alt="${escapeHtml(entry.name)} icon" loading="lazy"><div class="app-info"><h3>${escapeHtml(entry.name)}</h3><p>${escapeHtml(metaParts.join(" · "))}</p></div></div><p class="app-description">${escapeHtml(entry.description)}</p><div class="app-card-bottom"><span class="app-category">${escapeHtml(entry.category)}</span><div class="app-card-actions"><a class="view-app" href="/app/${escapeHtml(entry.slug)}" data-app="${escapeHtml(entry.id)}">View app</a></div></div></article>`;
}

function metaDescSlice(text, max = 158) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  let trimmed = (lastSpace > 90 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:!?-]+$/, "");
  trimmed = trimmed.replace(/\s+(?:or|and|with|to|for|in|on|of|the|a|an|by|via)$/i, "");
  return `${trimmed}.`;
}

function buildAppTitle(name, isGame) {
  const suffix = isGame ? " — Free Web Game | Pienora" : " — Free Online Tool | Pienora";
  if ((name + suffix).length <= 60) return `${name}${suffix}`;
  const shortSuffix = " — Online | Pienora";
  if ((name + shortSuffix).length <= 60) return `${name}${shortSuffix}`;
  return `${name} | Pienora`.slice(0, 60);
}

function getRelatedCollectionsForApp(matchedApp) {
  const hay = `${matchedApp.name} ${matchedApp.description} ${matchedApp.keywords} ${matchedApp.category}`.toLowerCase();
  const matches = [];
  for (const col of SEO_COLLECTIONS) {
    if (col.category && col.category === matchedApp.category) matches.push(col);
    else if (col.query && col.query.split(" ").every(w => hay.includes(w.replace(/s$/, "")))) matches.push(col);
  }
  return matches.slice(0, 4);
}

function applyHeadMeta(html, { title, description, keywords = "", robots = "", canonicalUrl, ogUrl, image = DEFAULT_IMAGE, imageAlt = "Pienora App Store", prevUrl = "", nextUrl = "", jsonLdList = [] }) {
  const cleanDesc = metaDescSlice(description, 158);
  let out = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/i, `<meta name="description" content="${escapeHtml(cleanDesc)}">`)
    .replace(/<meta property="og:url" content="[^"]*">/i, `<meta property="og:url" content="${escapeHtml(ogUrl || canonicalUrl)}">`)
    .replace(/<meta property="og:title" content="[^"]*">/i, `<meta property="og:title" content="${escapeHtml(title)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/i, `<meta property="og:description" content="${escapeHtml(cleanDesc)}">`)
    .replace(/<meta property="og:image" content="[^"]*">/i, `<meta property="og:image" content="${escapeHtml(image)}">`)
    .replace(/<meta property="og:image:alt" content="[^"]*">/i, `<meta property="og:image:alt" content="${escapeHtml(imageAlt)}">`)
    .replace(/<meta name="twitter:title" content="[^"]*">/i, `<meta name="twitter:title" content="${escapeHtml(title)}">`)
    .replace(/<meta name="twitter:description" content="[^"]*">/i, `<meta name="twitter:description" content="${escapeHtml(cleanDesc)}">`)
    .replace(/<meta name="twitter:image" content="[^"]*">/i, `<meta name="twitter:image" content="${escapeHtml(image)}">`)
    .replace(/<meta name="twitter:image:alt" content="[^"]*">/i, `<meta name="twitter:image:alt" content="${escapeHtml(imageAlt)}">`);

  if (robots) {
    out = out.replace(/<meta name="robots" content="[^"]*">/i, `<meta name="robots" content="${escapeHtml(robots)}">`);
  }

  const tags = [`  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">`];
  if (keywords) tags.push(`  <meta name="keywords" content="${escapeHtml(keywords)}">`);
  if (prevUrl) tags.push(`  <link rel="prev" href="${escapeHtml(prevUrl)}">`);
  if (nextUrl) tags.push(`  <link rel="next" href="${escapeHtml(nextUrl)}">`);
  for (const ld of jsonLdList) {
    const safe = JSON.stringify(ld).replace(/</g, "\\u003c");
    tags.push(`  <script type="application/ld+json">${safe}</script>`);
  }
  return out.replace("</head>", `${tags.join("\n")}\n</head>`);
}

function injectGrid(html, gridHtml) {
  return html.replace(
    /<div id="appsGrid" class="apps-grid">[\s\S]*?<p id="emptyMessage"/i,
    `<div id="appsGrid" class="apps-grid">${gridHtml}</div>\n\n    <p id="emptyMessage"`
  );
}

function buildFaqSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "How can I use web apps and tools on Pienora without downloading?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Open any app card on Pienora and click Open Online to launch the official web app immediately inside your browser without installing APK files."
        }
      },
      {
        "@type": "Question",
        name: "Are the browser games and earning platforms on Pienora free?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes, Pienora indexes 6,000+ free web apps, 1,700+ instant online browser games, and 1,600+ legitimate online earning, freelance, and creator platforms."
        }
      },
      {
        "@type": "Question",
        name: "How do I find AI voice tools, games, or online earning apps on Pienora?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Use the search bar or category filters on Pienora to search by keyword such as speechma, elevenlabs, games, or earning to browse matching web apps instantly."
        }
      }
    ]
  };
}

function renderAppPage(req, matchedApp, origin) {
  let html = INDEX_HTML.replace(/\{SITE_URL\}/g, escapeHtml(origin));
  const isGame = matchedApp.category === "Games";
  const pageTitle = buildAppTitle(matchedApp.name, isGame);
  const baseDesc = matchedApp.description || `Explore ${matchedApp.name} online on Pienora.`;
  const pageDesc = /pienora/i.test(baseDesc)
    ? baseDesc
    : isGame
      ? `${baseDesc} Play ${matchedApp.name} free online in your browser on Pienora (${matchedApp.developerName}) with zero downloads.`
      : `${baseDesc} Open ${matchedApp.name} free online via Pienora (${matchedApp.category} · ${matchedApp.developerName}).`;
  const canonicalUrl = `${origin}/app/${encodeURIComponent(matchedApp.slug)}`;
  const appIcon = matchedApp.iconUrl || DEFAULT_IMAGE;
  const catSlug = slugifyCategory(matchedApp.category);
  const relatedCols = getRelatedCollectionsForApp(matchedApp);

  const appSchema = {
    "@context": "https://schema.org",
    "@type": isGame ? ["VideoGame", "SoftwareApplication"] : "SoftwareApplication",
    name: matchedApp.name,
    description: pageDesc,
    applicationCategory: SCHEMA_CATEGORIES[matchedApp.category] || "WebApplication",
    operatingSystem: "Web, Android, iOS, Windows, macOS",
    ...(isGame ? { gamePlatform: "Web Browser" } : {}),
    ...(matchedApp.keywords ? { keywords: matchedApp.keywords } : {}),
    url: canonicalUrl,
    sameAs: matchedApp.onlineUrl,
    image: appIcon,
    author: { "@type": "Organization", name: matchedApp.developerName },
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Pienora", item: `${origin}/` },
      { "@type": "ListItem", position: 2, name: matchedApp.category, item: `${origin}/category/${catSlug}` },
      { "@type": "ListItem", position: 3, name: matchedApp.name, item: canonicalUrl }
    ]
  };

  const related = (APPS_BY_CATEGORY.get(matchedApp.category) || ONLINE_WEB_APPS)
    .filter(x => x.id !== matchedApp.id)
    .slice(0, 12);

  const colLinksHtml = relatedCols.length
    ? `<p class="seo-ssr-breadcrumb" style="margin-top:10px">Explore more: ${relatedCols.map(c => `<a href="/collections/${escapeHtml(c.slug)}">${escapeHtml(c.name)}</a>`).join(" · ")}</p>`
    : "";

  const ssrDetailHtml = `
    <div class="seo-ssr-banner">
      <nav class="seo-ssr-breadcrumb" aria-label="Breadcrumb">
        <a href="/">Home</a> › <a href="/category/${escapeHtml(catSlug)}">${escapeHtml(matchedApp.category)}</a> › <span>${escapeHtml(matchedApp.name)}</span>
      </nav>
      <h1>${escapeHtml(matchedApp.name)}</h1>
      <p>${escapeHtml(pageDesc)}</p>
      <p style="margin-top:10px"><a class="view-app" href="${escapeHtml(matchedApp.onlineUrl)}" target="_blank" rel="noopener noreferrer">Open ${escapeHtml(matchedApp.name)} Online ↗</a></p>
      ${colLinksHtml}
    </div>
    ${related.map(renderSsrCard).join("")}
  `;

  html = injectGrid(html, ssrDetailHtml);
  return applyHeadMeta(html, {
    title: pageTitle,
    description: pageDesc,
    keywords: matchedApp.keywords || "",
    canonicalUrl,
    ogUrl: canonicalUrl,
    image: DEFAULT_IMAGE,
    imageAlt: `${matchedApp.name} on Pienora`,
    jsonLdList: [appSchema, breadcrumbSchema]
  });
}

function renderCategoryPage(req, categoryName, catSlug, origin, pageNum = 1) {
  let html = INDEX_HTML.replace(/\{SITE_URL\}/g, escapeHtml(origin));
  const items = APPS_BY_CATEGORY.get(categoryName) || ONLINE_WEB_APPS;
  const totalPages = Math.max(1, Math.ceil(items.length / LIST_PAGE_SIZE));
  const safePage = Math.max(1, Math.min(totalPages, Number(pageNum) || 1));
  const start = (safePage - 1) * LIST_PAGE_SIZE;
  const slice = items.slice(start, start + LIST_PAGE_SIZE);

  const pageTitle = safePage > 1
    ? `${categoryName} Web Apps — Page ${safePage} | Pienora`
    : `${categoryName} Web Apps & Online Tools | Pienora`;
  const pageDesc = `Browse ${items.length.toLocaleString()}+ free online ${categoryName.toLowerCase()} apps on Pienora. Launch instant browser tools, games, and platforms with zero downloads.`;
  const canonicalUrl = safePage > 1
    ? `${origin}/category/${encodeURIComponent(catSlug)}/page-${safePage}`
    : `${origin}/category/${encodeURIComponent(catSlug)}`;
  const prevUrl = safePage > 2
    ? `${origin}/category/${encodeURIComponent(catSlug)}/page-${safePage - 1}`
    : safePage === 2
      ? `${origin}/category/${encodeURIComponent(catSlug)}`
      : "";
  const nextUrl = safePage < totalPages
    ? `${origin}/category/${encodeURIComponent(catSlug)}/page-${safePage + 1}`
    : "";

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${categoryName} Apps on Pienora`,
    description: pageDesc,
    url: canonicalUrl,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: slice.slice(0, 24).map((entry, idx) => ({
        "@type": "ListItem",
        position: start + idx + 1,
        url: `${origin}/app/${entry.slug}`,
        name: entry.name
      }))
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Pienora", item: `${origin}/` },
      { "@type": "ListItem", position: 2, name: categoryName, item: `${origin}/category/${encodeURIComponent(catSlug)}` }
    ]
  };

  const pager = totalPages > 1 ? `
    <div class="seo-directory-pagination">
      ${prevUrl ? `<a href="${escapeHtml(prevUrl.replace(origin, ""))}">← Previous</a>` : ""}
      <span>Page ${safePage} of ${totalPages} (${items.length.toLocaleString()} apps)</span>
      ${nextUrl ? `<a href="${escapeHtml(nextUrl.replace(origin, ""))}">Next →</a>` : ""}
    </div>
  ` : "";

  const banner = `<div class="seo-ssr-banner"><nav class="seo-ssr-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> › <span>${escapeHtml(categoryName)}</span></nav><h1>${escapeHtml(categoryName)} (${items.length.toLocaleString()} Online Apps)</h1><p>${escapeHtml(pageDesc)}</p></div>`;
  html = injectGrid(html, banner + slice.map(renderSsrCard).join("") + pager);

  return applyHeadMeta(html, {
    title: pageTitle,
    description: pageDesc,
    keywords: `${categoryName.toLowerCase()}, free ${categoryName.toLowerCase()} web apps, online ${categoryName.toLowerCase()} tools`,
    canonicalUrl,
    ogUrl: canonicalUrl,
    prevUrl,
    nextUrl,
    jsonLdList: [itemListSchema, breadcrumbSchema]
  });
}

function renderCollectionPage(req, collection, origin, pageNum = 1) {
  let html = INDEX_HTML.replace(/\{SITE_URL\}/g, escapeHtml(origin));
  const items = getCollectionApps(collection, ONLINE_WEB_APPS);
  const totalPages = Math.max(1, Math.ceil(items.length / LIST_PAGE_SIZE));
  const safePage = Math.max(1, Math.min(totalPages, Number(pageNum) || 1));
  const start = (safePage - 1) * LIST_PAGE_SIZE;
  const slice = items.slice(start, start + LIST_PAGE_SIZE);

  const pageTitle = safePage > 1
    ? `${collection.name} — Page ${safePage} | Pienora`
    : collection.title;
  const canonicalUrl = safePage > 1
    ? `${origin}/collections/${encodeURIComponent(collection.slug)}/page-${safePage}`
    : `${origin}/collections/${encodeURIComponent(collection.slug)}`;
  const prevUrl = safePage > 2
    ? `${origin}/collections/${encodeURIComponent(collection.slug)}/page-${safePage - 1}`
    : safePage === 2
      ? `${origin}/collections/${encodeURIComponent(collection.slug)}`
      : "";
  const nextUrl = safePage < totalPages
    ? `${origin}/collections/${encodeURIComponent(collection.slug)}/page-${safePage + 1}`
    : "";

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: collection.name,
    description: collection.description,
    url: canonicalUrl,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: slice.slice(0, 24).map((entry, idx) => ({
        "@type": "ListItem",
        position: start + idx + 1,
        url: `${origin}/app/${entry.slug}`,
        name: entry.name
      }))
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Pienora", item: `${origin}/` },
      { "@type": "ListItem", position: 2, name: collection.name, item: `${origin}/collections/${encodeURIComponent(collection.slug)}` }
    ]
  };

  const jsonLdList = [collectionSchema, breadcrumbSchema];
  if (Array.isArray(collection.faq) && collection.faq.length) {
    jsonLdList.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: collection.faq.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a }
      }))
    });
  }

  const relatedCols = SEO_COLLECTIONS.filter(c => c.slug !== collection.slug).slice(0, 6);
  const pager = totalPages > 1 ? `
    <div class="seo-directory-pagination">
      ${prevUrl ? `<a href="${escapeHtml(prevUrl.replace(origin, ""))}">← Previous</a>` : ""}
      <span>Page ${safePage} of ${totalPages} (${items.length.toLocaleString()} tools)</span>
      ${nextUrl ? `<a href="${escapeHtml(nextUrl.replace(origin, ""))}">Next →</a>` : ""}
    </div>
  ` : "";

  const banner = `
    <div class="seo-ssr-banner">
      <nav class="seo-ssr-breadcrumb" aria-label="Breadcrumb">
        <a href="/">Home</a> › <span>${escapeHtml(collection.name)}</span>
      </nav>
      <h1>${escapeHtml(collection.name)} (${items.length.toLocaleString()} Free Tools)</h1>
      <p>${escapeHtml(collection.description)}</p>
      <p class="seo-ssr-breadcrumb" style="margin-top:10px">Popular collections: ${relatedCols.map(c => `<a href="/collections/${escapeHtml(c.slug)}">${escapeHtml(c.name)}</a>`).join(" · ")}</p>
    </div>
  `;

  html = injectGrid(html, banner + slice.map(renderSsrCard).join("") + pager);
  return applyHeadMeta(html, {
    title: pageTitle,
    description: collection.description,
    keywords: collection.keywords,
    canonicalUrl,
    ogUrl: canonicalUrl,
    prevUrl,
    nextUrl,
    jsonLdList
  });
}

function renderDirectoryPage(req, pageNum, origin) {
  let html = INDEX_HTML.replace(/\{SITE_URL\}/g, escapeHtml(origin));
  const safePage = Math.max(1, Math.min(DIR_TOTAL_PAGES, Number(pageNum) || 1));
  const start = (safePage - 1) * DIR_PAGE_SIZE;
  const slice = ONLINE_WEB_APPS.slice(start, start + DIR_PAGE_SIZE);
  const canonicalUrl = `${origin}/directory/page-${safePage}`;
  const prevUrl = safePage > 1 ? `${origin}/directory/page-${safePage - 1}` : "";
  const nextUrl = safePage < DIR_TOTAL_PAGES ? `${origin}/directory/page-${safePage + 1}` : "";

  const pageTitle = `Apps & Games Directory Page ${safePage} of ${DIR_TOTAL_PAGES} | Pienora`;
  const pageDesc = `Browse online web apps, free browser games, AI tools, and earning platforms (${start + 1}–${start + slice.length} of ${ONLINE_WEB_APPS.length}) on Pienora.`;

  const pager = `
    <div class="seo-directory-pagination">
      ${prevUrl ? `<a href="/directory/page-${safePage - 1}">← Previous</a>` : ""}
      <span>Page ${safePage} of ${DIR_TOTAL_PAGES} (${ONLINE_WEB_APPS.length.toLocaleString()} apps)</span>
      ${nextUrl ? `<a href="/directory/page-${safePage + 1}">Next →</a>` : ""}
    </div>
  `;

  const listSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: pageTitle,
    url: canonicalUrl,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: slice.map((entry, idx) => ({
        "@type": "ListItem",
        position: start + idx + 1,
        url: `${origin}/app/${entry.slug}`,
        name: entry.name
      }))
    }
  };

  html = injectGrid(html, slice.map(renderSsrCard).join("") + pager);
  return applyHeadMeta(html, {
    title: pageTitle,
    description: pageDesc,
    canonicalUrl,
    ogUrl: canonicalUrl,
    prevUrl,
    nextUrl,
    jsonLdList: [listSchema]
  });
}

function renderHomePage(req, origin) {
  let html = INDEX_HTML.replace(/\{SITE_URL\}/g, escapeHtml(origin));
  const appQuery = String(req.query.app || "").trim();
  const matchedApp = appQuery
    ? (APPS_BY_ID.get(appQuery) || APPS_BY_SLUG.get(appQuery.toLowerCase()))
    : null;

  if (matchedApp) {
    return renderAppPage(req, matchedApp, origin);
  }

  const searchQuery = String(req.query.q || "").trim();
  if (searchQuery) {
    const matches = searchApps(ONLINE_WEB_APPS, searchQuery);
    const banner = `<div class="seo-ssr-banner"><nav class="seo-ssr-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> › <span>Search: ${escapeHtml(searchQuery)}</span></nav><h2>${escapeHtml(searchQuery)} (${matches.length.toLocaleString()} Free Web Apps)</h2><p>Browse ${matches.length.toLocaleString()} matching web apps and online tools for “${escapeHtml(searchQuery)}” on Pienora.</p></div>`;
    html = injectGrid(html, banner + matches.slice(0, 48).map(renderSsrCard).join(""));
    return applyHeadMeta(html, {
      title: `${searchQuery} — Free Online Tools | Pienora`.slice(0, 60),
      description: `Browse ${matches.length} free online web apps and tools for ${searchQuery} on Pienora with instant browser access and zero downloads.`,
      robots: "noindex, follow",
      canonicalUrl: `${origin}/`,
      ogUrl: `${origin}/?q=${encodeURIComponent(searchQuery)}`
    });
  }

  const canonicalUrl = `${origin}/`;
  const initialCards = ONLINE_WEB_APPS.slice(0, 48).map(renderSsrCard).join("");
  const homeCollectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Pienora — Free Web Apps, Games & AI Tools Store",
    description: `Explore ${ONLINE_WEB_APPS.length.toLocaleString()}+ free web apps, browser games, AI tools, and online earning platforms on Pienora.`,
    url: canonicalUrl,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: ONLINE_WEB_APPS.length,
      itemListElement: ONLINE_WEB_APPS.slice(0, 30).map((entry, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${origin}/app/${entry.slug}`,
        name: entry.name
      }))
    }
  };

  html = injectGrid(html, initialCards);
  return applyHeadMeta(html, {
    title: "Pienora — 6,000+ Free Web Apps, Games & AI Tools",
    description: "Explore 6,000+ free web apps, browser games, AI video/photo/voice generators, and online earning tools on Pienora with zero downloads.",
    keywords: "free web apps, online browser games, free ai video generator, free ai photo generator, free ai voice generator, earn money online, pienora",
    canonicalUrl,
    ogUrl: canonicalUrl,
    nextUrl: `${origin}/directory/page-1`,
    jsonLdList: [homeCollectionSchema, buildFaqSchema()]
  });
}

function sendSeoHtml(res, html) {
  res.set({
    "X-Robots-Tag": "index, follow, max-image-preview:large",
    "Cache-Control": "no-cache, must-revalidate"
  });
  res.type("html").send(html);
}

function buildUrlSetXml(urls) {
  const body = urls
    .map(
      ({ loc, changefreq = "weekly", priority = "0.8" }) =>
        `  <url><loc>${escapeHtml(loc)}</loc><lastmod>${BUILD_DATE}</lastmod><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

app.use((req, res, next) => {
  const reqPath = req.path.toLowerCase();
  if (BLOCKED_FILES.has(reqPath) || path.basename(reqPath).startsWith(".env")) {
    return res.status(404).send("Not found");
  }
  next();
});

app.get("/api/firebase-config", (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json({
    apiKey: process.env.FIREBASE_API_KEY || "",
    authDomain: process.env.FIREBASE_AUTH_DOMAIN || "",
    projectId: process.env.FIREBASE_PROJECT_ID || "",
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "",
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "",
    appId: process.env.FIREBASE_APP_ID || "",
    measurementId: process.env.FIREBASE_MEASUREMENT_ID || ""
  });
});

app.get("/robots.txt", (req, res) => {
  const origin = getOrigin(req);
  res.set("Cache-Control", "public, max-age=3600");
  res.type("text/plain").send(
    `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`
  );
});

app.get("/sitemap.xml", (req, res) => {
  const origin = getOrigin(req);
  const sitemaps = [
    `${origin}/sitemap-main.xml`,
    `${origin}/sitemap-collections.xml`,
    `${origin}/sitemap-apps.xml`,
    `${origin}/sitemap-games.xml`,
    `${origin}/sitemap-earning.xml`
  ]
    .map(loc => `  <sitemap><loc>${escapeHtml(loc)}</loc><lastmod>${BUILD_DATE}</lastmod></sitemap>`)
    .join("\n");

  res.set("Cache-Control", "public, max-age=1800");
  res.type("application/xml").send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemaps}\n</sitemapindex>\n`
  );
});

app.get("/sitemap-main.xml", (req, res) => {
  const origin = getOrigin(req);
  const urls = [
    { loc: `${origin}/`, changefreq: "daily", priority: "1.0" },
    ...CATEGORIES.map(c => ({
      loc: `${origin}/category/${slugifyCategory(c)}`,
      changefreq: "daily",
      priority: "0.9"
    })),
    ...Array.from({ length: DIR_TOTAL_PAGES }, (_, idx) => ({
      loc: `${origin}/directory/page-${idx + 1}`,
      changefreq: "weekly",
      priority: "0.7"
    }))
  ];
  res.set("Cache-Control", "public, max-age=1800");
  res.type("application/xml").send(buildUrlSetXml(urls));
});

app.get("/sitemap-collections.xml", (req, res) => {
  const origin = getOrigin(req);
  const urls = [];
  for (const col of SEO_COLLECTIONS) {
    urls.push({ loc: `${origin}/collections/${col.slug}`, changefreq: "daily", priority: "0.95" });
    const count = getCollectionApps(col, ONLINE_WEB_APPS).length;
    const pages = Math.max(1, Math.ceil(count / LIST_PAGE_SIZE));
    for (let p = 2; p <= pages; p++) {
      urls.push({ loc: `${origin}/collections/${col.slug}/page-${p}`, changefreq: "weekly", priority: "0.75" });
    }
  }
  for (const cat of CATEGORIES) {
    const slug = slugifyCategory(cat);
    const items = APPS_BY_CATEGORY.get(cat) || [];
    const pages = Math.max(1, Math.ceil(items.length / LIST_PAGE_SIZE));
    for (let p = 2; p <= pages; p++) {
      urls.push({ loc: `${origin}/category/${slug}/page-${p}`, changefreq: "weekly", priority: "0.7" });
    }
  }
  res.set("Cache-Control", "public, max-age=1800");
  res.type("application/xml").send(buildUrlSetXml(urls));
});

app.get("/sitemap-apps.xml", (req, res) => {
  const origin = getOrigin(req);
  const entries = ONLINE_WEB_APPS.filter(e => e.category !== "Games" && !e.isEarning);
  res.set("Cache-Control", "public, max-age=1800");
  res.type("application/xml").send(
    buildUrlSetXml(entries.map(e => ({ loc: `${origin}/app/${e.slug}`, priority: "0.8" })))
  );
});

app.get("/sitemap-games.xml", (req, res) => {
  const origin = getOrigin(req);
  const entries = ONLINE_WEB_APPS.filter(e => e.category === "Games" && !e.isEarning);
  res.set("Cache-Control", "public, max-age=1800");
  res.type("application/xml").send(
    buildUrlSetXml(entries.map(e => ({ loc: `${origin}/app/${e.slug}`, priority: "0.8" })))
  );
});

app.get("/sitemap-earning.xml", (req, res) => {
  const origin = getOrigin(req);
  const entries = ONLINE_WEB_APPS.filter(e => e.isEarning);
  res.set("Cache-Control", "public, max-age=1800");
  res.type("application/xml").send(
    buildUrlSetXml(entries.map(e => ({ loc: `${origin}/app/${e.slug}`, priority: "0.85" })))
  );
});

app.get("/app/:slug", (req, res) => {
  const origin = getOrigin(req);
  const raw = String(req.params.slug || "").trim();
  const matched = APPS_BY_SLUG.get(raw.toLowerCase()) || APPS_BY_ID.get(raw);
  if (!matched) {
    return res.redirect(302, "/");
  }
  return sendSeoHtml(res, renderAppPage(req, matched, origin));
});

app.get(["/collections/:colSlug", "/collections/:colSlug/page-:pageNum"], (req, res) => {
  const origin = getOrigin(req);
  const colSlug = String(req.params.colSlug || "").trim().toLowerCase();
  const col = SEO_COLLECTION_BY_SLUG.get(colSlug);
  if (!col) {
    return res.redirect(302, "/");
  }
  const pageNum = req.params.pageNum ? Number(req.params.pageNum) : 1;
  return sendSeoHtml(res, renderCollectionPage(req, col, origin, pageNum));
});

app.get(["/category/:catSlug", "/category/:catSlug/page-:pageNum"], (req, res) => {
  const origin = getOrigin(req);
  const catSlug = String(req.params.catSlug || "").trim().toLowerCase();
  const categoryName = CATEGORY_BY_SLUG.get(catSlug);
  if (!categoryName) {
    return res.redirect(302, "/");
  }
  const pageNum = req.params.pageNum ? Number(req.params.pageNum) : 1;
  return sendSeoHtml(res, renderCategoryPage(req, categoryName, catSlug, origin, pageNum));
});

app.get(["/directory", "/directory/page-:pageNum"], (req, res) => {
  const origin = getOrigin(req);
  const pageNum = req.params.pageNum ? Number(req.params.pageNum) : 1;
  return sendSeoHtml(res, renderDirectoryPage(req, pageNum, origin));
});

app.get(["/", "/index.html"], (req, res) => {
  const origin = getOrigin(req);
  return sendSeoHtml(res, renderHomePage(req, origin));
});

app.use(express.static(__dirname, {
  extensions: ["html"],
  maxAge: 0,
  setHeaders(res, filePath) {
    if (/\.(js|css|html|webmanifest)$/i.test(filePath)) {
      res.setHeader("Cache-Control", "no-cache, must-revalidate");
    }
  }
}));

app.get("*", (req, res) => {
  const origin = getOrigin(req);
  return sendSeoHtml(res, renderHomePage(req, origin));
});

app.listen(PORT, HOST, () => {
  console.log(`Pienora server running at http://${HOST}:${PORT}`);
});
