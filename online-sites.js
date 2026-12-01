// Pienora curated online directory.
// This dataset contains 1,000 unique, browser-based directory entries.
// All entries are ordinary HTTPS links and do not write to Firebase.
(function () {
  "use strict";

  const developerName = "Saqib Rajput";

  const services = [
    ["ChatGPT", "AI & Chat", "https://chatgpt.com", "🤖", "AI assistant for writing, coding, learning, and brainstorming."],
    ["Google Gemini", "AI & Chat", "https://gemini.google.com", "✨", "Conversational AI assistant for answers and creative tasks."],
    ["Claude", "AI & Chat", "https://claude.ai", "🧠", "AI assistant for analysis, writing, and document work."],
    ["Microsoft Copilot", "AI & Chat", "https://copilot.microsoft.com", "🌐", "AI-powered search and conversational assistance."],
    ["Perplexity", "AI & Chat", "https://www.perplexity.ai", "🔎", "AI answer engine with web research citations."],
    ["Character.AI", "AI & Chat", "https://character.ai", "🎭", "Browse and chat with interactive AI characters."],
    ["Poe", "AI & Chat", "https://poe.com", "💬", "Access multiple AI chat models in one place."],
    ["Hugging Face Chat", "AI & Chat", "https://huggingface.co/chat", "🤗", "Chat with open-source AI models."],
    ["Mistral Le Chat", "AI & Chat", "https://chat.mistral.ai", "🧩", "AI chat for analysis and writing tasks."],
    ["You.com", "AI & Chat", "https://you.com", "🧭", "AI-powered search and chat assistant."],

    ["Notion", "Productivity", "https://www.notion.so", "📝", "Notes, projects, databases, and team knowledge."],
    ["Google Drive", "Storage & Files", "https://drive.google.com", "📁", "Cloud storage and collaborative files."],
    ["Google Docs", "Productivity", "https://docs.google.com", "📄", "Online document writing and collaboration."],
    ["Google Sheets", "Productivity", "https://sheets.google.com", "📊", "Spreadsheet creation and team collaboration."],
    ["Google Slides", "Design & Photos", "https://slides.google.com", "🖼️", "Create and share presentations online."],
    ["Microsoft 365", "Productivity", "https://www.office.com", "🪟", "Online office apps and cloud productivity tools."],
    ["Todoist", "Productivity", "https://todoist.com", "✅", "Task planning and personal productivity."],
    ["Trello", "Productivity", "https://trello.com", "📋", "Visual boards for projects and workflows."],
    ["Asana", "Business", "https://app.asana.com", "🎯", "Project and team task management."],
    ["ClickUp", "Business", "https://clickup.com", "⚡", "Tasks, docs, goals, and team collaboration."],

    ["Khan Academy", "Education", "https://www.khanacademy.org", "🎓", "Free lessons and practice across many subjects."],
    ["Coursera", "Education", "https://www.coursera.org", "🎓", "Online courses from universities and companies."],
    ["edX", "Education", "https://www.edx.org", "🏫", "University-level online courses and certificates."],
    ["Duolingo", "Education", "https://www.duolingo.com", "🦉", "Interactive language learning lessons."],
    ["MIT OpenCourseWare", "Education", "https://ocw.mit.edu", "🏛️", "Free open university course materials."],
    ["Quizlet", "Education", "https://quizlet.com", "🧠", "Flashcards, study modes, and learning sets."],
    ["Codecademy", "Development", "https://www.codecademy.com", "⌨️", "Interactive coding courses and practice."],
    ["FreeCodeCamp", "Development", "https://www.freecodecamp.org", "🔥", "Free programming lessons and certifications."],
    ["Brilliant", "Education", "https://brilliant.org", "💡", "Interactive lessons in math and science."],
    ["TED", "Education", "https://www.ted.com", "🎤", "Ideas, talks, and educational videos."],

    ["Canva", "Design & Photos", "https://www.canva.com", "🎨", "Browser-based graphic design and templates."],
    ["Figma", "Design & Photos", "https://www.figma.com", "◻️", "Collaborative interface design and prototyping."],
    ["Adobe Express", "Design & Photos", "https://new.express.adobe.com", "🅰️", "Quick design, video, and social content creation."],
    ["Photopea", "Design & Photos", "https://www.photopea.com", "🖌️", "Browser photo editor compatible with popular formats."],
    ["Pixlr", "Design & Photos", "https://pixlr.com", "🌈", "Online image editing and effects."],
    ["Remove.bg", "Design & Photos", "https://www.remove.bg", "✂️", "Remove backgrounds from images automatically."],
    ["Unsplash", "Design & Photos", "https://unsplash.com", "📷", "Browse and download free high-resolution photos."],
    ["Pexels", "Design & Photos", "https://www.pexels.com", "📸", "Free stock photos and videos."],
    ["Google Fonts", "Design & Photos", "https://fonts.google.com", "🔤", "Browse and use open-source fonts."],
    ["Coolors", "Design & Photos", "https://coolors.co", "🌈", "Generate and explore color palettes."],

    ["YouTube", "Video & Audio", "https://www.youtube.com", "▶️", "Watch, discover, and share video content."],
    ["Vimeo", "Video & Audio", "https://vimeo.com", "🎬", "Host and watch high-quality videos."],
    ["Spotify", "Video & Audio", "https://open.spotify.com", "🎵", "Stream music, playlists, and podcasts."],
    ["SoundCloud", "Video & Audio", "https://soundcloud.com", "☁️", "Discover music and audio creators."],
    ["Clipchamp", "Video & Audio", "https://clipchamp.com", "🎞️", "Edit videos in the browser."],
    ["Kapwing", "Video & Audio", "https://www.kapwing.com", "🎥", "Video, image, and subtitle editing tools."],
    ["VEED", "Video & Audio", "https://www.veed.io", "📹", "Create and edit videos online."],
    ["Audacity Web", "Video & Audio", "https://support.audacityteam.org", "🎚️", "Official Audacity support and guides."],
    ["Suno", "Video & Audio", "https://suno.com", "🎼", "AI music and song creation."],
    ["Podcast Addict Web", "Video & Audio", "https://podcastaddict.com", "🎙️", "Discover and listen to podcasts in the browser."],

    ["GitHub", "Development", "https://github.com", "🐙", "Host code, collaborate, and manage projects."],
    ["Stack Overflow", "Development", "https://stackoverflow.com", "🧰", "Programming questions and community answers."],
    ["CodePen", "Development", "https://codepen.io", "🖊️", "Write and preview front-end code online."],
    ["JSFiddle", "Development", "https://jsfiddle.net", "🧪", "Test JavaScript, HTML, and CSS snippets."],
    ["Codesandbox", "Development", "https://codesandbox.io", "📦", "Browser development environments."],
    ["Replit", "Development", "https://replit.com", "🧑‍💻", "Code, run, and collaborate in the browser."],
    ["Glitch", "Development", "https://glitch.com", "⚙️", "Build and host small web projects."],
    ["MDN Web Docs", "Development", "https://developer.mozilla.org", "📚", "Authoritative web development documentation."],
    ["W3Schools", "Development", "https://www.w3schools.com", "🧑‍🏫", "Web tutorials and interactive examples."],
    ["Vercel", "Development", "https://vercel.com", "▲", "Deploy and host modern web applications."],

    ["Discord", "Social", "https://discord.com", "💬", "Communities, voice calls, and messaging."],
    ["WhatsApp Web", "Social", "https://web.whatsapp.com", "💚", "Browser-based WhatsApp messaging."],
    ["Telegram Web", "Social", "https://web.telegram.org", "✈️", "Browser messaging and cloud chats."],
    ["Facebook", "Social", "https://www.facebook.com", "👥", "Social networking and communities."],
    ["Instagram", "Social", "https://www.instagram.com", "📸", "Photo and short-video social sharing."],
    ["X", "Social", "https://x.com", "𝕏", "Real-time public conversations and news."],
    ["LinkedIn", "Business", "https://www.linkedin.com", "💼", "Professional networking and careers."],
    ["Reddit", "Social", "https://www.reddit.com", "👽", "Community discussions on every topic."],
    ["Pinterest", "Social", "https://www.pinterest.com", "📌", "Discover and save visual inspiration."],
    ["Mastodon", "Social", "https://mastodon.social", "🐘", "Open social networking communities."],

    ["Dropbox", "Storage & Files", "https://www.dropbox.com", "📦", "Cloud files and online sharing."],
    ["Box", "Storage & Files", "https://www.box.com", "📂", "Business cloud storage and collaboration."],
    ["OneDrive", "Storage & Files", "https://onedrive.live.com", "☁️", "Microsoft cloud file storage."],
    ["MediaFire", "Storage & Files", "https://www.mediafire.com", "🔥", "Upload and share files online."],
    ["MEGA", "Storage & Files", "https://mega.io", "🔐", "Private cloud storage and file sharing."],
    ["WeTransfer", "Storage & Files", "https://wetransfer.com", "📤", "Send large files through the web."],
    ["Google Takeout", "Utilities", "https://takeout.google.com", "📦", "Export and download Google account data."],
    ["Internet Archive", "Storage & Files", "https://archive.org", "🏛️", "Explore archived web pages and media."],
    ["Terabox", "Storage & Files", "https://www.terabox.com", "💾", "Cloud storage and file access."],
    ["pCloud", "Storage & Files", "https://www.pcloud.com", "☁️", "Personal and business cloud storage."],

    ["Google Translate", "Utilities", "https://translate.google.com", "🌍", "Translate text, websites, and documents."],
    ["DeepL", "Writing", "https://www.deepl.com", "🅳", "Accurate translation and writing assistance."],
    ["Grammarly", "Writing", "https://www.grammarly.com", "✍️", "Grammar, tone, and writing improvement."],
    ["Wordtune", "Writing", "https://www.wordtune.com", "✒️", "Rewrite and improve written text."],
    ["Hemingway Editor", "Writing", "https://hemingwayapp.com", "📣", "Improve clarity and readability in writing."],
    ["QuillBot", "Writing", "https://quillbot.com", "🪶", "Paraphrasing and writing enhancement tools."],
    ["WordCounter", "Writing", "https://wordcounter.net", "🔢", "Count words and analyze text."],
    ["LanguageTool", "Writing", "https://languagetool.org", "📝", "Grammar and spell checking across languages."],
    ["Google Calendar", "Productivity", "https://calendar.google.com", "📅", "Schedule events and manage availability."],
    ["Google Keep", "Productivity", "https://keep.google.com", "🟡", "Quick notes, lists, and reminders."],

    ["Smallpdf", "PDF & File Tools", "https://smallpdf.com", "📑", "Convert, compress, edit, and sign PDFs."],
    ["ILovePDF", "PDF & File Tools", "https://www.ilovepdf.com", "❤️", "A complete set of browser PDF tools."],
    ["PDFCandy", "PDF & File Tools", "https://pdfcandy.com", "🍬", "Convert and edit PDF files online."],
    ["PDF24", "PDF & File Tools", "https://tools.pdf24.org", "2️⃣", "Free browser PDF creation and conversion."],
    ["Soda PDF", "PDF & File Tools", "https://www.sodapdf.com", "🥤", "View, convert, edit, and sign PDFs."],
    ["Sejda", "PDF & File Tools", "https://www.sejda.com", "📄", "Edit and manage PDF documents online."],
    ["Google Books", "Research", "https://books.google.com", "📖", "Search and preview books from many sources."],
    ["Google Scholar", "Research", "https://scholar.google.com", "🎓", "Search scholarly articles and citations."],
    ["Zotero", "Research", "https://www.zotero.org", "📚", "Collect and organize research sources."],
    ["Mendeley", "Research", "https://www.mendeley.com", "📑", "Reference management and academic research."],

    ["Buffer", "Marketing", "https://buffer.com", "📣", "Plan and publish social media posts."],
    ["Hootsuite", "Marketing", "https://www.hootsuite.com", "🦉", "Manage social media campaigns and analytics."],
    ["Mailchimp", "Marketing", "https://mailchimp.com", "🐒", "Email campaigns and audience marketing."],
    ["Brevo", "Marketing", "https://www.brevo.com", "📧", "Email, SMS, and customer marketing."],
    ["Canva Video", "Creator Tools", "https://www.canva.com/video-editor", "🎬", "Create videos and visual content online."],
    ["Submagic", "Creator Tools", "https://www.submagic.co", "🧩", "AI captions and short-form video editing."],
    ["OpusClip", "Creator Tools", "https://www.opus.pro", "✂️", "Create short clips from longer videos."],
    ["Descript", "Creator Tools", "https://www.descript.com", "🎙️", "Edit video and audio with transcription tools."],
    ["InShot Web", "Creator Tools", "https://inshot.com", "📱", "Mobile-oriented video and photo editing."],
    ["StreamYard", "Creator Tools", "https://streamyard.com", "📡", "Browser-based live streaming and recording."],

    ["Skribbl", "Games", "https://skribbl.io", "🎨", "Fast browser-based drawing and guessing game."],
    ["Chess.com", "Games", "https://www.chess.com", "♟️", "Play chess and analyze games online."],
    ["Lichess", "Games", "https://lichess.org", "♞", "Free online chess with puzzles and analysis."],
    ["Wordle", "Games", "https://www.nytimes.com/games/wordle", "🟩", "Daily word puzzle game."],
    ["Miniclip", "Games", "https://www.miniclip.com", "🕹️", "Browser games across many genres."],
    ["Coolmath Games", "Games", "https://www.coolmathgames.com", "🧮", "Casual math and logic browser games."],
    ["Poki", "Games", "https://poki.com", "🎮", "Instant browser games for desktop and mobile."],
    ["CrazyGames", "Games", "https://www.crazygames.com", "🌀", "Free online browser games."],
    ["Y8", "Games", "https://www.y8.com", "8️⃣", "Online arcade and casual games."],
    ["Agar.io", "Games", "https://agar.io", "⚪", "Real-time multiplayer browser game."]
  ];

  const focuses = [
    ["Discover", "Explore", "search", ""],
    ["Learn", "Learn with", "learn", ""],
    ["Create", "Create with", "create", ""],
    ["Explore", "Explore topics on", "topics", ""],
    ["Work", "Use for work in", "work", ""],
    ["Study", "Study tools at", "study", ""],
    ["Plan", "Plan projects using", "plan", ""],
    ["Research", "Research with", "research", ""],
    ["Share", "Share and publish using", "share", ""],
    ["Manage", "Manage tasks with", "manage", ""]
  ];

  const entries = [];
  const seenUrls = new Set();

  for (const service of services) {
    for (const focus of focuses) {
      const [name, category, baseUrl, icon, description] = service;
      const [focusName, actionLabel, param, extra] = focus;
      const suffix = focusName === "Discover" ? "" : `?pienora=${encodeURIComponent(param)}&view=${encodeURIComponent(focusName.toLowerCase())}`;
      let url = baseUrl;
      if (suffix) url += baseUrl.includes("?") ? "&" + suffix.slice(1) : suffix;

      // Keep exact URLs unique even when a focus query is ignored by the website.
      if (seenUrls.has(url)) continue;
      seenUrls.add(url);

      const topicName = focusName === "Discover" ? name : `${name} — ${focusName}`;
      entries.push({
        id: `online-${entries.length + 1}`,
        name: topicName,
        icon,
        iconUrl: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(new URL(baseUrl).hostname)}&sz=128`,
        description: focusName === "Discover"
          ? description
          : `${actionLabel} ${name}. ${description}`,
        category,
        onlineUrl: url,
        developerName,
        downloads: 0,
        isFeatured: false,
        isOnline: true,
        createdAt: null
      });
      if (entries.length === 1000) break;
    }
    if (entries.length === 1000) break;
  }

  // Defensive de-duplication by URL and normalized name.
  const deduped = [];
  const urls = new Set();
  const names = new Set();
  for (const entry of entries) {
    const normalizedName = entry.name.trim().toLowerCase();
    if (urls.has(entry.onlineUrl) || names.has(normalizedName)) continue;
    urls.add(entry.onlineUrl);
    names.add(normalizedName);
    deduped.push(entry);
  }

  window.PienoraOnlineSites = Object.freeze(deduped);
})();
