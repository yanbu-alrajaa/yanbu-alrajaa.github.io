#!/usr/bin/env python3
"""Keep prefetch.json's versioned asset queries in step with index.html.

prefetch.json lists every asset the app prefetches after first paint. Static assets
carry a ?v= query that index.html bumps when the file changes, so the list has to be
re-synced after each release; otherwise the prefetch downloads a URL nobody requests
and the real one is fetched again on first use.

Run before committing a release:  python3 tools/gen-prefetch.py
"""
import json, re, sys, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
html = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
refs = {}
for m in re.finditer(r'(?:src|href)="([^"?]+)\?v=([^"&]+)"', html):
    refs[m.group(1)] = m.group(2)
p = os.path.join(root, 'prefetch.json')
lst = json.load(open(p, encoding='utf-8'))
changed = []
for i, u in enumerate(lst):
    base = u.split('?')[0]
    if base in refs:
        new = base + '?v=' + refs[base]
        if new != u:
            changed.append((u, new))
            lst[i] = new
json.dump(lst, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('%d entries, %d re-synced with index.html' % (len(lst), len(changed)))
for a, b in changed:
    print('  %s -> %s' % (a, b))
