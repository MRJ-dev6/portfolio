/* ============================================================
   data.js — the town's contents.

   Every line here comes from Mohamed's own published material:
   the fifteen packages are his, with the version and the one-line
   description that pub.dev shows under the verified publisher
   mr-j.work.gd. VIBE and MADYAN are his two apps, both unreleased.
   Kayan ships inside VIBE, so it is a room in the player, not a
   building of its own.

   formNote is the reason the building looks the way it does.
   ============================================================ */
window.CITY = {
  buildings: [
  {
    "id": "vibe",
    "form": "vibe",
    "district": "vibe",
    "x": -12.5,
    "z": 0,
    "rot": 0.1,
    "name": "VIBE",
    "line": "The music player. It reads your own files, learns how they sound, and keeps the library work out of the way while the music plays.",
    "meta": "not released"
  },
  {
    "id": "kayan",
    "form": "kayan",
    "district": "vibe",
    "x": -8,
    "z": 1.2,
    "rot": 0.1,
    "name": "Kayan",
    "line": "The assistant built into the player. Ask in Egyptian Arabic or English and it plays, queues, finds similar tracks and searches the library. Text only.",
    "meta": "ships inside VIBE"
  },
  {
    "id": "vibe_analysis",
    "form": "analysis",
    "district": "vibe",
    "x": -18,
    "z": -6,
    "rot": 0.06,
    "name": "vibe_analysis",
    "version": "0.1.1",
    "topics": [
      "audio",
      "dsp",
      "bpm"
    ],
    "line": "Tempo, key, energy, timbre and mood, worked out from the raw samples in pure Dart. No native code."
  },
  {
    "id": "vibe_ipc",
    "form": "ipc",
    "district": "vibe",
    "x": -12.5,
    "z": -6,
    "rot": -0.04,
    "name": "vibe_ipc",
    "version": "0.1.1",
    "topics": [
      "ipc",
      "sockets",
      "desktop"
    ],
    "line": "One Unix socket for a desktop app’s second launch: schema-checked requests, retry-safe ids, a ready ack, and a launcher that starts the app if it is closed."
  },
  {
    "id": "vibe_limiter",
    "form": "limiter",
    "district": "vibe",
    "x": -7,
    "z": -6,
    "rot": 0.08,
    "name": "vibe_limiter",
    "version": "0.1.0",
    "topics": [
      "cache",
      "queue",
      "concurrency"
    ],
    "line": "A weighted LRU cache, a bounded priority queue that never queues a key twice, and a governor that decides how many workers may run now."
  },
  {
    "id": "vibe_large_file_downloader",
    "form": "downloader",
    "district": "vibe",
    "x": -18,
    "z": 6,
    "rot": 0.03,
    "name": "vibe_large_file_downloader",
    "version": "0.1.1",
    "topics": [
      "download",
      "checksum",
      "sha256"
    ],
    "line": "Streams big files to disk in chunks, resumes with a Range request, and checks size and checksum before the file takes its real name."
  },
  {
    "id": "vibe_desktop_shortcut",
    "form": "shortcut",
    "district": "vibe",
    "x": -12.5,
    "z": 6,
    "rot": -0.06,
    "name": "vibe_desktop_shortcut",
    "version": "0.1.1",
    "topics": [
      "linux",
      "shortcut",
      "desktop"
    ],
    "line": "Registers a system-wide shortcut with KDE Plasma, GNOME or Hyprland itself, checks for conflicts and reads the setting back."
  },
  {
    "id": "vibe_chat_markdown",
    "form": "markdown",
    "district": "vibe",
    "x": -7,
    "z": 6,
    "rot": 0.12,
    "name": "vibe_chat_markdown",
    "version": "0.1.0",
    "topics": [
      "markdown",
      "parser",
      "bidi"
    ],
    "line": "A safe Markdown reader for chat and AI replies: plain data blocks, no widgets, plus helpers for text that mixes Arabic and English."
  },
  {
    "id": "madyan",
    "form": "madyan",
    "district": "madyan",
    "x": 11,
    "z": 0,
    "rot": 0,
    "name": "MADYAN",
    "line": "The Quran and daily-worship app. Nine of the packages it needed stand around it as houses.",
    "meta": "not released"
  },
  {
    "id": "madyan_quran_search",
    "form": "search",
    "district": "madyan",
    "x": 5.5,
    "z": 8,
    "rot": 0.05,
    "name": "madyan_quran_search",
    "version": "0.1.1",
    "topics": [
      "quran",
      "search",
      "arabic"
    ],
    "line": "Relevance scoring for Quran text once diacritics are folded and proclitics handled, with snippet offsets and forgiving surah-name matching."
  },
  {
    "id": "madyan_quran_structure",
    "form": "structure",
    "district": "madyan",
    "x": 11,
    "z": 8,
    "rot": -0.03,
    "name": "madyan_quran_structure",
    "version": "0.1.0",
    "topics": [
      "quran",
      "islamic",
      "data"
    ],
    "line": "114 surahs with ayah counts and revelation place, the 30 juz, absolute ayah numbers, and the page a Madinah-mushaf ayah falls on."
  },
  {
    "id": "madyan_qf_client",
    "form": "qf",
    "district": "madyan",
    "x": 16.5,
    "z": 8,
    "rot": 0.04,
    "name": "madyan_qf_client",
    "version": "0.1.0",
    "topics": [
      "tafsir",
      "quran",
      "cache"
    ],
    "line": "Tafsir and translation lookups over a proxy with a direct-API fallback, a cache that never outlives six days, and plain-text cleanup."
  },
  {
    "id": "madyan_arabic_normalize",
    "form": "normalize",
    "district": "madyan",
    "x": 5.5,
    "z": 13,
    "rot": -0.05,
    "name": "madyan_arabic_normalize",
    "version": "0.2.0",
    "topics": [
      "arabic",
      "unicode",
      "intl"
    ],
    "line": "Arabic as a search key: tashkeel stripped, alef, ya and ta-marbuta folded, matches mapped back for highlighting, plus Arabic-Indic digits and dates."
  },
  {
    "id": "madyan_hijri_calendar",
    "form": "hijri",
    "district": "madyan",
    "x": 11,
    "z": 13,
    "rot": 0.06,
    "name": "madyan_hijri_calendar",
    "version": "0.1.0",
    "topics": [
      "hijri",
      "calendar",
      "dates"
    ],
    "line": "Umm al-Qura conversion from a Gregorian date, correct Arabic month names, and the day grid for a Hijri calendar page."
  },
  {
    "id": "madyan_connectivity",
    "form": "connectivity",
    "district": "madyan",
    "x": 16.5,
    "z": 13,
    "rot": -0.02,
    "name": "madyan_connectivity",
    "version": "0.1.0",
    "topics": [
      "connectivity",
      "network",
      "bloc"
    ],
    "line": "Online or offline, decided by a real request to your own host, with route changes only waking it up and the Linux startup plugin failure contained."
  },
  {
    "id": "madyan_notifications",
    "form": "notifications",
    "district": "madyan",
    "x": 5.5,
    "z": 18,
    "rot": 0.03,
    "name": "madyan_notifications",
    "version": "0.1.0",
    "topics": [
      "notifications",
      "supabase",
      "ui"
    ],
    "line": "An in-app notification centre: unread badge, read state, a list screen, and a Supabase REST source that keeps rows small with claim-on-open."
  },
  {
    "id": "madyan_status_banner",
    "form": "banner",
    "district": "madyan",
    "x": 11,
    "z": 18,
    "rot": -0.06,
    "name": "madyan_status_banner",
    "version": "0.1.0",
    "topics": [
      "ui",
      "widget",
      "banner"
    ],
    "line": "A banner that stays up for a few seconds, folds into a small icon chip, reopens on tap and dismisses itself."
  },
  {
    "id": "madyan_theme_reveal",
    "form": "reveal",
    "district": "madyan",
    "x": 16.5,
    "z": 18,
    "rot": 0.05,
    "name": "madyan_theme_reveal",
    "version": "0.1.0",
    "topics": [
      "theme",
      "animation",
      "material"
    ],
    "line": "The new theme opens as a circle from the control you touched, and the screen is painted over so scroll offsets and open dialogs survive the switch."
  }
],
  formNotes: {
    vibe: 'a record stood on its face, with a turntable tower behind it',
    kayan: 'a lit room bolted onto the side of the player',
    vibe_analysis: 'roof bars set to the tempo it reads',
    vibe_ipc: 'two blocks, one pipe between them',
    vibe_limiter: 'a stack of floors, with the queue waiting at the door',
    vibe_large_file_downloader: 'a long shed with the file arriving in segments',
    vibe_desktop_shortcut: 'one key, held up above the street',
    vibe_chat_markdown: 'lines of text, some of them right to left',
    madyan: 'a dome with an open court in front of it',
    madyan_quran_search: 'a wall of windows, one column lit: the match',
    madyan_quran_structure: '114 windows, one for each surah',
    madyan_qf_client: 'two doors, one of them the way round the back',
    madyan_arabic_normalize: 'the outer layer lifted off the core',
    madyan_hijri_calendar: 'a month of windows and a crescent on the roof',
    madyan_connectivity: 'a mast, and two lamps that never agree',
    madyan_notifications: 'a badge on the roof, rows on the wall',
    madyan_status_banner: 'a long banner, and the chip it folds into',
    madyan_theme_reveal: 'a circle opening out of the corner'
  },
  /* ---------- the interiors ----------
     Every building page draws the inside of that building. The shape of the
     plan comes from the building's own `form`; what stands in it comes from
     here. `caps` name entries in the building's feature list, so a room never
     restates copy that already exists. `items` are written out where there is
     no feature list to read from. A package has no rooms: it is one hall, and
     `parts` is the lane through it. */
  rooms: {
    vibe: [
      { name: "the stacks", note: "the files, and the folder they live in", shot: ["assets/shots/vibe-home.jpg", "the library"], caps: ["Library", "Library health", "Add-on downloads"] },
      { name: "the deck", note: "what you touch while a track plays", shot: ["assets/shots/vibe-now-playing.jpg", "now playing"], caps: ["Lyrics", "Visualizers", "MPRIS controls", "Quick Access"] },
      { name: "the engine room", note: "what the audio tells it", shot: ["assets/shots/vibe-insights.jpg", "insights"], caps: ["Insights", "Song analysis", "Similar songs", "Smart Queue", "Smart playlists"] },
      { name: "the studio", note: "how it looks, and who it is for", shot: ["assets/shots/vibe-bold-theme.jpg", "theme studio"], caps: ["Playlists", "Theme Studio", "Arabic and English"] },
      { name: "kayan", note: "the assistant, in its own lit room", shot: ["assets/shots/kayan-proactive-note.jpg", "a note from kayan"], caps: ["Kayan"], warm: true }
    ],
    kayan: [
      { name: "the lit room", note: "one warm room, bolted onto the player", shot: ["assets/shots/kayan-chat-bold.jpg", "the chat"], warm: true,
        caps: ["Arabic and English", "Plays what you ask", "Remembers the last list", "Similar songs", "Real formatting", "Text in, text out", "Local model, with a fallback", "Proactive messages", "Library care", "Questions about your listening"] }
    ],
    madyan: [
      { name: "the mushaf", note: "the book, as a structure", items: [
        ["114 surahs", "each with its ayah count and where it was revealed."],
        ["the 30 juz", "and the ayah each one starts from."],
        ["every ayah numbered", "by surah and ayah, and by its place in the book."],
        ["the page it falls on", "the Madinah-mushaf page, for any ayah."] ] },
      { name: "arabic search", note: "the query, before it is a query", items: [
        ["tashkeel off", "the diacritics come off before anything is compared."],
        ["letters folded", "alef, ya and ta-marbuta fold to one form, and matches map back."],
        ["proclitics handled", "the particles stuck to the front of a word are dealt with first."],
        ["scored, with offsets", "relevance, and the offsets that highlight the words."] ] },
      { name: "tafsir", note: "the second door", items: [
        ["commentary and translation", "for any ayah, in the reader's language."],
        ["a proxy, and a back door", "the proxy first, the direct API when it fails."],
        ["a cache that expires", "six days at most, then it asks again."] ] },
      { name: "the calendar", note: "the month, in Hijri", items: [
        ["Umm al-Qura", "a Gregorian date in, a Hijri date out."],
        ["Arabic month names", "spelled the way the calendar writes them."],
        ["the month grid", "the days of a Hijri month, laid out to fill."] ] },
      { name: "the notices", note: "what the app tells you", items: [
        ["an unread badge", "and a list screen behind it."],
        ["rows kept small", "claimed on open, so nothing piles up."],
        ["a banner that folds", "down to a chip, back on tap, gone on its own."] ] }
    ]
  },
  parts: {
    vibe_analysis: [
      ["window", "the middle 75 seconds, resampled to 8 kHz, and nothing else"],
      ["tempo", "spectral flux, then weighted autocorrelation, with a strength for the pulse"],
      ["key", "chroma against Krumhansl-Kessler major and minor, and empty when unsure"],
      ["mood", "tempo, mode, energy and brightness into upbeat, intense, relaxed, melancholic"],
      ["similarity", "0 to 1 between two tracks, from their features and not their files"]
    ],
    vibe_ipc: [
      ["schema", "the actions you allow and their arguments, checked before your code runs"],
      ["id", "one per request; the same id again returns the first answer, it does not run twice"],
      ["ready", "ping says whether the app has finished starting, so nothing is sent too early"],
      ["socket", "one JSON line per connection, up to 200 KB, in a folder only the user can open"],
      ["launcher", "starts the app once, keeps the request, waits for ready, then delivers it"]
    ],
    vibe_limiter: [
      ["cache", "least recently used, bounded by entries and by weight, bytes for example"],
      ["queue", "priorities, one key never queued twice, the lowest job dropped and reported"],
      ["governor", "how many workers and how long to pause, from foreground work, cores and free memory"],
      ["policy", "the thresholds, replaceable for battery, temperature or a user setting"]
    ],
    vibe_large_file_downloader: [
      ["head", "the size checked before a byte is fetched, and a web page refused as not a file"],
      ["stream", "written to a .part file in chunks, never held in memory"],
      ["resume", "a Range request on what is already there, or from zero if the host ignores it"],
      ["verify", "size and SHA-256 in one pass, and the .part deleted when they do not match"],
      ["place", "renamed only after both checks pass, so the real name is never wrong"]
    ],
    vibe_desktop_shortcut: [
      ["conflict", "the desktop read first; if the keys are taken, nothing is written"],
      ["write", "kwriteconfig6, gsettings or hyprctl, with fixed program and arguments only"],
      ["verify", "the answer read back from the desktop's settings, not from an exit code"],
      ["report", "registered, written until the next login, conflicted, or a command to run by hand"]
    ],
    vibe_chat_markdown: [
      ["parse", "one pass into headings, paragraphs, lists, tables and fenced code"],
      ["mess", "a broken table becomes lines, a JSON reply becomes rows, and nothing throws"],
      ["plain", "the same blocks as text with no markers, for copying or a fallback"],
      ["bidi", "the runs that read the other way isolated, one paragraph at a time"]
    ],
    madyan_quran_search: [
      ["fold", "tashkeel off, alef, ya and ta-marbuta folded to one search key"],
      ["proclitics", "the particles on the front of a word, handled before scoring"],
      ["score", "relevance over the folded text, surah names forgiven their spelling"],
      ["snippet", "the offsets, mapped back onto the real, dotted text"]
    ],
    madyan_quran_structure: [
      ["parse", "Tanzil's quran-data.xml read once; the package never opens an asset"],
      ["surahs", "114, with Arabic name, transliteration, where revealed and ayah count"],
      ["juz", "30 juz and their hizb quarters, as surah and ayah pairs"],
      ["pages", "the 604 pages of the Madinah mushaf, from an ayah number and back"],
      ["numbering", "one flat count from 1 to 6236, in Hafs counting, and back to surah and ayah"]
    ],
    madyan_qf_client: [
      ["route", "the app's own proxy first, api.quran.com only when that fails"],
      ["fail", "every failure kept, so a screen can name the host and the status"],
      ["cache", "answers kept 24 hours, deleted after 6 days, per device and never bundled"],
      ["text", "QF markup into paragraphs, with tags and footnote markers gone"]
    ],
    madyan_arabic_normalize: [
      ["strip", "tashkeel, Quranic marks, dagger alef, tatweel and waqf marks off the key"],
      ["fold", "ya and ta-marbuta folded, and every alef form dropped from both sides"],
      ["ranges", "the match mapped back to offsets in the dotted text, so the highlight covers it"],
      ["digits", "Arabic-Indic and Persian digits both ways, and references like ٢:٢٥٥"],
      ["dates", "month and weekday names from intl, in Arabic, after one init call"]
    ],
    madyan_hijri_calendar: [
      ["convert", "Umm al-Qura from the Gregorian date, marked as approximate"],
      ["names", "one Arabic table for the twelve months, with the hamza where it belongs"],
      ["start", "the first Gregorian day of the Hijri month that holds a date"],
      ["grid", "the 29 or 30 days of that month, in columns that start on Saturday"]
    ],
    madyan_connectivity: [
      ["probe", "a real request to a host you choose, not whether the wifi is up"],
      ["answer", "one boolean and a stream, from the probe and the route changes together"],
      ["linux", "the startup failure when there is no NetworkManager, swallowed"]
    ],
    madyan_notifications: [
      ["claim", "one row per user on first open, not one row per user at publish"],
      ["merge", "server rows and device rows, newest first, and one unread count"],
      ["fail", "a broken local source never empties the list; a broken server still shows what loaded"],
      ["bell", "the unread badge, hidden at zero and 9+ past nine"],
      ["list", "loading, error, empty and rows, with the icon and time label passed in"]
    ],
    madyan_status_banner: [
      ["open", "the strip opens when the condition turns on and starts a 5 second timer"],
      ["fold", "then it folds into a corner chip and does not reopen by itself"],
      ["tap", "the chip opens it, the strip folds it, the action fires without folding"]
    ],
    madyan_theme_reveal: [
      ["capture", "the screen taken once, before the theme changes"],
      ["rebuild", "the app rebuilt under the new theme, with no widget built twice"],
      ["reveal", "the old capture painted on top with a growing circle cut out of it"],
      ["origin", "the circle starts at the control that was touched, or the middle"]
    ]
  },
  vibe: {
    features: [
      ['Library', 'Point it at your music folders and keep everything in one place.'],
      ['Playlists', 'Build playlists and keep them between sessions.'],
      ['Lyrics', 'Lyrics for the playing track, inside the player.'],
      ['Insights', 'Tempo, key, energy and mood, read from the audio itself. No online service, no account.'],
      ['Song analysis', 'A report for each track: tempo, key, energy and mood, worked out from the audio on your own machine.'],
      ['Similar songs', 'Pick a track and get the ones closest to it by sound, from the same analysis.'],
      ['Smart Queue', 'Picks the next tracks by itself from the audio analysis: tempo and key compatibility, energy, similarity, plus artist variety and your play history.'],
      ['Smart playlists', 'Rule-based playlists. The rules can use the analysis fields (BPM, energy, key) and listening rules such as the last N days.'],
      ['Theme Studio', 'Change how the player looks and keep the result.'],
      ['Visualizers', 'Several visualizer styles over the playing track.'],
      ['Quick Access', 'One keyboard shortcut from anywhere on the desktop, registered with KDE Plasma, GNOME or Hyprland, checked for conflicts first.'],
      ['MPRIS controls', 'Works with the desktop\u2019s own media keys and media panel.'],
      ['Library health', 'A read-only scan that counts five kinds of problem: missing files, unreadable files, incomplete tags, no artwork and metadata mismatches. It never deletes or edits anything.'],
      ['Add-on downloads', 'Large helper files resume after a drop and are checked against their checksum before they are used.'],
      ['Arabic and English', 'The interface works in both, with right-to-left where it belongs.'],
      ['Kayan', 'The assistant built into the player. Ask in Arabic or English.']
    ],
    tags: ['flutter', 'dart', 'bloc + cubit', 'clean architecture'],
    shots: [['assets/shots/vibe-home.jpg', 'the library'], ['assets/shots/vibe-insights.jpg', 'insights'], ['assets/shots/vibe-now-playing.jpg', 'now playing'], ['assets/shots/vibe-bold-theme.jpg', 'theme studio']]
  },
  kayan: {
    features: [
      ['Arabic and English', 'Ask in Egyptian Arabic or English. Direction is decided per paragraph, so an English song title inside an Arabic sentence keeps its order.'],
      ['Plays what you ask', 'It plays, queues and searches your library from a sentence.'],
      ['Remembers the last list', 'It keeps the last list it showed you, so "play them" plays that list again.'],
      ['Similar songs', 'Ask for tracks like the one playing and it finds them from the audio analysis.'],
      ['Real formatting', 'Replies come back as headings, lists, tables and code, never raw Markdown markers.'],
      ['Text in, text out', 'Type a request, or dictate it: the microphone is optional, and speech is turned into text on your device with an optional Whisper add-on and put in the chat box for you to check. Replies are always text, never speech.'],
      ['Local model, with a fallback', 'It runs on your machine. The add-ons are a small intent model made for VIBE, or Qwen2.5 at 1.5B or 0.5B. A built-in rules engine answers first and is the fallback.'],
      ['Proactive messages', 'It greets you once per launch and now and then adds a note about your listening. One setting turns it off.'],
      ['Library care', 'Health scan, duplicates, missing tags, unplayed music and organise suggestions. Each one shows a preview and asks before it changes anything.'],
      ['Questions about your listening', 'Top artists, what you played recently, how your taste is moving, or why a track is in the queue.']
    ],
    tags: ['arabic nlu', 'local model', 'markdown + bidi', 'local-first'],
    shots: [['assets/shots/kayan-chat-bold.jpg', 'the chat'], ['assets/shots/kayan-quick-prompt.jpg', 'quick prompt'], ['assets/shots/kayan-panel.jpg', 'the panel']]
  },
  madyan: {
    tags: ['flutter', 'arabic first', 'daily worship'],
    shots: []
  },
  about: {
    paragraphs: [
      'I\u2019m a Flutter developer in Cairo. I like structure: each feature in its own folder, state in Cubits, and a script that fails when someone breaks the layers.',
      'VIBE started as a desktop player and became the place where I solved the hard parts of audio in Dart: estimating tempo and key from raw samples, talking to a running instance over one socket, keeping a library scan away from playback. Those solutions are the six VIBE packages. The nine MADYAN ones came out of a second app, a Quran and daily-worship one, which needed Arabic search and the mushaf\u2019s structure done properly.'
    ],
    line: 'Build the player. Then publish the pieces that were hard.',
    languages: ['HTML', 'CSS', 'Python', 'C++', 'Dart'],
    tools: ['Flutter', 'Hive', 'SQLite', 'Firebase', 'Supabase'],
    facts: [
      ['based in', 'Cairo, Egypt'],
      ['structure', 'Clean Architecture \u00b7 Cubit'],
      ['open source', '15 packages, MIT'],
      ['also', 'Linux, audio, Arabic UI']
    ]
  },
  contact: {
    sub: 'Open to Flutter work and to questions about any of the packages. Telegram or GitHub is the fastest way to reach me.',
    links: [
      ['GitHub', 'https://github.com/MRJ-dev6'],
      ['X', 'https://x.com/MR_J_Mo'],
      ['Telegram', 'https://t.me/ll_cdz'],
      ['Instagram', 'https://www.instagram.com/ll_cdz'],
      ['pub.dev', 'https://pub.dev/publishers/mr-j.work.gd']
    ]
  },
  publisher: 'pub.dev/publishers/mr-j.work.gd'
};
