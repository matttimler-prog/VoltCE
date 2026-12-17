#!/usr/bin/env python3
"""Validate a batch of new questions and merge it into the shared core banks.

usage: python3 tools/daily/merge_batch.py <batch.json> [--dry]

batch.json = list of {bank: code|calc|theory, cat, d (1-3), q, o:[4], a:0-3, e, r}
  code  -> code-bank.js   (field ar = article heading, eds = [2023])
  calc  -> calc-bank.js   (field c = category)
  theory-> theory-bank.js (field c = category)
Rejects (never merged): bad shape, duplicates of any core-bank question, 'option B' style
references, all/none-of-the-above, answer text repeated across options. Answer positions are
re-shuffled so the key is not biased.
"""
import json, re, sys, random, os, collections
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FILES = {'code': ('code-bank.js', 'window.CODE_BANK'), 'calc': ('calc-bank.js', 'window.CALC_BANK'),
         'theory': ('theory-bank.js', 'window.THEORY_BANK')}
CORE = ['code', 'calc', 'theory', 'master', 'cycle']

def load(name):
    s = open(os.path.join(ROOT, name), encoding='utf8').read()
    m = re.match(r'^(window\.\w+)=(\[.*\]);?\s*$', s, re.S)
    return m.group(1), json.loads(m.group(2))

def norm(t):
    return re.sub(r'[^a-z0-9]', '', t.lower())

def main():
    path, dry = sys.argv[1], '--dry' in sys.argv
    batch = json.load(open(path, encoding='utf8'))
    banks, seen = {}, set()
    for k in CORE:
        fn = k + '-bank.js'
        var, arr = load(fn)
        if k in FILES: banks[k] = (var, arr)
        for x in arr: seen.add(norm(x['q']))
    ars = {x['ar'] for x in banks['code'][1]}
    ar_by_num = {}
    for a in ars:
        m = re.match(r'Art\. (\d+)', a)
        if m: ar_by_num.setdefault(m.group(1), a)
    rnd = random.Random(sum(map(ord, os.path.basename(path))))
    bad_ref = re.compile(r'\b(option|choice|answer)\s+[a-d]\b|\b(all|none|both)\s+of\s+(the\s+)?(above|these)\b|\bboth\s+[a-d]\s+and\s+[a-d]\b', re.I)
    ok, rej = [], collections.Counter()
    for it in batch:
        try:
            bank = it['bank']; assert bank in FILES, 'bank'
            q = it['q'].strip(); o = [x.strip() for x in it['o']]; a = int(it['a']); e = it['e'].strip()
            assert len(o) == 4 and all(o) and len({norm(x) for x in o}) == 4, 'options'
            assert 0 <= a <= 3, 'key'
            assert len(q) >= 25 and len(e) >= 40, 'short'
            assert it.get('d') in (1, 2, 3), 'difficulty'
            assert it.get('cat') and it.get('r'), 'cat/ref'
            assert not bad_ref.search(q + ' ' + e + ' ' + ' '.join(o)), 'option-ref'
            k = norm(q); assert k not in seen, 'duplicate'
        except AssertionError as ex:
            rej[str(ex)] += 1; continue
        except Exception:
            rej['shape'] += 1; continue
        seen.add(k)
        right = o[a]; rnd.shuffle(o); a = o.index(right)
        cat = it['cat'].strip()
        if bank == 'code':
            m = re.match(r'Art\. (\d+)', cat)
            if cat not in ars and m and m.group(1) in ar_by_num: cat = ar_by_num[m.group(1)]
            rec = {'ar': cat, 'd': it['d'], 'q': q, 'o': o, 'a': a, 'e': e, 'r': it['r'].strip(), 'eds': it.get('eds') or [2023]}
        else:
            rec = {'c': cat, 'd': it['d'], 'q': q, 'o': o, 'a': a, 'e': e, 'r': it['r'].strip()}
        ok.append((bank, rec))
    by = collections.Counter(b for b, _ in ok)
    print('batch', len(batch), 'accepted', len(ok), dict(by), 'rejected', dict(rej))
    if dry: return
    for bank, (fn, _) in FILES.items():
        var, arr = banks[bank]
        arr.extend(r for b, r in ok if b == bank)
        open(os.path.join(ROOT, fn), 'w', encoding='utf8').write(var + '=' + json.dumps(arr, ensure_ascii=False, separators=(',', ':')) + ';')
    tot = len(seen)
    print('core unique questions now', tot)

if __name__ == '__main__':
    main()
