"""Regenerates vercel.json, sitemap.xml and robots.txt from the pages defined in index.html.
Run after adding a state: python3 build_routes.py"""
import re, json, os, sys, html as _h
h = open('index.html').read()
slugify = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
import subprocess
TRACKED = set(subprocess.run(['git', 'ls-files'], capture_output=True, text=True).stdout.split()) if os.path.isdir('.git') else set()
slugs = ['courses', 'states', 'pricing', 'circuit-lab', 'ladder-logic', 'service-panel-builder', 'nec-220-load-calculator', 'practice-quizzes', 'study-tools', 'free-exam-prep', 'flashcards', 'code-articles', 'load-calculation-practice', 'electrical-theory', 'nec-edition-changes', 'master-electrician-prep', 'code-cycles', 'my-progress', 'keyword-index-drill', 'support', 'feedback', 'privacy', 'terms', 'refunds', 'electrical-component-explorer', 'run-ladder-logic-on-a-plc', 'whats-new', 'test-taking-process', 'business-builder', 'apparel', 'private-session', 'daily-challenge', 'my-skills', 'leaderboards', 'study-pdfs', 'calculators', 'pro', 'bootcamp', 'teams', 'sponsor', 'course', 'wisconsin', 'florida-contractor']
for m in re.finditer(r"^  (\w+): \{ name: ['\"]([^'\"]+)['\"], ed: '", h, re.M):
    s = slugify(m.group(2))
    if s not in slugs: slugs.append(s)
for s in slugs:
    assert s not in TRACKED and s + '.html' not in TRACKED, s
alt = '|'.join(slugs)
HEAD = [
    {"source": "/(.*)", "headers": [
        {"key": "X-Content-Type-Options", "value": "nosniff"},
        {"key": "Referrer-Policy", "value": "strict-origin-when-cross-origin"},
        {"key": "X-Frame-Options", "value": "SAMEORIGIN"}]},
    {"source": "/sw.js", "headers": [{"key": "Cache-Control", "value": "no-cache, no-store, must-revalidate"}, {"key": "Service-Worker-Allowed", "value": "/"}]},
    {"source": "/manifest.webmanifest", "headers": [{"key": "Content-Type", "value": "application/manifest+json"}, {"key": "Cache-Control", "value": "public, max-age=3600"}]}]
cfg = {"functions": {"api/dl.js": {"includeFiles": "private-files/**"}}, "cleanUrls": True, "trailingSlash": False, "buildCommand": "python3 build_routes.py --pages",
       "headers": HEAD, "rewrites": [{"source": "/(" + alt + ")", "destination": "/index.html"}, {"source": "/course/:slug", "destination": "/index.html"}, {"source": "/s/:token", "destination": "/api/s?t=:token"}]}
json.dump(cfg, open('vercel.json', 'w'), indent=2); open('vercel.json', 'a').write('\n')
urls = ['https://voltceu.com/'] + ['https://voltceu.com/' + s for s in slugs]
open('sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join('  <url><loc>%s</loc></url>\n' % u for u in urls) + '</urlset>\n')
open('robots.txt', 'w').write('User-agent: *\nAllow: /\nSitemap: https://voltceu.com/sitemap.xml\n')
print(len(slugs), 'routes')

# ---- static copy of index.html per address, with its own title, description, canonical, social tags and plain-text content ----
if '--pages' in sys.argv:
    E = _h.escape
    cfgs = {}
    for m in re.finditer(r"^  (\w+): \{ name: ['\"]([^'\"]+)['\"], ed: '([^']*)'(.*)$", h, re.M):
        nm = re.search(r'note: "([^"]*)"', m.group(4))
        cfgs[slugify(m.group(2))] = (m.group(2), m.group(3), nm.group(1) if nm else '')
    _m = h[h.index('const ROUTE_META = {'):]; _m = _m[:_m.index('\n')]
    _r = h[h.index("Object.assign(r, { study:"):]; _r = dict(re.findall(r"(\w+): '([^']+)'", _r[:_r.index('\n')]))
    meta_pages = {_r[k]: (t + ' | VoltCE', d) for k, t, d in re.findall(r"(\w+): \['([^']*)', '([^']*)'\]", _m)}
    other = {'practice-quizzes': ('Free electrician practice quizzes by topic | VoltCE', 'Free ten-question electrician practice quizzes by NEC article, load calculations, theory and master prep, with an explanation for every answer.'),
             'circuit-lab': ('Circuit Lab: build and simulate electrical circuits | VoltCE', 'Free circuit constructor for motors, transformers and control circuits. Wire it right and watch it run, wire it wrong and watch it fail. Export a wiring diagram.'),
             'ladder-logic': ('Ladder logic editor and simulator | VoltCE', 'Free ladder logic editor with a live PLC simulation. Build rungs with contacts, coils, timers and counters, then export Structured Text.'),
             'calculators': ('Electrical calculators: service size, generator sizing and solar | VoltCE', 'Free electrician calculators: service size and conductor, generator sizing with motor starting, and solar array, string voltage and backfeed checks.'),
             'nec-220-load-calculator': ('NEC 220 load calculation lab | VoltCE', 'Free NEC 220 load calculation lab for houses, offices, stores, schools, hospitals, hotels, warehouses and multi-family buildings, with the code section beside every step.'),
             'electrical-component-explorer': ('Electrical component explorer: transformers, motors, resistors, capacitors and more | VoltCE', 'Free interactive lab that takes electrical components apart: labeled exploded illustrations, live formulas, guided walkthroughs and field tips for resistors, capacitors, transformers, motors, transistors, relays and breakers.'),
             'run-ladder-logic-on-a-plc': ('Run ladder logic on a real PLC with OpenPLC | VoltCE', 'Export your ladder program as an OpenPLC project and run it on a Raspberry Pi: install, upload, wire the inputs and outputs, and common problems.'),
             'whats-new': ("What's new on VoltCE", 'Recent additions to VoltCE: new labs, study tools, reminders and the installable app.'),
             'service-panel-builder': ('Service and panel builder | VoltCE', 'Free electrical service and panel builder: size breakers and wire, check voltage drop and fault current, and learn how services and distribution work.'),
             'daily-challenge': ('Daily electrician quiz challenge and leaderboard | VoltCE', 'Five free electrician exam questions every day. Score points, climb the monthly leaderboard and win free VoltCE study materials.'),
             'leaderboards': ('Electrician quiz leaderboards: most answered and best percentage | VoltCE', 'Daily, weekly, monthly and yearly leaderboards for electrician exam practice: most questions answered and best percentage. Free account to join.'),
             'privacy': ('Privacy policy | VoltCE', 'What VoltCE collects, why, and how to have it removed.'),
             'terms': ('Terms of use | VoltCE', 'The terms for using VoltCE and buying from it.'),
             'refunds': ('Refund policy | VoltCE', 'Refund rules for VoltCE courses, downloads, plans and sessions.'),
             'study-pdfs': ('Printable electrician exam flashcards and study guides | VoltCE', 'Printable PDF flashcards for the journeyman and master electrician exams: major NEC articles, formulas, 100-question decks and a pocket code finder. Buy once, print at home.'),
             'pro': ('VoltCE Pro: a personal weekly electrician exam study plan | VoltCE', 'Pro is $6.99 a month: a weekly plan built from your own results, accuracy trends, a missed-question review queue and an exam countdown. Free study tools stay free.'),
             'bootcamp': ('30-day electrician exam bootcamp: a daily study path | VoltCE', 'A one-time $29.99 30-day study path with daily checklists, progress tracking and a completion report. No subscription.'),
             'teams': ('Electrician exam prep for contractors and crews: team plans | VoltCE', 'Team plans for contractors: assign study work with due dates, see completion and accuracy, and export it. Plans from $99 a month for 10 people.'),
             'sponsor': ('Sponsor the VoltCE daily electrician challenge | VoltCE', 'A clearly labeled sponsored placement beside the daily electrician exam challenge, with aggregate views and clicks only.'),
             'my-skills': ('My skills: find and train your weak spots | VoltCE', 'See your electrician exam strengths and weak spots on a graph, drill the topics you miss most, and get a step-by-step study plan.'),
             'private-session': ('One-on-one electrician exam and code help: 15 or 30 minute sessions | VoltCE', 'Book a private session with a master electrician: exam strategy, code questions and load calculations. $50 for 15 minutes or $100 for 30 minutes, by video, phone or in person.'),
             'business-builder': ('How to start an electrical contracting business: Electrical Business Builder | VoltCE', 'Free step-by-step guide to starting an electrical contracting business: CPA first, EIN, LLC, contractor license, insurance, bonding and first customers. Deep dives on pricing, getting paid and growth for $5.'),
             'apparel': ('VoltCE apparel: electrician shirts and gear | VoltCE', 'Original electrician apparel designs: funny electrical shirts, VoltCE designs and formula designs like Ohm law.'),
             'test-taking-process': ('Test-taking process for the journeyman and master electrician exam | VoltCE', 'A free test-taking process: memorize the major NEC articles, master the keyword index, then work the exam in three passes and track what you are certain of.'),
             'course': ('Verify a VoltCE certificate', 'Check a VoltCE continuing education certificate number.'),
             'courses': ('Electrician continuing education courses | VoltCE', 'Online electrician continuing education courses from VoltCE.'),
             'states': ('Electrician exam prep by state | VoltCE', 'Pick your state for free electrician exam prep, license links and continuing education hours.'),
             'pricing': ('Pricing | VoltCE', 'VoltCE pricing for electrician continuing education courses.'),
             'wisconsin': ('Free Wisconsin Electrician Practice Test (2023 NEC): Journeyman and Master | VoltCE', 'Free Wisconsin journeyman and master electrician practice test: 2023 NEC code questions, Wisconsin SPS 316 amendments, flashcards and a keyword index. No account needed.'),
             'florida-contractor': ('Free Florida Electrical Contractor Practice Test: Business and Technical | VoltCE', 'Free Florida unlimited electrical contractor exam practice: business and finance questions plus technical and safety questions, with worked examples. No account needed.')}
    links = open('state-links.js').read(); links = json.loads(links[links.index('=') + 1:].rstrip().rstrip(';'))
    names = {slugify(v[0]): v[0] for v in cfgs.values()}
    allnav = ''.join('<a href="/%s">%s</a> ' % (k, E(v[0])) for k, v in sorted(cfgs.items()))
    img = 'https://voltceu.com/brand/icon-512.png'
    for slug in slugs:
        if slug in cfgs:
            name, ed, note = cfgs[slug]
            t = 'Free %s Electrician Practice Test%s: Journeyman and Master | VoltCE' % (name, ' (%s)' % ed if ed else '')
            d = 'Free %s journeyman and master electrician practice test: hundreds of %s code questions, state rules questions, flashcards and a keyword index. No account needed. Study practice by VoltCE, not official exam questions.' % (name, ed or 'NEC')
            body = '<h1>%s electrician exam prep</h1>' % E(name) + ('<p>%s</p>' % E(note) if note else '')
            L = links.get(name) or []
            if L: body += '<h2>Licensing and exam links</h2><ul>' + ''.join('<li><a href="%s">%s</a> (%s)</li>' % (E(x['url']), E(x['title']), E(x['category'])) for x in L[:12]) + '</ul>'
        else:
            t, d = (other.get(slug) or meta_pages[slug])
            body = '<h1>%s</h1><p>%s</p>' % (E(t.split(' | ')[0]), E(d))
        url = 'https://voltceu.com/' + slug
        ld = json.dumps({"@context": "https://schema.org", "@type": "WebPage", "name": t, "description": d, "url": url,
                         "isPartOf": {"@type": "WebSite", "name": "VoltCE", "url": "https://voltceu.com/"}})
        tags = ('<link rel="canonical" href="%s">\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="VoltCE">\n'
                '<meta property="og:title" content="%s">\n<meta property="og:description" content="%s">\n<meta property="og:url" content="%s">\n<meta property="og:image" content="%s">\n'
                '<meta name="twitter:card" content="summary">\n<script type="application/ld+json">%s</script>\n') % (url, E(t), E(d), url, img, ld.replace('</', '<\\/'))
        out = h
        out = re.sub(r'<title>.*?</title>', lambda m: '<title>%s</title>' % E(t), out, count=1, flags=re.S)
        out = re.sub(r'(<meta name="description" content=")[^"]*"', lambda m: m.group(1) + E(d) + '"', out, count=1)
        out = out.replace('<link rel="canonical" href="https://voltceu.com/">\n', tags, 1)
        out = re.sub(r'(<body[^>]*>)', lambda m: m.group(1) + '<noscript><div style="padding:16px">%s<p>%s</p></div></noscript>' % (body, allnav), out, count=1)
        open(slug + '.html', 'w').write(out)
    # one real page per course, so /course/<slug> is served as a file and does not depend on a rewrite
    os.makedirs('course', exist_ok=True)
    for f in sorted(os.listdir('courses')):
        if not f.endswith('.js'): continue
        cs = f[:-3]; src = open('courses/' + f).read()
        tm = re.search(r'"title":"([^"]+)"', src); hm = re.search(r'"hours":(\d+)', src)
        ct = tm.group(1) if tm else cs; chh = hm.group(1) if hm else ''
        t = '%s | %s-hour online course | VoltCE' % (ct, chh) if chh else '%s | VoltCE' % ct
        d = '%s: a timed, interactive online continuing education course with module quizzes and a certificate. Credit depends on state board approval.' % ct
        url = 'https://voltceu.com/course/' + cs
        out = h
        out = re.sub(r'<title>.*?</title>', lambda m: '<title>%s</title>' % E(t), out, count=1, flags=re.S)
        out = re.sub(r'(<meta name="description" content=")[^"]*"', lambda m: m.group(1) + E(d) + '"', out, count=1)
        out = out.replace('<link rel="canonical" href="https://voltceu.com/">\n', '<link rel="canonical" href="%s">\n<meta property="og:title" content="%s">\n<meta property="og:description" content="%s">\n<meta property="og:url" content="%s">\n' % (url, E(t), E(d), url), 1)
        out = re.sub(r'(<body[^>]*>)', lambda m: m.group(1) + '<noscript><div style="padding:16px"><h1>%s</h1><p>%s</p></div></noscript>' % (E(ct), E(d)), out, count=1)
        open('course/' + cs + '.html', 'w').write(out)
    print('wrote', len([x for x in os.listdir('course')]), 'course pages')
    # reviewer access page for state board staff (not in the sitemap, noindex)
    SUB = ['wisconsin-2023-nec-transition', 'nec-2023-code-update', 'grounding-bonding-nec2023', 'ev-solar-storage-nec2023', 'health-care-hazardous-locations-nec2023']
    rows = []
    for f in sorted(os.listdir('courses')):
        if not f.endswith('.js'): continue
        cs = f[:-3]; src = open('courses/' + f).read()
        tm = re.search(r'"title":"([^"]+)"', src); hm = re.search(r'"hours":([\d.]+)', src)
        rows.append((cs, tm.group(1) if tm else cs, hm.group(1) if hm else '', cs in SUB))
    rows.sort(key=lambda r: (not r[3], r[1]))
    def rr(r):
        return '<tr><td>%s%s</td><td>%s</td><td><a href="/course/%s?review=open">Open</a></td><td><a href="/course/%s?review=timed">Timed</a></td></tr>' % (E(r[1]), ' <b>(submitted to DSPS)</b>' if r[3] else '', r[2], r[0], r[0])
    open('review.html', 'w').write('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Reviewer access | VoltCE</title><style>body{font:16px/1.5 system-ui,Arial,sans-serif;max-width:860px;margin:32px auto;padding:0 16px;color:#16202e}h1{margin:0 0 6px}table{border-collapse:collapse;width:100%%;margin:14px 0}td,th{border-bottom:1px solid #d9dee6;padding:8px;text-align:left}th{font-size:14px}a{color:#0b5cad;font-weight:600}.n{background:#eef4fb;border-radius:10px;padding:12px 14px}</style></head><body><h1>VoltCE reviewer access</h1><p>For Wisconsin DSPS course reviewers. No account or license number is needed, no certificate is issued and nothing is recorded.</p><div class="n"><p><b>Open</b>: every module unlocked, no lesson timers, no still-here checks. Move through lessons and quizzes in any order.</p><p><b>Timed</b>: lesson timers, module minimum times and still-here checks run exactly as they do for a learner, so you see the real timeline.</p></div><table><thead><tr><th>Course</th><th>Hours</th><th>Open</th><th>Timed</th></tr></thead><tbody>' + ''.join(rr(r) for r in rows) + '</tbody></table><p>Questions: help@voltceu.com</p></body></html>\n')
    print('wrote review.html')
    open('.gitignore', 'w').write('# generated by build_routes.py --pages at deploy\ncourse/\n' + ''.join(x + '.html\n' for x in slugs))
    print('wrote', len(slugs), 'pages')
