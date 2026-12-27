#!/usr/bin/env python3
"""Normalise Peter's Holy Week JSON into the preview data shape.

Source: /downloads/holy-week-complete-eef2923c-b823f277.json
Output: preview-kiahk/pascha.json  + a gap report printed to stdout
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = '/downloads/holy-week-complete-eef2923c-b823f277.json'
OUT = os.path.join(ROOT, 'preview-kiahk', 'pascha.json')

data = json.load(open(SRC, encoding='utf-8'))

def lines_of(text):
    out = []
    for chunk in re.split(r'\n+', text or ''):
        chunk = chunk.strip()
        if chunk:
            out.append(chunk)
    return out

IDS = ['palm','mon','tue','wed','thu','fri','sat','easter']
days = []
stats = {'units': 0, 'no_coptic': 0, 'no_arabic': 0, 'short': 0}
gap_list = []

for part in data['parts']:
    for day in part['days']:
        rows = []
        for sec in day.get('sections', []):
            units = sec.get('subsections') or [sec]
            items = []
            for u in units:
                ar = (u.get('arabic') or '').strip()
                co = (u.get('coptic_translit') or '').strip()
                stats['units'] += 1
                if not co:
                    stats['no_coptic'] += 1
                    gap_list.append({'day': day['day'], 'section': sec.get('title', ''),
                                     'item': u.get('title', ''), 'gap': 'بدون قبطي'})
                if not ar:
                    stats['no_arabic'] += 1
                    gap_list.append({'day': day['day'], 'section': sec.get('title', ''),
                                     'item': u.get('title', ''), 'gap': 'بدون عربي'})
                elif len(ar) < 120:
                    stats['short'] += 1
                items.append({'t': (u.get('title') or '').strip(), 'l': lines_of(ar),
                              'c': lines_of(co), 'u': u.get('source_url', '')})
            rows.append({'title': sec.get('title', ''), 'sections': items})
        days.append({'id': IDS[len(days)], 'label': day['day'], 'rows': rows})

out = {'title': 'أسبوع الآلام', 'days': days, 'common': {'label': '', 'sections': []}}
json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False)
print(json.dumps(stats, ensure_ascii=False))
print('days', [(d['label'][:24], len(d['rows']), sum(len(r['sections']) for r in d['rows'])) for d in days])
json.dump(gap_list, open('/tmp/pascha_gaps.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
