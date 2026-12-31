#!/usr/bin/env python3
"""Copy ../catalog.html into the app, swapping web fonts for the bundled ones."""
import re, pathlib
here = pathlib.Path(__file__).parent
s = (here / '../catalog.html').read_text(encoding='utf8')
faces = [('Chakra Petch', 500, 'chakra-petch-500'), ('Chakra Petch', 700, 'chakra-petch-700'), ('Atkinson Hyperlegible', 400, 'atkinson-400'), ('Atkinson Hyperlegible', 700, 'atkinson-700')]
css = '<style>' + ''.join(f'@font-face{{font-family:"{n}";font-weight:{w};src:url(fonts/{f}.woff2) format("woff2")}}' for n, w, f in faces) + '</style>'
s, n = re.subn(r'<link rel="stylesheet"[^>]*>', css, s)
assert n == 1 and 'https://' not in s.replace('https://www.paypal.com/paypalme/', '')
(here / 'app/src/main/assets/index.html').write_text(s, encoding='utf8')
print('Synced index.html')
