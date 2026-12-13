#!/usr/bin/env python3
"""Stamp a content hash onto every local asset the page pulls in.

GitHub Pages serves styles.css and the scripts with max-age=600, so a browser
that cached the old stylesheet can pair it with new markup and render a broken
page. A ?v=<hash> on each URL puts the file in a new cache entry the moment its
content changes.

Run this before every commit that touches a stamped file, then commit the
result. It is idempotent: hashes are recomputed from content, never appended.
"""
import hashlib, re, pathlib

ROOT = pathlib.Path(__file__).parent
STAMPED = ['styles.css', 'data.js', 'town.js', 'pages.js', 'interior.js', 'tour.js', 'assets/favicon.svg']


def digest(path):
    return hashlib.sha1((ROOT / path).read_bytes()).hexdigest()[:8]


def sub(path, pattern, replace):
    p = ROOT / path
    text = p.read_text()
    new, n = re.subn(pattern, replace, text)
    if new != text:
        p.write_text(new)
    return n


# 1. three.js is imported from inside pages.js, so stamp it first.
three = digest('assets/three.module.min.js')
sub('pages.js',
    r"import\('\./assets/three\.module\.min\.js(?:\?v=[0-9a-f]+)?'\)",
    "import('./assets/three.module.min.js?v=%s')" % three)

# 2. the faces are pulled from inside styles.css; the preload in index.html
#    must use the identical URL or the browser fetches each file twice.
sg = digest('assets/fonts/space-grotesk-latin.woff2')
jb = digest('assets/fonts/jetbrains-mono-latin.woff2')
sub('styles.css', r'assets/fonts/space-grotesk-latin\.woff2(?:\?v=[0-9a-f]+)?',
    'assets/fonts/space-grotesk-latin.woff2?v=%s' % sg)
sub('styles.css', r'assets/fonts/jetbrains-mono-latin\.woff2(?:\?v=[0-9a-f]+)?',
    'assets/fonts/jetbrains-mono-latin.woff2?v=%s' % jb)

# 3. the guide's clips are pulled in from tour.js, one URL per beat, so
#    tour.js carries a hash of all eight.
voice = ['assets/voice/beat%d.mp3' % n for n in range(1, 9)]
voice_v = hashlib.sha1(b''.join((ROOT / f).read_bytes() for f in voice)).hexdigest()[:8]
sub('tour.js', r"var VOICE_V = '[0-9a-f]*'", "var VOICE_V = '%s'" % voice_v)

# 4. then everything index.html pulls in, hashed after the edits above.
versions = {f: digest(f) for f in STAMPED}
versions['assets/fonts/space-grotesk-latin.woff2'] = sg
versions['assets/fonts/jetbrains-mono-latin.woff2'] = jb

for f, v in versions.items():
    sub('index.html',
        r'((?:href|src)=")%s(?:\?v=[0-9a-f]+)?(")' % re.escape(f),
        r'\g<1>%s?v=%s\g<2>' % (f, v))

print('\n'.join('%s  %s' % (v, f) for f, v in sorted(versions.items())))
