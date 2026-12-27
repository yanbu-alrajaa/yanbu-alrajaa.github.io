#!/usr/bin/env python3
"""Write data-ver.json: a per-file content version for the app's data JSON.

The app appends ?v=<version> to every data request, so the service worker can
keep serving cached copies while a file whose content actually changed gets a
new URL and is downloaded once. Files that did not change keep their old
version and are never re-downloaded.

  python3 tools/gen-data-ver.py                 # normal release run
  python3 tools/gen-data-ver.py --seed-from REF # first run: files identical to
                                                # REF keep the legacy version "1"
"""
import argparse, glob, hashlib, json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'data-ver.json')
MANIFEST = 'data-ver.json'


def files():
    out = sorted(glob.glob(os.path.join(ROOT, '*.json')))
    out += sorted(glob.glob(os.path.join(ROOT, 'bible', '*.json')))
    out += sorted(glob.glob(os.path.join(ROOT, 'kiahk-psalmody', '*.json')))
    return [os.path.relpath(p, ROOT) for p in out if os.path.basename(p) != MANIFEST]


def sha(data):
    return hashlib.sha1(data).hexdigest()[:12]


def git_show(ref, path):
    try:
        return subprocess.run(['git', '-C', ROOT, 'show', '%s:%s' % (ref, path)],
                              capture_output=True, check=True).stdout
    except subprocess.CalledProcessError:
        return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--seed-from', default=None,
                    help='git ref whose contents users already have cached; files identical to it keep version "1"')
    ap.add_argument('--check', action='store_true', help='exit 1 if data-ver.json is stale')
    a = ap.parse_args()
    old = {}
    if os.path.exists(OUT):
        with open(OUT, encoding='utf-8') as f:
            old = json.load(f)
    new, changed, fresh = {}, [], []
    for p in files():
        with open(os.path.join(ROOT, p), 'rb') as f:
            h = sha(f.read())
        ent = old.get(p)
        if ent is None:
            base = git_show(a.seed_from, p) if a.seed_from else None
            v = '1' if base is not None and sha(base) == h else h[:10]
            if v == '1':
                fresh.append(p)
            else:
                changed.append(p)
        elif ent.get('h') == h:
            v = ent.get('v') or h[:10]
        else:
            v = h[:10]
            changed.append(p)
        new[p] = {'v': v, 'h': h}
    body = json.dumps(new, ensure_ascii=False, indent=1, sort_keys=True) + '\n'
    if a.check:
        cur = open(OUT, encoding='utf-8').read() if os.path.exists(OUT) else ''
        if cur != body:
            print('data-ver.json is stale; run tools/gen-data-ver.py', file=sys.stderr)
            return 1
        print('data-ver.json up to date (%d files)' % len(new))
        return 0
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(body)
    print('data-ver.json: %d files, %d changed, %d seeded as v1' % (len(new), len(changed), len(fresh)))
    if changed:
        print('changed:', ', '.join(changed[:12]) + (' ...' if len(changed) > 12 else ''))
    return 0


if __name__ == '__main__':
    sys.exit(main())
