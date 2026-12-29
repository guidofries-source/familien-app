"""Rundgang durch die App im Vorschaumodus (Beispielfamilie, keine echten Daten).
Aufruf: python3 pruefung/pruefung.py   Bilder landen in /tmp/pruefung. Ende mit Code 0 heißt: keine Fehler."""
import os, re, subprocess, sys
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = '/tmp/pruefung'; os.makedirs(B, exist_ok=True); fehler = []
for i, t in enumerate(re.findall(r'<script>(.*?)</script>', open(W + '/index.html', encoding='utf8').read(), re.S)):
    f = f'{B}/s{i}.js'; open(f, 'w').write(t); r = subprocess.run(['node', '--check', f], capture_output=True, text=True)
    if r.returncode: fehler.append('Syntax: ' + r.stderr[:400])
SEITEN = ['heute', 'kalender', 'todos', 'einkauf', 'rezepte', 'listen', 'personen']
with sync_playwright() as p:
    for name in ('chromium', 'webkit'):
        try: b = getattr(p, name).launch()
        except Exception as e: print(name, 'fehlt hier:', str(e)[:80]); continue
        for art, w, h in (('handy', 390, 844), ('tablet', 1194, 834)):
            g = b.new_context(viewport=dict(width=w, height=h), locale='de-DE', timezone_id='Europe/Berlin').new_page(); g.set_default_timeout(8000)
            g.on('pageerror', lambda e, x=f'{name} {art}': fehler.append(f'{x}: {e}'))
            g.goto('file://' + W + '/index.html', wait_until='domcontentloaded'); g.wait_for_selector('.hseite'); g.wait_for_timeout(300)
            for s in SEITEN + ['einstellungen']:
                try:
                    if s == 'einstellungen': g.locator('[data-n=heute]:visible').first.click()
                    g.locator(f'[data-n={s}]:visible').first.click(); g.wait_for_timeout(250); g.screenshot(path=f'{B}/{name}_{art}_{s}.png')
                    if g.evaluate('document.documentElement.scrollWidth') > w: fehler.append(f'{name} {art} {s}: breiter als der Bildschirm')
                except Exception as e: fehler.append(f'{name} {art} {s}: {str(e)[:160]}')
        b.close()
print('\n'.join(fehler) or 'alles in Ordnung'); sys.exit(bool(fehler))
