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
  ...WEB_EARNING_ENTRIES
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
  const id = `online-${apps.length + 1}`;
  let slug = makeSlug(name);
  if (seenSlugs.has(slug)) {
    slug = `${slug}-${apps.length + 1}`;
  }
  seenSlugs.add(slug);

  apps.push({
    id,
    slug,
    name: String(name).trim(),
    developerName: host,
    iconUrl: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(parsed.hostname)}&sz=128`,
    description: String(description || "Open and use this web app online on Pienora.").trim(),
    category: category || "Other",
    keywords,
    isEarning: Boolean(keywords && keywords.includes("earning")),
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
