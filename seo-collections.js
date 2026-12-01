export function normText(v) {
  return String(v || "")
    .toLowerCase()
    .replace(/[-_/.,:+&]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function stemWord(w) {
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 4 && /(ches|shes|xes|zes|ses)$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

export function getSearchWords(raw) {
  return normText(raw).split(" ").filter(Boolean);
}

export function wordInText(text, w) {
  if (text.includes(w)) return true;
  const s = stemWord(w);
  return s !== w && text.includes(s);
}

export function wholeWordInText(text, w) {
  const padded = " " + text + " ";
  if (padded.includes(" " + w + " ")) return true;
  const s = stemWord(w);
  return s !== w && padded.includes(" " + s + " ");
}

export function matchesSearch(a, words) {
  if (!words.length) return true;
  const h = normText(
    [a.name, a.developerName, a.category, a.description, a.keywords, a.packageName, a.version]
      .filter(Boolean)
      .join(" ")
  );
  return words.every(w => wordInText(h, w));
}

export function searchScore(a, term, words) {
  const name = normText(a.name);
  const kw = normText(a.keywords);
  const desc = normText(a.description);
  const cat = normText(a.category);
  const dev = normText(a.developerName);
  const wantsEarning = words.some(w =>
    ["earn", "earning", "affiliate", "affiliates", "money", "income", "payout", "freelance", "partner", "job", "jobs"].includes(w)
  );
  let s = 0;
  if (name === term) s += 1000;
  else if (name.startsWith(term)) s += 600;
  else if (name.includes(term)) s += 350;
  if (words.length > 1 && words.every(w => wholeWordInText(name, w))) s += 420;
  else if (words.length > 1 && words.every(w => wordInText(name, w))) s += 200;
  if (kw.includes(term)) s += 180;
  if (words.every(w => wholeWordInText(kw, w))) s += 180;
  else if (words.every(w => wordInText(kw, w))) s += 120;
  if (words.every(w => wholeWordInText(name + " " + kw, w))) s += 140;
  if (desc.includes(term)) s += 90;
  if (cat === term) s += 120;
  for (const w of words) {
    if (wholeWordInText(name, w)) s += 110;
    else if (wordInText(name, w)) s += 35;
    if (wholeWordInText(kw, w)) s += 35;
    else if (wordInText(kw, w)) s += 15;
    if (wholeWordInText(desc, w)) s += 18;
    else if (wordInText(desc, w)) s += 6;
    if (wordInText(dev, w)) s += 5;
  }
  if (a.isEarning && !wantsEarning) s -= 500;
  if (/\baffiliate(s)?\b|\bpartner(s)?\b/.test(name) && !wantsEarning) s -= 300;
  if (a.isFeatured) s += 40;
  return s;
}

export function searchApps(apps, rawTerm) {
  const term = normText(rawTerm);
  const words = getSearchWords(term);
  if (!words.length) return [...apps];
  return [...apps]
    .filter(a => matchesSearch(a, words))
    .map((a, idx) => ({ a, s: searchScore(a, term, words), idx }))
    .sort((x, y) => y.s - x.s || x.idx - y.idx)
    .map(x => x.a);
}

export const SEO_COLLECTIONS = [
  {
    slug: "free-ai-video-generators",
    name: "Free AI Video Generators",
    title: "Free AI Video Generators Online (No Download) | Pienora",
    description: "Discover 150+ free AI video generators, text-to-video makers, talking avatar studios, and browser video editors on Pienora with zero downloads.",
    keywords: "free ai video generator, text to video ai free, image to video maker, online video generator",
    query: "video generator",
    faq: [
      ["Which free AI video generators work directly in the browser?", "Tools like Google VideoFX, Runway, Kling AI, Pika, Luma Dream Machine, Vidu AI, PixVerse, Sora, Wan 2.1, Canva AI Video Generator, and Clipchamp run directly in your browser on Pienora."],
      ["Do I need to download software to generate AI videos?", "No, every AI video generator listed in this Pienora collection opens directly online with zero APK or desktop installation required."]
    ]
  },
  {
    slug: "free-ai-photo-generators",
    name: "Free AI Photo & Image Generators",
    title: "Free AI Photo & Image Generators Online | Pienora",
    description: "Browse 300+ free AI photo generators, text-to-image studios, background removers, photo upscalers, and online picture editors on Pienora.",
    keywords: "free ai photo generator, ai image generator free, online photo editor, text to image",
    query: "photo generator",
    faq: [
      ["What are the best free AI photo generators on Pienora?", "Popular browser image generators include Google ImageFX, Bing Image Creator, Adobe Firefly, Leonardo.ai, Ideogram, FLUX, Perchance, Raphael AI, Photopea, and Canva."],
      ["Are there unlimited no-signup AI image generators?", "Yes, tools such as Perchance AI Image, Raphael AI, Craiyon, Mage.space, and Dezgo let you generate AI pictures directly in your browser."]
    ]
  },
  {
    slug: "free-ai-voice-generators",
    name: "Free AI Voice & TTS Generators",
    title: "Free AI Voice & Text-to-Speech Generators | Pienora",
    description: "Explore 250+ free AI voice generators, realistic text-to-speech (TTS) readers, voice cloning tools, and online dubbing studios on Pienora.",
    keywords: "free ai voice generator, text to speech online free, tts mp3 generator, ai voice cloning",
    query: "voice generator",
    faq: [
      ["Which free text-to-speech voice generators are listed?", "You can launch ElevenLabs, Speechma, Murf AI, OpenAI.fm, FreeTTS, TTSMP3, Narakeet, NaturalReaders, Cartesia Sonic, and Hume AI Voice online."],
      ["Can I download voiceover MP3 files online?", "Yes, free browser TTS tools such as FreeTTS, TTSMP3, Ondoku, and Voicebooking let you generate and export MP3 audio online."]
    ]
  },
  {
    slug: "free-ai-assistants",
    name: "Free AI Chatbots & Writing Assistants",
    title: "Free AI Chatbots & Writing Assistants | Pienora",
    description: "Access free AI chatbots, coding copilots, grammar checkers, essay helpers, and research assistants directly in your browser on Pienora.",
    keywords: "free ai chatbot, ai writing assistant online, free ai tools, chatgpt alternatives",
    query: "ai assistant",
    faq: [
      ["Which free AI chat assistants are available on Pienora?", "Launch ChatGPT, Google Gemini, Claude, DeepSeek, Mistral Le Chat, Qwen Chat, Perplexity, Grok, Grammarly, and QuillBot directly online."]
    ]
  },
  {
    slug: "free-browser-games",
    name: "Free Online Browser Games",
    title: "Play Free Online Browser Games — No Download | Pienora",
    description: "Play 1,800+ free HTML5 and WebGL browser games on Pienora — chess, puzzles, racing, action, multiplayer .io, and arcade games instantly.",
    keywords: "free online browser games, play games no download, html5 games, io games online",
    query: "free browser games",
    faq: [
      ["Can I play all games on Pienora without downloading?", "Yes, every game in the Pienora browser games collection launches directly in your web browser on desktop and mobile with zero downloads."]
    ]
  },
  {
    slug: "earn-money-online",
    name: "Earn Money Online & Freelance Platforms",
    title: "Best Legit Sites to Earn Money Online Free | Pienora",
    description: "Explore 1,600+ legitimate online earning sites, remote freelance marketplaces, creator monetization hubs, and reward platforms on Pienora.",
    keywords: "earn money online free, freelance websites, remote work platforms, online income",
    query: "earn money online",
    faq: [
      ["What types of earning platforms are indexed on Pienora?", "Pienora lists legitimate freelance marketplaces, remote job boards, affiliate partner programs, creator monetization sites, and user-testing platforms."]
    ]
  },
  {
    slug: "free-pdf-tools",
    name: "Free PDF Editors & Document Converters",
    title: "Free Online PDF Editors & Converters | Pienora",
    description: "Use 150+ free online PDF editors, merge/split tools, Word-to-PDF converters, compressors, and office document utilities on Pienora.",
    keywords: "free pdf editor online, pdf converter free, merge pdf, word to pdf online",
    query: "pdf converter",
    faq: [
      ["Can I merge, split, and convert PDFs free online?", "Yes, browser utilities like PDF24, Smallpdf, iLovePDF, HiPDF, PDFCandy, and Sejda handle PDF conversion and editing without software installation."]
    ]
  },
  {
    slug: "free-logo-design-tools",
    name: "Free Logo Makers & Graphic Design Tools",
    title: "Free Online Logo Makers & Design Tools | Pienora",
    description: "Create logos, SVG vectors, posters, thumbnails, icons, and 3D graphics free online with 350+ browser design tools curated on Pienora.",
    keywords: "free logo maker online, graphic design tools free, svg editor, vector maker",
    query: "logo maker",
    faq: [
      ["Which free logo and SVG design tools work in a browser?", "Tools such as Canva, Looka, Namecheap Logo Maker, SVGOMG, Figma, Kittl, Coolors, and Vectorizer.AI run directly inside your browser."]
    ]
  },
  {
    slug: "free-developer-tools",
    name: "Free Coding & Developer Tools Online",
    title: "Free Online Code Editors & Dev Tools | Pienora",
    description: "Run code in your browser with 450+ free developer tools, online compilers, JSON formatters, regex testers, API sandboxes, and SEO analyzers.",
    keywords: "free online code editor, developer tools online, json formatter, online compiler",
    query: "code editor",
    faq: [
      ["Can I compile and test code online without installing an IDE?", "Yes, CodePen, StackBlitz, CodeSandbox, PlayCode, Replit, Go Playground, and Rust Playground execute code directly in your browser."]
    ]
  },
  {
    slug: "free-music-audio-makers",
    name: "Free Online Music & Audio Editors",
    title: "Free Online Music Makers & Audio Tools | Pienora",
    description: "Create songs, beats, podcasts, and crystal-clear vocals using 250+ free online music generators, DAWs, vocal removers, and MP3 cutters.",
    keywords: "free online music maker, ai song generator, audio editor online, mp3 cutter",
    query: "music maker",
    faq: [
      ["What free music and audio tools are on Pienora?", "Launch Suno, Udio, BandLab, Soundtrap, AudioMass, VocalRemover.org, 123apps Audio Cutter, and Adobe Podcast Enhance right in your browser."]
    ]
  },
  {
    slug: "free-screen-recorders",
    name: "Free Online Screen Recorders & Capture",
    title: "Free Online Screen Recorders — Browser | Pienora",
    description: "Record your screen, webcam, and microphone audio free in your browser with zero watermarks or desktop downloads using tools on Pienora.",
    keywords: "free online screen recorder, record screen in browser, webcam recorder free",
    query: "screen recorder",
    faq: [
      ["How do I record my screen online without installing an app?", "Open browser tools like ScreenApp, RecordCast, 123apps Screen Recorder, or Screenity on Pienora and start recording directly in Chrome or Edge."]
    ]
  },
  {
    slug: "free-file-converters",
    name: "Free Online File & Media Converters",
    title: "Free Online File & Media Converters | Pienora",
    description: "Convert video, audio, images, archives, and documents between MP4, MP3, PNG, WebP, SVG, and PDF formats free online on Pienora.",
    keywords: "free online file converter, video converter online, mp3 converter, image converter",
    query: "file converter",
    faq: [
      ["Which free online file converters support video, audio, and docs?", "CloudConvert, FreeConvert, Convertio, 123apps, Squoosh, and Online-Convert support hundreds of file formats directly in your browser."]
    ]
  },
  {
    slug: "free-education-study",
    name: "Free Online Learning & Study Platforms",
    title: "Free Online Courses, Study & Coding Tools | Pienora",
    description: "Learn coding, math, languages, and science with 650+ free online courses, interactive flashcards, and educational simulators on Pienora.",
    keywords: "free online courses, study websites free, learn coding online, math solver",
    category: "Education",
    faq: [
      ["What free learning websites are included on Pienora?", "Khan Academy, Coursera, edX, freeCodeCamp, Duolingo, PhET Simulations, Desmos, and MIT OpenCourseWare are all accessible free online."]
    ]
  },
  {
    slug: "free-productivity-apps",
    name: "Free Online Productivity & Workspace Apps",
    title: "Free Online Productivity & Workspace Apps | Pienora",
    description: "Boost focus with 650+ free online productivity tools for notes, docs, spreadsheets, Kanban boards, Pomodoro timers, and mind maps on Pienora.",
    keywords: "free productivity apps online, online notes app, kanban board, pomodoro timer",
    category: "Productivity",
    faq: [
      ["Which free browser productivity apps help organize work?", "Notion, Google Docs, Trello, ClickUp, Airtable, Excalidraw, Obsidian Publish, and Pomofocus work seamlessly online via Pienora."]
    ]
  }
];

export const SEO_COLLECTION_BY_SLUG = new Map(SEO_COLLECTIONS.map(c => [c.slug, c]));

export function getCollectionApps(collection, allApps) {
  if (!collection) return [];
  if (collection.category) {
    return allApps.filter(a => a.category === collection.category && !a.isEarning);
  }
  return searchApps(allApps, collection.query || "");
}
