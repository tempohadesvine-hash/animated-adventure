#!/usr/bin/env python3
"""Copy ../hushfield.html into the app, swapping web fonts for the bundled ones."""
import re, pathlib
here = pathlib.Path(__file__).parent
s = (here / '../hushfield.html').read_text(encoding='utf8')
faces = [('Chakra Petch', 600, 'chakra-petch-600'), ('IBM Plex Sans', 400, 'ibm-plex-sans-400'),
         ('IBM Plex Sans', 500, 'ibm-plex-sans-500'), ('IBM Plex Mono', 400, 'ibm-plex-mono-400'), ('IBM Plex Mono', 500, 'ibm-plex-mono-500')]
css = '<style>' + ''.join(f'@font-face{{font-family:"{n}";font-weight:{w};src:url(fonts/{f}.woff2) format("woff2")}}' for n, w, f in faces) + '</style>'
s, n = re.subn(r'<link rel="preconnect"[^>]*>\s*<link rel="stylesheet"[^>]*>', css, s)
assert n == 1 and 'https://fonts' not in s
(here / 'app/src/main/assets/index.html').write_text(s, encoding='utf8')
print('Synced index.html')
