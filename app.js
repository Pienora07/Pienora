import { db, auth, OperationType, handleFirestoreError } from "./firebase.js";
import { collection, getDocs, query, where, addDoc, doc, getDoc, setDoc, updateDoc, increment, serverTimestamp, orderBy, limit } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { openLogin, watchAuth, logoutUser } from "./auth.js";
import { openDeveloperDashboard } from "./developer.js";
import { ONLINE_WEB_APPS } from "./online-sites.js?v=3";
import { LEGACY_PUBLISHED_APPS } from "./legacy-apps.js?v=3";
import { normText, getSearchWords, matchesSearch, searchApps, SEO_COLLECTION_BY_SLUG, getCollectionApps } from "./seo-collections.js?v=3";
const $ = id => document.getElementById(id);
const PAGE_SIZE = 48;
let allApps = [...LEGACY_PUBLISHED_APPS, ...ONLINE_WEB_APPS], selectedCategory = "All", activeCollection = null, currentUser = null, visibleCount = PAGE_SIZE, searchPageLimit = 60;
if ($("year")) $("year").textContent = new Date().getFullYear();
const esc = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function https(v){try{const u=new URL(v);return u.protocol==="https:"?u.href:""}catch{return ""}}
function mediafire(v){const u=https(v);if(!u)return "";const h=new URL(u).hostname.toLowerCase();return h==="mediafire.com"||h.endsWith(".mediafire.com")?u:""}
const DEFAULT_TITLE = document.title;
const DEFAULT_DESC = document.querySelector('meta[name="description"]')?.getAttribute("content") || "";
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
  Other: "WebApplication"
};
const CATEGORY_BY_SLUG = {
  games: "Games",
  tools: "Tools",
  productivity: "Productivity",
  education: "Education",
  entertainment: "Entertainment",
  photography: "Photography",
  social: "Social",
  "music-audio": "Music & Audio",
  personalization: "Personalization",
  finance: "Finance",
  weather: "Weather",
  other: "Other"
};
function catSlug(cat){return String(cat||"other").toLowerCase().replace(/&/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
function appSlug(name){return String(name||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
function appPath(a){return a?.slug?`/app/${encodeURIComponent(a.slug)}`:`/?app=${encodeURIComponent(a?.id||"")}`}
function getInitialRouteParam(){
  const m=location.pathname.match(/^\/app\/([^/?#]+)/i);
  if(m)return decodeURIComponent(m[1]);
  return new URLSearchParams(location.search).get("app");
}
function findAppByParam(param){
  const q=String(param||"").trim();
  if(!q)return null;
  const lower=q.toLowerCase();
  return allApps.find(a=>a.id===q||a.slug===lower||appSlug(a.name)===lower)||null;
}
function syncAppSeo(a){
  const setMeta=(sel,val)=>{const el=document.querySelector(sel);if(el&&val)el.setAttribute("content",val)};
  let ld=$("pienoraAppJsonLd");
  if(!a){
    document.title=DEFAULT_TITLE;
    setMeta('meta[name="description"]',DEFAULT_DESC);
    setMeta('meta[property="og:title"]',DEFAULT_TITLE);
    setMeta('meta[property="og:description"]',DEFAULT_DESC);
    ld?.remove();
    return;
  }
  const isGame=a.category==="Games";
  const title=isGame
    ? `Play ${a.name} Online Free — Web Game | Pienora`
    : `${a.name} — Free Online Web App | Pienora`;
  const baseDesc=a.description||"Explore this app on Pienora.";
  const desc=/pienora/i.test(baseDesc)
    ? baseDesc
    : isGame
      ? `${baseDesc} Play ${a.name} free online in your browser on Pienora (${a.developerName||"Developer"}) — no download required.`
      : `${baseDesc} Use ${a.name} online free on Pienora (${a.category||"Web App"}, ${a.developerName||"Developer"}).`;
  document.title=title;
  setMeta('meta[name="description"]',desc);
  setMeta('meta[property="og:title"]',title);
  setMeta('meta[property="og:description"]',desc);
  if(!ld){
    ld=document.createElement("script");
    ld.id="pienoraAppJsonLd";
    ld.type="application/ld+json";
    document.head.appendChild(ld);
  }
  ld.textContent=JSON.stringify({
    "@context":"https://schema.org",
    "@type":isGame?["VideoGame","SoftwareApplication"]:"SoftwareApplication",
    name:a.name,
    description:a.description||"",
    applicationCategory:SCHEMA_CATEGORIES[a.category]||"WebApplication",
    operatingSystem:"Web, Android, iOS, Windows, macOS",
    ...(isGame?{gamePlatform:"Web Browser"}:{}),
    ...(a.keywords?{keywords:a.keywords}:{}),
    url:shareUrl(a.id),
    sameAs:a.onlineUrl||undefined,
    author:{"@type":"Organization",name:a.developerName||"Developer"},
    offers:{"@type":"Offer",price:"0",priceCurrency:"USD"}
  });
}
async function loadApps(){
  const grid=$("appsGrid");
  if(!grid)return;
  const params=new URLSearchParams(location.search);
  const initialQuery=params.get("q");
  if(initialQuery&&$("searchInput"))$("searchInput").value=initialQuery;
  const colMatch=location.pathname.match(/^\/collections\/([^/?#]+)/i);
  if(colMatch){
    activeCollection=SEO_COLLECTION_BY_SLUG.get(decodeURIComponent(colMatch[1]).toLowerCase())||null;
    if(activeCollection){
      const h2=document.querySelector(".discover-heading h2");
      if(h2)h2.textContent=activeCollection.name;
    }
  }
  const catMatch=location.pathname.match(/^\/category\/([^/?#]+)/i);
  if(catMatch){
    const mapped=CATEGORY_BY_SLUG[catMatch[1].toLowerCase()];
    if(mapped){
      selectedCategory=mapped;
      document.querySelectorAll(".category").forEach(x=>x.classList.toggle("active",x.dataset.category===mapped));
    }
  }
  allApps=[...LEGACY_PUBLISHED_APPS, ...ONLINE_WEB_APPS];
  renderApps();
  if(!$("searchPage")?.hidden)renderSearchPage();
  const initialParam=getInitialRouteParam();
  const initialMatch=findAppByParam(initialParam);
  if(initialMatch)showDetails(initialMatch.id);
  if (db) {
    try{
      const [appsResult, statsResult] = await Promise.allSettled([
        getDocs(query(collection(db,"apps"),where("status","==","published"))),
        getDocs(collection(db,"appStats"))
      ]);
      const statsMap = new Map();
      if (statsResult.status === "fulfilled") {
        statsResult.value.docs.forEach(d => {
          const data = d.data();
          statsMap.set(d.id, Number(data.clicks) || 0);
        });
      }
      const hydrateWithStats = item => {
        const extraClicks = statsMap.get(item.id) || 0;
        return extraClicks ? { ...item, downloads: (Number(item.baseDownloads ?? item.downloads) || 0) + extraClicks } : item;
      };
      const hydratedLegacy = LEGACY_PUBLISHED_APPS.map(hydrateWithStats);
      const hydratedOnline = ONLINE_WEB_APPS.map(hydrateWithStats);
      let firebaseApps = [];
      if (appsResult.status === "fulfilled") {
        firebaseApps = appsResult.value.docs.map(d=>({id:d.id,...d.data()}));
      } else {
        try { handleFirestoreError(appsResult.reason, OperationType.LIST, "apps"); } catch {}
      }
      allApps=[...firebaseApps, ...hydratedLegacy, ...hydratedOnline];
      renderApps();
      if(!$("searchPage")?.hidden)renderSearchPage();
      const sharedParam=getInitialRouteParam();
      const fbMatch=sharedParam?firebaseApps.find(a=>a.id===sharedParam||appSlug(a.name)===sharedParam.toLowerCase()):null;
      if(fbMatch)showDetails(fbMatch.id);
    }catch(e){
      console.warn("Firebase apps unavailable, showing online directory:",e);
    }
  }
}
function rankedSearch(arr,rawTerm){
  const words=getSearchWords(rawTerm);
  if(!words.length)return sorted(arr);
  return searchApps(arr,rawTerm);
}
function filtered(){
  const words=getSearchWords($("searchInput")?.value||"");
  const source=activeCollection?getCollectionApps(activeCollection,allApps):allApps;
  return source.filter(a=>(selectedCategory==="All"||a.category===selectedCategory)&&matchesSearch(a,words));
}
function sorted(arr){const mode=$("sortSelect")?.value||"latest";return [...arr].sort((a,b)=>mode==="popular"?(Number(b.downloads)||0)-(Number(a.downloads)||0):mode==="name"?String(a.name||"").localeCompare(String(b.name||"")):(b.createdAt?.toMillis?.()||0)-(a.createdAt?.toMillis?.()||0))}
function shareUrl(idOrApp){const a=typeof idOrApp==="object"?idOrApp:allApps.find(x=>x.id===idOrApp);if(a?.slug)return `${location.origin}/app/${encodeURIComponent(a.slug)}`;const u=new URL(location.href);u.pathname="/";u.search="";u.hash="";u.searchParams.set("app",a?.id||idOrApp);return u.href}
async function copyAppLink(id,name="this app"){
  const link=shareUrl(id);
  try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(link);else{const t=document.createElement("textarea");t.value=link;t.style.position="fixed";t.style.opacity="0";document.body.appendChild(t);t.select();document.execCommand("copy");t.remove()}
    showShareToast(`${name} link copied!`);
  }catch(e){window.prompt("Copy this app link:",link)}
}
function showShareToast(message){let t=$("shareToast");if(!t){t=document.createElement("div");t.id="shareToast";t.className="share-toast";document.body.appendChild(t)}t.textContent=message;t.classList.add("visible");clearTimeout(window.__pienoraShareTimer);window.__pienoraShareTimer=setTimeout(()=>t.classList.remove("visible"),2200)}
function formatClicks(n){const num=Number(n)||0;if(num>=1000)return (num/1000).toFixed(num>=10000?0:1).replace(/\.0$/,"")+"k";return String(num)}
function card(a,featured=false){const metaParts=[a.developerName||"Developer"];if(a.seedRating)metaParts.push(`★ ${Number(a.seedRating).toFixed(1)}`);if(Number(a.downloads)>0)metaParts.push(`${formatClicks(a.downloads)} clicks`);return `<article class="app-card ${featured?'featured-app-card':''}"><div class="app-card-top"><img class="app-icon" src="${esc(https(a.iconUrl))}" alt="${esc(a.name||"App")} icon" loading="lazy" onerror="this.style.visibility='hidden'"><div class="app-info"><h3>${esc(a.name||"Unnamed app")}</h3><p>${esc(metaParts.join(" · "))}</p></div></div><p class="app-description">${esc(a.description||"Explore this app on Pienora.")}</p><div class="app-card-bottom"><span class="app-category">${esc(a.category||"Other")}</span><div class="app-card-actions"><button class="share-app" type="button" data-share-app="${esc(a.id)}" aria-label="Copy ${esc(a.name||"app")} share link">↗ Share</button><a class="view-app" href="${esc(appPath(a))}" data-app="${esc(a.id)}">View app</a></div></div></article>`}
function bindCards(el){el?.querySelectorAll(".app-card").forEach(c=>c.addEventListener("click",e=>{if(e.target.closest("[data-share-app]"))return;if(e.metaKey||e.ctrlKey||e.shiftKey||e.button===1)return;e.preventDefault();const b=c.querySelector("[data-app]");if(b)showDetails(b.dataset.app)}));el?.querySelectorAll("[data-share-app]").forEach(b=>b.addEventListener("click",()=>{const a=allApps.find(x=>x.id===b.dataset.shareApp);copyAppLink(b.dataset.shareApp,a?.name||"App")}))}
function openSearchPage(){
  const page=$("searchPage");if(!page)return;
  document.querySelector("main .hero")?.setAttribute("hidden","");
  document.querySelectorAll("main > section:not(#searchPage)").forEach(x=>x.setAttribute("hidden",""));
  page.hidden=false;document.querySelector("footer")?.setAttribute("hidden","");
  document.querySelectorAll(".nav-item").forEach(x=>x.classList.remove("selected"));$("navSearch")?.classList.add("selected");
  renderSearchPage(true);setTimeout(()=>$("searchPageInput")?.focus(),40);
}
function closeSearchPage(){
  const page=$("searchPage");if(!page)return;
  // Keep the dedicated search screen hidden when returning to Home.
  page.hidden=true;
  document.querySelectorAll("main > section").forEach(section=>{
    if(section.id === "searchPage") section.hidden=true;
    else section.removeAttribute("hidden");
  });
  document.querySelector("footer")?.removeAttribute("hidden");
  renderApps();
  document.querySelectorAll(".nav-item").forEach(x=>x.classList.remove("selected"));
  $("navHome")?.classList.add("selected");
}
function renderSearchPage(resetLimit=true){
  if(resetLimit)searchPageLimit=60;
  const rawTerm=($("searchPageInput")?.value||"").trim(),term=normText(rawTerm);
  const discover=$("searchDiscover"),wrap=$("searchResultsWrap"),results=$("searchResults"),popular=$("searchPopular"),titleEl=wrap?.querySelector(".search-results-title");
  if(!term){discover.hidden=false;wrap.hidden=true;if(titleEl)titleEl.textContent="Search results";if(popular){popular.innerHTML=sorted(allApps).slice(0,5).map(a=>card(a)).join("");bindCards(popular)}return}
  discover.hidden=true;wrap.hidden=false;
  const matches=rankedSearch(allApps,term);
  if(titleEl)titleEl.textContent=matches.length?`Search results (${matches.length})`:"Search results";
  const visible=matches.slice(0,searchPageLimit),remaining=matches.length-visible.length;
  results.innerHTML=matches.length
    ? visible.map(a=>card(a)).join("")+(remaining>0?`<div style="grid-column:1/-1;display:flex;justify-content:center;margin-top:8px"><button type="button" id="loadMoreSearchBtn" class="login-btn">Show more results (${visible.length} of ${matches.length})</button></div>`:"")
    : '<div class="search-suggestion-empty"><strong>No apps found</strong><span>Try another app name, category or developer.</span></div>';
  bindCards(results);
  $("loadMoreSearchBtn")?.addEventListener("click",()=>{searchPageLimit+=60;renderSearchPage(false)});
}

function renderApps(resetPage=false){
  if(resetPage)visibleCount=PAGE_SIZE;
  const normal=$("appsGrid"),fg=$("featuredGrid"),fs=$("featuredSection");
  if(!normal)return;
  const term=($("searchInput")?.value||"").trim(),mode=$("sortSelect")?.value||"latest";
  const base=filtered();
  const list=term&&mode==="latest"?rankedSearch(base,term):(activeCollection&&mode==="latest"?base:sorted(base)),featured=list.filter(a=>a.isFeatured===true),others=list.filter(a=>a.isFeatured!==true);
  if(fg&&fs){fs.hidden=!featured.length;fg.innerHTML=featured.map(a=>card(a,true)).join("");bindCards(fg)}
  const visible=others.slice(0,visibleCount);
  const remaining=others.length-visible.length;
  normal.innerHTML=visible.map(a=>card(a)).join("")+(remaining>0?`<div style="grid-column:1/-1;display:flex;justify-content:center;margin-top:8px"><button type="button" id="loadMoreAppsBtn" class="login-btn">Show more apps (${visible.length} of ${others.length})</button></div>`:"");
  bindCards(normal);
  $("loadMoreAppsBtn")?.addEventListener("click",()=>{visibleCount+=PAGE_SIZE;renderApps(false)});
  const empty=$("emptyMessage");
  if(empty){
    empty.hidden=list.length>0;
    if(!list.length){
      const emptyTerm=$("searchInput")?.value.trim();
      empty.innerHTML=`<div class="no-results-icon">⌕</div><strong>No apps found</strong><span>${emptyTerm?'We couldn’t find an app matching “'+esc(emptyTerm)+'”. Try another name.':'No apps are available in this category yet.'}</span><button type="button" id="clearSearchBtn">Clear search</button>`;
      $("clearSearchBtn")?.addEventListener("click",()=>{if($("searchInput"))$("searchInput").value="";selectedCategory="All";document.querySelectorAll(".category").forEach(x=>x.classList.toggle("active",x.dataset.category==="All"));renderApps(true);hideSuggestions()});
    }
  }
}
function showSuggestions(){
  const box=$("searchSuggestions"),input=$("searchInput");
  if(!box||!input)return;
  const term=input.value.trim().toLowerCase();
  const matches=(term?rankedSearch(allApps,term):sorted(allApps)).slice(0,7);
  const heading=term?"SEARCH RESULTS":"POPULAR & RECENT APPS";
  box.innerHTML=matches.length
    ? `<div class="search-suggestion-heading">${heading}</div>`+matches.map(a=>`<button class="search-suggestion" type="button" data-suggest="${esc(a.id)}"><img src="${esc(https(a.iconUrl))}" alt=""><span><b>${esc(a.name)}</b><small>${esc(a.category||"App")} · ${esc(a.developerName||"Developer")}</small></span><span class="suggestion-arrow">›</span></button>`).join("")+'<div class="search-suggestion-footer">Tap an app to view details · Press Enter to see all results</div>'
    : `<div class="search-suggestion-empty"><strong>No apps found</strong><span>Try a different app name or keyword.</span></div>`;
  box.hidden=false;
  input.setAttribute("aria-expanded","true");
  box.querySelectorAll("[data-suggest]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.suggest,a=allApps.find(x=>x.id===id);
    input.value=a?.name||"";
    hideSuggestions();
    selectedCategory="All";
    document.querySelectorAll(".category").forEach(x=>x.classList.toggle("active",x.dataset.category==="All"));
    renderApps();
    showDetails(id);
  });
}
function hideSuggestions(){const b=$("searchSuggestions");if(b){b.hidden=true;$("searchInput")?.setAttribute("aria-expanded","false")}}
async function fetchAppReviews(appId){
  const targetApp = allApps.find(x => x.id === appId);
  const seed = (targetApp?.isCuratedWebApp || targetApp?.isLegacyApp) && Array.isArray(targetApp.seedReviews) ? targetApp.seedReviews : [];
  if(!db)return seed;
  let realReviews = [];
  try {
    const snap=await getDocs(query(collection(db,"reviews"),where("appId","==",appId),orderBy("createdAt","desc"),limit(100)));
    realReviews = snap.docs.map(d=>({id:d.id,...d.data()}));
  } catch(firstError) {
    console.warn("Ordered review query unavailable; trying a basic app review query.",firstError);
    try {
      const snap=await getDocs(query(collection(db,"reviews"),where("appId","==",appId)));
      realReviews = snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.createdAt?.toMillis?.()||0)-(a.createdAt?.toMillis?.()||0)).slice(0,100);
    } catch (secondError) {
      try { handleFirestoreError(secondError, OperationType.LIST, "reviews"); } catch {}
    }
  }
  return [...realReviews, ...seed];
}
function formatReviewDate(r){return r.createdAt?.toDate?.().toLocaleDateString?.()||r.dateLabel||"Recently"}
function renderReviewSummary(reviews){
  const avg=reviews.length?reviews.reduce((n,r)=>n+(Number(r.rating)||0),0)/reviews.length:0;
  const rating=$("detailsAverageRating"),count=$("detailsReviewCount"),stats=$("detailsStatsRating");
  if(rating)rating.textContent=avg?avg.toFixed(1):"New";
  if(count)count.textContent=`(${reviews.length} reviews)`;
  if(stats)stats.textContent=avg?`${avg.toFixed(1)} ★`:"—";
  const total=$("detailsTotalReviews");if(total)total.textContent=String(reviews.length);
  const list=$("reviewList");
  if(list)list.innerHTML=reviews.length?reviews.map(r=>`<article class="review-item"><b>${esc(r.userName||"Pienora user")}</b> <span style="color:#e6a400">${"★".repeat(Math.max(1,Math.min(5,Number(r.rating)||1)))}</span><small style="color:#78869b"> · ${esc(formatReviewDate(r))}</small><p>${esc(r.comment||"")}</p></article>`).join(""):'<p style="color:#78869b">No reviews yet. Be the first to review.</p>';
  return avg;
}
async function recordRealClick(a){
  const current=Number(a.downloads||0)+1;
  a.downloads=current;
  const stored=allApps.find(x=>x.id===a.id);if(stored)stored.downloads=current;
  const counter=$("detailsDownloadCount");if(counter)counter.textContent=current.toLocaleString();
  if(!db||!auth?.currentUser?.emailVerified)return;
  try{
    if(!a.isCuratedWebApp && !a.isLegacyApp){
      await updateDoc(doc(db,"apps",a.id),{downloads:increment(1)});
    }else{
      const statRef=doc(db,"appStats",a.id);
      const statSnap=await getDoc(statRef);
      if(!statSnap.exists()){
        await setDoc(statRef,{appId:a.id,clicks:1,updatedAt:serverTimestamp()});
      }else{
        await updateDoc(statRef,{clicks:increment(1),updatedAt:serverTimestamp()});
      }
    }
  }catch(err){
    console.warn("Click update skipped:",err);
  }
}
async function showDetails(id){const a=allApps.find(x=>x.id===id);if(!a)return;document.getElementById("appDetailsModal")?.remove();syncAppSeo(a);const targetUrl=appPath(a);if(location.pathname+location.search!==targetUrl){history.pushState({pienoraApp:id},"",targetUrl)}const icon=https(a.iconUrl),downloadUrl=mediafire(a.downloadUrl),onlineUrl=https(a.onlineUrl);let reviews=[];try{reviews=await fetchAppReviews(id)}catch(e){console.warn("Review query:",e)}const avg=reviews.length?reviews.reduce((n,r)=>n+(Number(r.rating)||0),0)/reviews.length:0;const shots=Array.isArray(a.screenshots)?a.screenshots.filter(https):[];const overlay=document.createElement("div");overlay.id="appDetailsModal";overlay.className="details-overlay";overlay.innerHTML=`<section class="details-panel" role="dialog" aria-modal="true"><button id="closeDetails" class="details-back">← Back to apps</button><div class="details-top"><img class="details-icon" src="${esc(icon)}" alt=""><div><h2>${esc(a.name)}</h2><p style="color:#78869b;margin-top:5px">${esc(a.developerName||"Developer")}</p><p style="color:#e6a400;margin-top:6px">★ <span id="detailsAverageRating">${avg?avg.toFixed(1):"New"}</span> <span id="detailsReviewCount" style="color:#78869b">(${reviews.length} reviews)</span></p></div></div><div class="details-stats" id="detailsStats"><div class="details-stat"><strong id="detailsDownloadCount">${Number(a.downloads||0).toLocaleString()}</strong><span>App clicks</span></div><div class="details-stat"><strong id="detailsStatsRating">${avg?avg.toFixed(1)+" ★":"—"}</strong><span>Average rating</span></div><div class="details-stat"><strong id="detailsTotalReviews">${reviews.length}</strong><span>Reviews</span></div><button type="button" class="details-stat details-share" id="detailsShare"><strong>↗ Share</strong><span>Share app</span></button></div><p style="line-height:1.65;white-space:pre-wrap">${esc(a.description||"No description available.")}</p><p style="color:#78869b;font-size:13px;margin-top:12px">${esc(a.category||"Other")} · Version ${esc(a.version||"N/A")} · ${esc(a.packageName||"Package not specified")}</p>${shots.length?`<div class="details-shots">${shots.map(s=>`<img src="${esc(s)}" alt="App screenshot" loading="lazy">`).join("")}</div>`:""}${(downloadUrl||onlineUrl)?`<div class="details-access-actions">${downloadUrl?`<a class="details-download" id="downloadApp" href="${esc(downloadUrl)}" target="_blank" rel="noopener noreferrer">⬇ Download</a>`:''}${onlineUrl?`<button class="details-online" id="openOnlineApp" type="button">↗ Open Online</button>`:''}</div>`:'<p style="color:#78869b;margin-top:12px">Online or download link is not available yet.</p>'}<h3 style="margin:22px 0 10px">Ratings & reviews</h3><div id="reviewList">${reviews.length?reviews.map(r=>`<article class="review-item"><b>${esc(r.userName||"Pienora user")}</b> <span style="color:#e6a400">${"★".repeat(Math.max(1,Math.min(5,Number(r.rating)||1)))}</span><small style="color:#78869b"> · ${esc(formatReviewDate(r))}</small><p>${esc(r.comment||"")}</p></article>`).join(""):'<p style="color:#78869b">No reviews yet. Be the first to review.</p>'}</div><form id="reviewForm" class="review-form" style="margin-top:15px"><h4>Write a review</h4><select name="rating" required><option value="5">★★★★★ — Excellent</option><option value="4">★★★★ — Good</option><option value="3">★★★ — Average</option><option value="2">★★ — Poor</option><option value="1">★ — Very poor</option></select><textarea name="comment" maxlength="1000" placeholder="Share your experience (optional)"></textarea><button type="submit">Submit review</button><p id="reviewStatus" style="font-size:12px;color:#78869b;margin-top:8px"></p></form></section>`;document.body.appendChild(overlay);document.body.classList.add("app-detail-open");$("closeDetails").onclick=()=>{overlay.remove();document.body.classList.remove("app-detail-open");syncAppSeo(null);const backUrl=selectedCategory!=="All"?`/category/${catSlug(selectedCategory)}`:"/";history.pushState({},"",backUrl)};$("detailsShare").onclick=()=>copyAppLink(id,a.name||"App");
$("openOnlineApp")?.addEventListener("click",()=>{
  const safeOnline=https(a.onlineUrl);
  if(!safeOnline)return;
  recordRealClick(a);
  document.getElementById("pienoraOnlineViewer")?.remove();
  const viewer=document.createElement("section");
  viewer.id="pienoraOnlineViewer";
  viewer.className="pienora-online-viewer";
  viewer.innerHTML=`<header><button type="button" id="closeOnlineViewer">← Back to Pienora</button><strong>${esc(a.name||"Online app")}</strong><a href="${esc(safeOnline)}" target="_blank" rel="noopener noreferrer">Open in new tab ↗</a></header><iframe title="${esc(a.name||"Online app")}" src="${esc(safeOnline)}" allow="fullscreen; clipboard-read; clipboard-write" referrerpolicy="strict-origin-when-cross-origin"></iframe><p class="online-fallback">Agar website yahan load na ho, <a href="${esc(safeOnline)}" target="_blank" rel="noopener noreferrer">new tab mein open karein</a>.</p>`;
  document.body.appendChild(viewer);
  document.getElementById("closeOnlineViewer").onclick=()=>viewer.remove();
});
$("reviewForm").onsubmit=async e=>{
  e.preventDefault();
  if(!db){$("reviewStatus").textContent="Reviews require Firebase configuration.";return}
  if(!currentUser){openLogin();return}
  const f=e.currentTarget,status=$("reviewStatus"),rating=Number(f.rating.value),comment=f.comment.value.trim();
  status.textContent="Submitting...";
  const submit=f.querySelector('button[type="submit"]');if(submit)submit.disabled=true;
  try{
    const existing=await getDocs(query(collection(db,"reviews"),where("appId","==",id),where("userId","==",currentUser.uid)));
    if(existing.empty){
      await addDoc(collection(db,"reviews"),{appId:id,userId:currentUser.uid,userName:currentUser.displayName||currentUser.email?.split("@")[0]||"User",rating,comment,createdAt:serverTimestamp()});
    }else{
      await updateDoc(doc(db,"reviews",existing.docs[0].id),{rating,comment,updatedAt:serverTimestamp()});
    }
    reviews=await fetchAppReviews(id);
    renderReviewSummary(reviews);
    status.textContent="Review saved. Rating updated.";
    f.reset();
  }catch(err){
    console.error("Review submit failed:",err);
    status.textContent="Could not submit/refresh review: "+err.message;
    try{handleFirestoreError(err,OperationType.WRITE,"reviews")}catch{}
  }finally{if(submit)submit.disabled=false}
};
$("downloadApp")?.addEventListener("click",async e=>{
  e.preventDefault();
  const link=e.currentTarget;
  if(link.dataset.counting==="1")return;
  link.dataset.counting="1";
  const downloadUrl=link.href;
  const downloadTab=window.open("about:blank","_blank");
  try{
    await recordRealClick(a);
  }finally{
    if(downloadTab){downloadTab.location.href=downloadUrl;}
    else{window.location.href=downloadUrl;}
    link.dataset.counting="0";
  }
})}
$("searchInput")?.addEventListener("focus",e=>{e.preventDefault();openSearchPage()});
$("searchInput")?.addEventListener("click",e=>{e.preventDefault();openSearchPage()});
$("navSearch")?.addEventListener("click",openSearchPage);
$("searchBack")?.addEventListener("click",closeSearchPage);
$("navHome")?.addEventListener("click",e=>{e.preventDefault();closeSearchPage();window.scrollTo({top:0,behavior:"smooth"})});
$("searchPageInput")?.addEventListener("input",renderSearchPage);
$("searchPageInput")?.addEventListener("keydown",e=>{if(e.key==="Escape")closeSearchPage()});
document.querySelectorAll("[data-topic]").forEach(b=>b.addEventListener("click",()=>{const input=$("searchPageInput");if(input){input.value=b.dataset.topic;renderSearchPage()}}));
$("searchInput")?.addEventListener("input",()=>{renderApps(true);showSuggestions()});
$("searchInput")?.addEventListener("keydown",e=>{
  if(e.key==="Escape"){hideSuggestions();$("searchInput").blur();}
  if(e.key==="Enter"){hideSuggestions();selectedCategory="All";document.querySelectorAll(".category").forEach(x=>x.classList.toggle("active",x.dataset.category==="All"));renderApps(true);}
});
document.addEventListener("click",e=>{if(!e.target.closest(".search-box"))hideSuggestions()});$("sortSelect")?.addEventListener("change",()=>renderApps(true));
document.querySelectorAll(".category").forEach(b=>b.addEventListener("click",()=>{activeCollection=null;const h2=document.querySelector(".discover-heading h2");if(h2)h2.textContent="Discover Apps";selectedCategory=b.dataset.category;document.querySelectorAll(".category").forEach(x=>x.classList.toggle("active",x===b));renderApps(true)}));
function openDeveloper(){if(!currentUser){openLogin();return}openDeveloperDashboard()}
$("developerBtn")?.addEventListener("click",openDeveloper);$("navDeveloper")?.addEventListener("click",openDeveloper);
$("loginBtn")?.addEventListener("click",()=>currentUser?logoutUser().catch(e=>alert(e.message)):openLogin());$("navAccount")?.addEventListener("click",()=>currentUser?logoutUser().catch(e=>alert(e.message)):openLogin());
watchAuth(user=>{currentUser=user;if($("loginBtn"))$("loginBtn").textContent=user?"Sign out":"Sign in";const label=$("navAccount")?.querySelector("span");if(label)label.textContent=user?"Sign out":"Account"});
loadApps();


window.addEventListener("popstate",()=>{const match=findAppByParam(getInitialRouteParam());if(match){showDetails(match.id)}else{document.getElementById("appDetailsModal")?.remove();document.body.classList.remove("app-detail-open");syncAppSeo(null)}});
