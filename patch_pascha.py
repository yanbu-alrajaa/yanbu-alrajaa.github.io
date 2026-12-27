import json
s = open('app.js', encoding='utf-8').read()

def match_bracket(text, i):
    depth = 0
    q = None
    j = i
    while j < len(text):
        c = text[j]
        if q:
            if c == '\\':
                j += 2
                continue
            if c == q:
                q = None
        else:
            if c == '"' or c == "'":
                q = c
            elif c == '[':
                depth += 1
            elif c == ']':
                depth -= 1
                if depth == 0:
                    return j
        j += 1
    raise ValueError('unbalanced')

start = s.index('["pascha","البصخة",')
end = match_bracket(s, start)
print('region', start, end, repr(s[end-30:end+6]))

ents = json.load(open('/tmp/pascha_entries.json', encoding='utf-8'))
arr = [[e['title'] or f'البصخة {i}', f'occ-pa-{i}.json', e['day']] for i, e in enumerate(ents, start=1)]
new = json.dumps(['pascha', 'البصخة', arr], ensure_ascii=False, separators=(',', ':'))
s = s[:start] + new + s[end+1:]

old = '<p class="${q[0]===\'r\'?\'rl\':\'\'}">'
assert old in s
s = s.replace(old, '<p class="${q[0]===\'r\'?\'rl\':q[0]===\'cp\'?\'cp\':\'\'}">', 1)
open('app.js', 'w', encoding='utf-8').write(s)
print('entries', len(arr))
