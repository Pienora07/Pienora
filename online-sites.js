import { WEB_APPS_PART_1 } from "./web-apps-part1.js";
import { WEB_APPS_PART_2 } from "./web-apps-part2.js";
import { WEB_APPS_PART_3 } from "./web-apps-part3.js";
import { WEB_APPS_PART_4 } from "./web-apps-part4.js";
import { WEB_APPS_PART_5 } from "./web-apps-part5.js";
import { WEB_APPS_PART_6 } from "./web-apps-part6.js";
import { WEB_APPS_PART_7 } from "./web-apps-part7.js";
import { WEB_GAMES_PART_1 } from "./web-games-part1.js";
import { WEB_GAMES_PART_2 } from "./web-games-part2.js";
import { WEB_GAMES_PART_3 } from "./web-games-part3.js";
import { WEB_GAMES_PART_4 } from "./web-games-part4.js";
import { WEB_GAMES_PART_5 } from "./web-games-part5.js";
import { WEB_GAMES_PART_6 } from "./web-games-part6.js";
import { WEB_GAMES_PART_7 } from "./web-games-part7.js";
import { WEB_GAMES_PART_8 } from "./web-games-part8.js";
import { WEB_EARNING_PART_1 } from "./web-earning-part1.js";
import { WEB_EARNING_PART_2 } from "./web-earning-part2.js";
import { WEB_EARNING_PART_3 } from "./web-earning-part3.js";
import { WEB_EARNING_PART_4 } from "./web-earning-part4.js";
import { WEB_EARNING_PART_5 } from "./web-earning-part5.js";
import { WEB_EARNING_PART_6 } from "./web-earning-part6.js";
import { WEB_EARNING_PART_7 } from "./web-earning-part7.js";
import { WEB_EARNING_PART_8 } from "./web-earning-part8.js";
import { WEB_GENERATORS_PART_1 } from "./web-generators-part1.js";
import { WEB_TOOLS_FREE_PART_1 } from "./web-tools-free-part1.js";
import { WEB_TOOLS_FREE_PART_2 } from "./web-tools-free-part2.js";
import { WEB_TOOLS_FREE_PART_3 } from "./web-tools-free-part3.js";
import { WEB_TOOLS_FREE_PART_4 } from "./web-tools-free-part4.js";
import { WEB_TOOLS_FREE_PART_5 } from "./web-tools-free-part5.js";
import { WEB_FREE_MEGA_PART_1 } from "./web-free-mega-part1.js";
import { WEB_FREE_MEGA_PART_2 } from "./web-free-mega-part2.js";
import { WEB_FREE_MEGA_PART_3 } from "./web-free-mega-part3.js";
import { WEB_FREE_MEGA_PART_4 } from "./web-free-mega-part4.js";
import { WEB_FREE_MEGA_PART_5 } from "./web-free-mega-part5.js";
import { WEB_FREE_MEGA_PART_6 } from "./web-free-mega-part6.js";
import { WEB_FREE_MEGA_PART_7 } from "./web-free-mega-part7.js";
import { WEB_FREE_MEGA_PART_8 } from "./web-free-mega-part8.js";
import { WEB_FREE_MEGA_PART_9 } from "./web-free-mega-part9.js";
import { WEB_FREE_MEGA_PART_10 } from "./web-free-mega-part10.js";
import { WEB_FREE_MEGA_PART_11 } from "./web-free-mega-part11.js";
import { WEB_FREE_MEGA_PART_12 } from "./web-free-mega-part12.js";
import { WEB_FREE_MEGA_PART_13 } from "./web-free-mega-part13.js";
import { WEB_FREE_MEGA_PART_14 } from "./web-free-mega-part14.js";
import { WEB_FREE_VIDEO_GENERATORS } from "./web-free-video-generators.js";

const WEB_GAME_ENTRIES = [
  ...WEB_GAMES_PART_1,
  ...WEB_GAMES_PART_2,
  ...WEB_GAMES_PART_3,
  ...WEB_GAMES_PART_4,
  ...WEB_GAMES_PART_5,
  ...WEB_GAMES_PART_6,
  ...WEB_GAMES_PART_7,
  ...WEB_GAMES_PART_8
].map(([name, url, description]) => [name, "Games", url, description, ""]);

const WEB_EARNING_ENTRIES = [
  ...WEB_EARNING_PART_1,
  ...WEB_EARNING_PART_2,
  ...WEB_EARNING_PART_3,
  ...WEB_EARNING_PART_4,
  ...WEB_EARNING_PART_5,
  ...WEB_EARNING_PART_6,
  ...WEB_EARNING_PART_7,
  ...WEB_EARNING_PART_8
].map(([name, category, url, description]) => [
  name,
  category,
  url,
  description,
  "earning earn money online income freelance payout"
]);

const RAW_ENTRIES = [
  ...WEB_APPS_PART_1,
  ...WEB_APPS_PART_2,
  ...WEB_APPS_PART_3,
  ...WEB_APPS_PART_4,
  ...WEB_APPS_PART_5,
  ...WEB_APPS_PART_6,
  ...WEB_APPS_PART_7,
  ...WEB_GAME_ENTRIES,
  ...WEB_EARNING_ENTRIES,
  ...WEB_GENERATORS_PART_1,
  ...WEB_TOOLS_FREE_PART_1,
  ...WEB_TOOLS_FREE_PART_2,
  ...WEB_TOOLS_FREE_PART_3,
  ...WEB_TOOLS_FREE_PART_4,
  ...WEB_TOOLS_FREE_PART_5,
  ...WEB_FREE_MEGA_PART_1,
  ...WEB_FREE_MEGA_PART_2,
  ...WEB_FREE_MEGA_PART_3,
  ...WEB_FREE_MEGA_PART_4,
  ...WEB_FREE_MEGA_PART_5,
  ...WEB_FREE_MEGA_PART_6,
  ...WEB_FREE_MEGA_PART_7,
  ...WEB_FREE_MEGA_PART_8,
  ...WEB_FREE_MEGA_PART_9,
  ...WEB_FREE_MEGA_PART_10,
  ...WEB_FREE_MEGA_PART_11,
  ...WEB_FREE_MEGA_PART_12,
  ...WEB_FREE_MEGA_PART_13,
  ...WEB_FREE_MEGA_PART_14,
  ...WEB_FREE_VIDEO_GENERATORS
];

const seenUrls = new Set();
const seenNames = new Set();
const seenSlugs = new Set();
const apps = [];

function makeSlug(name) {
  return (
    String(name || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "app"
  );
}

const CATEGORY_SEO_TAGS = {
  Games: "free online browser game play instant html5 webgl no download",
  Tools: "free online web tool utility browser app",
  Productivity: "free online productivity workspace app organizer",
  Education: "free online learning study course education tutorial",
  Entertainment: "free online entertainment streaming media watch",
  Photography: "free online photo image design studio visual",
  Social: "free online social community chat network messaging",
  "Music & Audio": "free online music audio sound player maker",
  Personalization: "free online design theme wallpaper icon creative",
  Finance: "free online finance budget calculator money tracker",
  Weather: "free online weather forecast radar climate map",
  Other: "free online web app utility directory"
};

function addTokens(set, text) {
  for (const token of String(text || "").toLowerCase().split(/[^a-z0-9]+/)) {
    if (token && token.length > 1) set.add(token);
  }
}

function buildSeoKeywords(cleanName, baseDesc, cleanCategory, host, rawKeywords, isEarn) {
  const tags = new Set();
  addTokens(tags, rawKeywords);
  addTokens(tags, CATEGORY_SEO_TAGS[cleanCategory] || CATEGORY_SEO_TAGS.Other);

  const combined = `${cleanName} ${baseDesc} ${cleanCategory} ${host} ${rawKeywords}`.toLowerCase();

  if (isEarn) {
    addTokens(tags, "earning earn money online remote work freelance payout income side hustle");
    if (/\b(affiliate|affiliates|partner|partners|referral|commission)\b/.test(combined)) addTokens(tags, "affiliate marketing program commission");
    if (/\b(survey|surveys|reward|rewards|cashback|swagbucks|points)\b/.test(combined)) addTokens(tags, "paid surveys rewards cashback");
    if (/\b(freelance|freelancing|gig|gigs|upwork|fiverr|job|jobs|remote|career|writing|design)\b/.test(combined)) addTokens(tags, "freelance remote jobs work from home");
  } else {
    if (/^(runway|kling ai|pika|luma|luma dream machine|hailuo ai|heygen|synthesia|d-id|fliki|pictory|invideo ai|capcut web|kapwing studio|krea ai|sora|vidu|pixverse|wan ai|hedra|haiper|genmo|dreamina|veed|clipchamp|descript web)$/i.test(cleanName) || /\b(text-to-video|image-to-video|ai video|talking avatar|video generator|video maker|video editor|lip-sync|lip sync|shorts|reels|storyboard|subtitles|captions)\b/.test(combined)) {
      addTokens(tags, "free ai video generator text to video video maker editor");
    }
    if (/^(leonardo\.ai|ideogram|playground ai|nightcafe|seaart ai|recraft|clipdrop|lexica|krea ai|magic eraser|photopea|dreamina|midjourney|bing image creator|google imagefx|adobe firefly|craiyon|perchance|raphael ai|piclumen|mage\.space|canva|pixlr|fotor|picsart|remove\.bg)$/i.test(cleanName) || /\b(photo|photos|image|images|picture|portrait|avatar|headshot|background remov\w*|upscal\w*|collage|photoshop|psd|artwork|illustration|dalle|flux|midjourney|text-to-image|photo editor|image generator|photo generator)\b/.test(combined)) {
      addTokens(tags, "free ai photo generator image generator photo editor picture maker");
    }
    if (/^(elevenlabs|speechma|playht|murf ai|fish audio|resemble ai|speechify web|suno|udio|lovo genny|narakeet|naturalreaders|freetts|ttsmp3|fakeyou|uberduck|kits ai|descript web)$/i.test(cleanName) || /\b(voice|voices|tts|text-to-speech|speech|narrat\w*|dubbing|vocal|podcast|audio|music|song|songs|beat|synth|daw|mp3|wav|karaoke|sound effect|sfx)\b/.test(combined)) {
      addTokens(tags, "free ai voice generator text to speech tts audio music maker");
    }
    if (/\b(chatgpt|gemini|claude|grok|perplexity|copilot|deepseek|mistral|llama|ai assistant|chatbot|copywrit\w*|paraphras\w*|summariz\w*|grammar|essay|prompt|llm|generative ai)\b/.test(combined)) {
      addTokens(tags, "free ai assistant chatbot writer text generator");
    }
    if (/\b(logo|logos|svg|vector|vectors|icon|icons|font|fonts|typography|color palette|gradient|mockup|poster|banner|flyer|thumbnail|figma|ui|ux|wireframe|3d|blender|spline|meshy|tripo|shader)\b/.test(combined)) {
      addTokens(tags, "free logo maker graphic design vector svg 3d generator");
    }
    if (/\b(pdf|docx?|excel|csv|spreadsheet|slides|powerpoint|presentation|markdown|resume|cv|invoice|ocr)\b/.test(combined)) {
      addTokens(tags, "free pdf editor document converter office tool");
    }
    if (/\b(convert|converter|compress|compressor|merge|split)\b/.test(combined)) {
      addTokens(tags, "free file converter compressor utility tool");
    }
    if (/\b(code|coding|developer|programming|ide|compiler|sandbox|playground|github|git|api|json|xml|yaml|regex|sql|html|css|javascript|typescript|python|rust|golang|seo|sitemap|lighthouse|dns|whois|ssl|hash|base64|jwt)\b/.test(combined)) {
      addTokens(tags, "free developer coding tool code editor compiler formatter seo analyzer");
    }
    if (/\b(screen record\w*|webcam|screenshot|qr code|barcode|password|2fa|calculator|unit convert\w*|stopwatch|timer|pomodoro|whiteboard|mind map|flowchart|diagram)\b/.test(combined)) {
      addTokens(tags, "free utility converter calculator recorder generator");
    }
  }

  if (cleanCategory === "Games") {
    if (/\b(chess|checkers|sudoku|crossword|wordle|puzzle|mahjong|solitaire|tetris|2048|minesweeper|logic|trivia|quiz)\b/.test(combined)) addTokens(tags, "puzzle brain board logic game");
    if (/\b(race|racing|car|drift|moto|bike|truck|rally|driving|parking)\b/.test(combined)) addTokens(tags, "racing car driving game");
    if (/\b(shoot|shooter|fps|sniper|gun|battle|war|tank|zombie|combat|arena|royale)\b/.test(combined)) addTokens(tags, "action shooting battle game");
    if (/\b(rpg|adventure|dungeon|quest|dragon|fantasy|roguelike|survival|craft)\b/.test(combined)) addTokens(tags, "rpg adventure survival game");
    if (/\b(soccer|football|basketball|tennis|golf|cricket|baseball|pool|billiard|sport|sports|boxing)\b/.test(combined)) addTokens(tags, "sports game");
    if (/\b(multiplayer|io|co-op|pvp|party|mmo)\b/.test(combined)) addTokens(tags, "multiplayer io online game");
    if (/\b(arcade|retro|pixel|platformer|runner|snake|pacman|flappy|clicker|idle|tower defense|strategy)\b/.test(combined)) addTokens(tags, "arcade strategy platformer game");
  }

  return Array.from(tags).join(" ");
}

function buildSeoDescription(cleanName, baseDesc, cleanCategory, isEarn) {
  let desc = String(baseDesc || `${cleanName} online ${cleanCategory.toLowerCase()} web app`).trim();
  if (!/[.!?]$/.test(desc)) desc += ".";
  const hasFullSeo = desc.length >= 120 && /pienora|no download|zero download|no installation/i.test(desc);
  if (hasFullSeo) return desc;

  if (isEarn) {
    return `${desc} Explore ${cleanName} free online on Pienora for remote work, freelance income, and verified earning opportunities.`;
  }
  if (cleanCategory === "Games") {
    return `${desc} Play ${cleanName} free online directly in your browser on Pienora with instant access and no download required.`;
  }
  return `${desc} Use ${cleanName} free online directly in your browser on Pienora (${cleanCategory}) with zero downloads or installation required.`;
}

for (const [name, category, url, description, keywords = ""] of RAW_ENTRIES) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    continue;
  }
  if (parsed.protocol !== "https:") continue;

  const normUrl = parsed.href.toLowerCase();
  const normName = String(name || "").trim().toLowerCase();
  if (!normName || seenUrls.has(normUrl) || seenNames.has(normName)) continue;

  seenUrls.add(normUrl);
  seenNames.add(normName);

  const host = parsed.hostname.replace(/^www\./i, "");
  const cleanName = String(name).trim();
  const cleanCategory = category || "Other";
  const rawKeywords = String(keywords || "").trim();
  const isEarn = Boolean(rawKeywords && rawKeywords.includes("earning"));
  const cleanDesc = buildSeoDescription(cleanName, description, cleanCategory, isEarn);
  const computedKeywords = buildSeoKeywords(cleanName, description, cleanCategory, host, rawKeywords, isEarn);

  const id = `online-${apps.length + 1}`;
  let slug = makeSlug(name);
  if (seenSlugs.has(slug)) {
    slug = `${slug}-${apps.length + 1}`;
  }
  seenSlugs.add(slug);

  apps.push({
    id,
    slug,
    name: cleanName,
    developerName: host,
    iconUrl: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(parsed.hostname)}&sz=128`,
    description: cleanDesc,
    category: cleanCategory,
    keywords: computedKeywords,
    isEarning: isEarn,
    version: "Web",
    packageName: host,
    downloadUrl: "",
    onlineUrl: parsed.href,
    screenshots: [],
    status: "published",
    isFeatured: false,
    isOnline: true,
    isCuratedWebApp: true,
    downloads: 0,
    createdAt: null
  });
}

export const ONLINE_WEB_APPS = Object.freeze(apps);

if (typeof window !== "undefined") {
  window.PienoraOnlineSites = ONLINE_WEB_APPS;
}
