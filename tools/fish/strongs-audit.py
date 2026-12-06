#!/usr/bin/env python3
"""Which fish have a Hebrew/Greek Strong's number, and which do not (Ken, 6 Dec: every fish must behave the same, not only the original 24).
Same match the home page uses (index.html loadExtra): the fish word is found in its own verse's original-language word list, and fish/studies.json
adds the other language. Prints a summary and lists fish with NO number and fish with a number that has no entry in fish-lang/bible/deep/."""
import json, os, re, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = lambda *a: os.path.join(R, *a)
CJ = json.load(open(P('fish', 'catch.json'))); fish = CJ['fish']; USE = set(json.load(open(P('fish', 'series.json')))['use'])
ONLY_USE = '-use' in sys.argv
studies = json.load(open(P('fish', 'studies.json')))
deep = {}
def has_deep(n):
    m = re.match(r'([HG])0*(\d+)', n or '')
    if not m: return False
    f = P('fish-lang', 'bible', 'deep', '%s%d.json' % (m.group(1), int(m.group(2)) // 100))
    if f not in deep: deep[f] = json.load(open(f)) if os.path.exists(f) else {}
    return (m.group(1) + m.group(2)) in deep[f]
none, nodeep, both, one, ones = [], [], 0, 0, []
for fid, f in sorted(fish.items()):
    if ONLY_USE and fid not in USE: continue
    m = re.match(r'^(.+?)\s+(\d+):(\d+)', f.get('ref', ''))
    w = f['title'].lower(); base = re.sub(r'e$', '', w); nums = []
    if m:
        fn = P('fish-lang', 'bible', 'orig', m.group(1).replace(' ', '_') + '-' + m.group(2) + '.json'); kj = P('fish-lang', 'bible', 'kjv', m.group(1).replace(' ', '_') + '-' + m.group(2) + '.json')
        if os.path.exists(fn) and os.path.exists(kj):
            o = json.load(open(fn))['v'].get(m.group(3)); text = (json.load(open(kj)).get('t') or [''] * 200)[int(m.group(3)) - 1]
            if o and text:
                for j, t in enumerate(re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?", text)):
                    tl = t.lower()
                    if tl == w or (len(base) >= 3 and tl.startswith(base)):
                        i = o['a'][j] if j < len(o['a']) else None
                        if i is not None and i >= 0: nums.append(o['w'][i][3]); break
    sd = studies.get(w, {})
    for s in ('g', 'h'):
        if sd.get(s): nums.append(sd[s]['n'])
    nums = [n for n in nums if n]
    if not nums: none.append((fid, f['title'], f['ref']))
    else:
        (both.__class__, None)
        kinds = {n[0] for n in nums}
        if len(kinds) == 2: both += 1
        else: one += 1; ones.append((fid, f['title'], nums))
        if not any(has_deep(n) for n in nums): nodeep.append((fid, f['title'], nums))
print('fish', len(fish), '| both Hebrew and Greek', both, '| only one language', one, '| no number at all', len(none), '| number but no deep entry', len(nodeep))
if '-v' in sys.argv:
    print('ONLY ONE LANGUAGE:'); [print(' ', x) for x in ones]
    print('NO NUMBER:'); [print(' ', x) for x in none]
    print('NO DEEP ENTRY:'); [print(' ', x) for x in nodeep]
