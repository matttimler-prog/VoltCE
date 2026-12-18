#!/usr/bin/env python3
"""blind.py split <batch.json> <outdir> [size]  -> chunks WITHOUT the key or explanation (for blind solvers)
blind.py compare <batch.json> <answers_dir> <out_clean.json> -> keeps only items whose blind answer equals the key
Answer files: JSON object {"<index in batch>": 0-3, ...} named chunk_N.answers.json"""
import json, sys, os, glob
def split(b, d, n=40):
    os.makedirs(d, exist_ok=True); items = json.load(open(b))
    for c in range(0, len(items), n):
        ch = {str(i): {'bank': items[i]['bank'], 'q': items[i]['q'], 'o': items[i]['o']} for i in range(c, min(c + n, len(items)))}
        json.dump(ch, open(f'{d}/chunk_{c // n}.json', 'w'), indent=0)
    print('chunks', (len(items) + n - 1) // n)
def compare(b, d, out):
    items = json.load(open(b)); ans = {}
    for f in glob.glob(d + '/chunk_*.answers.json'): ans.update(json.load(open(f)))
    keep = [it for i, it in enumerate(items) if str(i) in ans and int(ans[str(i)]) == int(it['a'])]
    miss = [i for i in range(len(items)) if str(i) not in ans]
    print('batch', len(items), 'agree', len(keep), 'disagree', len(items) - len(keep) - len(miss), 'unanswered', len(miss))
    json.dump(keep, open(out, 'w'), ensure_ascii=False)
if __name__ == '__main__':
    if sys.argv[1] == 'split': split(sys.argv[2], sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 40)
    else: compare(sys.argv[2], sys.argv[3], sys.argv[4])
