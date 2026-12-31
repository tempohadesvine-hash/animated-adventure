#!/usr/bin/env python3
"""Build ../poker.html, the one-file version: python3 build-single.py (after npm install)."""
import os, re, subprocess, tempfile
here = os.path.dirname(os.path.abspath(__file__)); out = tempfile.mkdtemp()
subprocess.run(['npx', 'vite', 'build', '--outDir', out, '--emptyOutDir'], cwd=here, env={**os.environ, 'SINGLE': '1'}, check=True)
h = open(out + '/index.html', encoding='utf8').read()
css = re.search(r'<style[^>]*>(.*?)</style>', h, re.S)[1]
js = re.search(r'<script type="module"[^>]*>(.*)</script>', h, re.S)[1]
head = '''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Menagerie Poker</title>
<meta name="claude:search" content="Menagerie Poker is a poker study companion where suits are pixel animals: cats, dogs, hogs and snakes. Starting hands show as a retro tile map: grass to raise, fire to 3-bet, water to call, treasure for all in, walls to fold. After the flop you guess a move, then see the odds and the price of a call. Cards can be scanned from a photo. It also quizzes hands, tracks opponents and keeps a session loss limit.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>html:not(.owner) .own{display:none!important}:root{color-scheme:dark;background:#0e1012}body{background:#0e1012;color:#d8dbde}</style>
<script>/* owner-only idea queue: open the page with #owner once to show it */
{let o=location.hash==='#owner';try{if(o)localStorage.setItem('owner','1');o=o||localStorage.getItem('owner')==='1'}catch(e){}document.documentElement.classList.toggle('owner',o)}</script>
<style>'''
page = head + css + '</style></head><body>\n<div id="root"></div>\n<script type="module">' + js + '</script>\n</body></html>\n'
open(os.path.join(here, '..', 'poker.html'), 'w', encoding='utf8').write(page); print('poker.html', len(page))
