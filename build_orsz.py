#!/usr/bin/env python3
"""Build the Kiahk psalmody preview data in orsozoxi's day order.

Sources:
  - Peter's file sections (kiahk-days-v1.json in the app repo)  -> src 'file'
  - the app's old hymns recovered from commit 394ccc0            -> src 'old'
  - anything not mapped                                         -> src None (shown as missing)
"""
import json, re, os, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'data-src')

file_data = json.load(open(os.path.join(ROOT, 'kiahk-days-v1.json'), encoding='utf-8'))
old = json.load(open(os.path.join(SRC, 'old-app-hymns.json'), encoding='utf-8'))['hymns']
days = json.load(open(os.path.join(SRC, 'days.json'), encoding='utf-8'))

# our sections by number
ours = {}
for day in file_data['days']:
    for row in day['rows']:
        for s in row['sections']:
            ours.setdefault(s['n'], s)
for s in file_data['common']['sections']:
    ours.setdefault(s['n'], s)

# orsozoxi index
titles = {}
for line in open(os.path.join(SRC, 'all.xml'), encoding='utf-8'):
    m = re.match(r'^(\d+)\+(.*)$', line.strip())
    if m:
        titles[int(m.group(1))] = m.group(2).strip()

# orsozoxi number -> ('file', our n) | ('old', old index) | None
MAP = {
    # opening
    212: ('old', 0), 213: ('old', 1), 1: ('old', 2), 2: ('old', 3), 3: None,
    # abselias on the first hoos
    4: ('file', 66), 5: ('file', 67), 6: ('file', 68), 7: None,
    # first hoos and its labsh / tarh
    8: ('old', 9), 9: ('old', 10), 10: ('file', 69), 11: None, 12: None,
    13: ('file', 70), 14: None,
    # monday cycle
    15: ('file', 71), 16: None, 17: ('file', 73), 18: ('file', 74), 19: None,
    20: None, 21: None, 22: ('file', 75), 23: None, 24: None,
    # tuesday cycle
    25: ('file', 76), 26: ('file', 77), 27: ('file', 78), 28: ('file', 79), 29: None,
    30: None, 31: ('file', 80), 32: None, 33: None,
    # second hoos cycle
    34: ('file', 81), 35: ('file', 82), 36: ('old', 18), 37: ('file', 83), 38: ('file', 84),
    39: ('old', 21), 40: ('old', 22), 41: ('file', 85), 42: None, 43: None, 44: None, 45: ('file', 87),
    # wednesday cycle
    46: ('file', 88), 47: ('file', 89), 48: ('file', 90), 49: None, 50: None, 51: None,
    52: None, 53: ('file', 91), 54: ('file', 93), 55: ('file', 94), 56: None, 57: None,
    # thursday cycle
    58: ('file', 95), 59: None, 60: None, 61: None, 62: None,
    63: ('file', 96), 64: ('file', 97), 65: ('file', 98), 66: ('file', 99), 67: ('file', 100),
    68: None, 69: None,
    # third hoos cycle
    70: ('old', 28), 71: ('file', 101), 72: None, 73: None, 74: None,
    75: ('old', 33), 76: ('old', 34), 77: None, 78: ('file', 103), 79: ('file', 104),
    80: None, 81: None, 82: None,
    # مجمع and ذكصولوجيات
    83: ('file', 105), 84: ('file', 106), 85: ('file', 107), 86: None, 87: None, 88: None,
    89: None, 90: ('file', 108), 91: ('file', 109), 92: ('file', 110), 93: ('file', 111),
    94: ('file', 112), 95: ('file', 113),
    # friday cycle
    96: ('file', 117), 97: ('file', 118), 98: ('file', 119), 99: ('file', 120), 100: ('file', 121),
    101: None, 102: None, 103: ('file', 123), 104: ('file', 124), 105: ('file', 125), 106: None, 107: None,
    # saturday cycle
    108: ('file', 126), 109: ('file', 127), 110: None, 111: ('file', 128), 112: ('file', 129),
    113: None, 114: None, 115: None,
    # shirat
    116: ('file', 130), 117: ('file', 131), 118: None, 119: ('file', 132), 120: ('file', 133),
    121: ('file', 134), 122: None, 123: ('file', 135), 124: ('file', 136), 125: None, 126: ('file', 137),
    # fourth hoos
    127: ('file', 138), 128: ('file', 139), 129: ('file', 140), 130: None, 131: None, 132: None, 133: None,
    # sunday block
    141: ('file', 145), 142: ('file', 142), 143: None, 144: ('file', 146), 145: ('file', 147),
    146: None, 147: None, 148: None, 149: None, 150: ('file', 148), 151: None, 152: None,
    153: None, 154: None, 155: ('file', 149), 156: None, 157: None, 158: None, 159: ('file', 150),
    160: ('file', 151), 161: None, 162: None, 163: None, 164: None, 165: ('file', 152),
    166: None, 167: None, 168: None, 169: ('file', 153), 170: ('file', 157), 171: ('file', 154),
    172: None, 173: ('file', 161), 174: ('file', 158), 175: ('file', 159), 176: ('file', 160),
    177: None, 178: ('file', 163), 179: None, 180: None, 181: None, 182: None, 183: ('file', 160),
    184: None, 185: ('file', 164), 186: ('file', 162), 187: ('file', 162), 188: None,
    189: ('file', 165), 190: ('file', 166), 191: None, 192: None, 193: None, 194: ('file', 164),
    195: ('file', 164), 196: None, 197: None, 198: None, 199: None, 200: None, 201: None,
    202: None, 203: None, 204: None, 205: ('file', 167), 206: ('file', 167), 207: ('file', 168),
    # closing
    208: ('file', 168), 209: None, 210: None, 211: None,
}

def old_lines(i):
    rows = old[i].get('rows') or []
    out = []
    for r in rows:
        if isinstance(r, list):
            for cell in r:
                cell = (cell or '').strip()
                if cell:
                    out.append(cell)
        elif r:
            out.append(str(r).strip())
    return out

def section(n, title, src, lines, note='', on=None):
    return {'n': n, 'on': on if on is not None else n, 't': title, 'src': src, 'l': lines, 'note': note}

AR_DIGITS = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')

def clean_title(t):
    t = re.sub(r'(?<=[0-9])(?=[\u0600-\u06FF])', ' ', t)
    t = re.sub(r'(?<=[\u0600-\u06FF])(?=[0-9])', ' ', t)
    t = re.sub(r'\s+', ' ', t).strip()
    return t.translate(AR_DIGITS)

DAY_LABEL = {'mon': 'إبصلمودية الاثنين', 'tue': 'إبصلمودية الثلاثاء', 'wed': 'إبصلمودية الأربعاء',
             'thu': 'إبصلمودية الخميس', 'fri': 'إبصلمودية الجمعة', 'sat': 'إبصلمودية السبت',
             'sun': 'إبصلمودية الأحد'}
DAY_ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

out_days = []
missing = []
for d in DAY_ORDER:
    rows = []
    for pos, n in enumerate(days[d], start=1):
        title = clean_title(titles.get(n, str(n)))
        m = MAP.get(n)
        if m and m[0] == 'file':
            s = ours.get(m[1])
            if s and any(x.strip() for x in s['l']):
                rows.append(section(pos, title, 'file', s['l'], 'ملف بيتر — قسم %d: %s' % (s['n'], s['t'][:70]), on=n))
                continue
        if m and m[0] == 'old':
            lines = old_lines(m[1])
            if lines:
                rows.append(section(pos, title, 'old', lines, 'التطبيق القديم (394ccc0): %s' % (old[m[1]].get('hymn') or ''), on=n))
                continue
        rows.append(section(pos, title, None, [], '', on=n))
        missing.append((n, title))
    out_days.append({'id': d, 'label': DAY_LABEL[d], 'rows': [{'title': DAY_LABEL[d], 'sections': rows}]})

seen = set()
missing_u = []
for n, t in missing:
    if n in seen:
        continue
    seen.add(n)
    missing_u.append({'n': n, 't': t})

data = {'title': 'الإبصلمودية الكيهكية',
        'note': 'الترتيب اليومي مأخوذ من فهرس تطبيق orsozoxi. النصوص من ملف بيتر ومن لحنان التطبيق القديم. البنود اللي ملهاش مصدر ظاهرة كـ«مش متوفر».',
        'days': out_days,
        'missing': missing_u}

json.dump(data, open(os.path.join(ROOT, 'preview-kiahk', 'kiahk-orsz.json'), 'w', encoding='utf-8'), ensure_ascii=False)
tot = sum(len(d['rows'][0]['sections']) for d in out_days)
filled = sum(1 for d in out_days for s in d['rows'][0]['sections'] if s['src'])
print('sections', tot, 'filled', filled, 'missing', len(missing_u))
