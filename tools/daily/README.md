# Daily question drop (VoltCE core bank)

Goal: grow the shared core bank (code, calc, theory, master, cycle files; unique questions). Phase 1 took it from 6,695 to 10,010 (done). Phase 2 (from 2026-12-26) targets 15,000 at 1,000 a day (see plan.json phase2_days).

Each run:
1. `git pull`, then read plan.json. 
2. Write the batch to /tmp/batch.json: 500 code + 300 calc + 200 theory in the schema below. Spread difficulty d 1/2/3 about 30/45/25 percent. Today's focus = first phase2_days entry not yet logged in log.md.
3. Dry run: `python3 tools/daily/merge_batch.py /tmp/batch.json --dry` and fix rejects.
4. Blind check: `python3 tools/daily/blind.py split /tmp/batch.json /tmp/chunks 40`. Every chunk goes to a separate solver (fresh context, no key, no explanation) that answers each question and writes chunk_N.answers.json `{"<idx>": 0-3}`. Calc questions must be computed with Python, not estimated. Then `python3 tools/daily/blind.py compare /tmp/batch.json /tmp/chunks /tmp/clean.json`. Only agreeing questions survive.
5. Merge: `python3 tools/daily/merge_batch.py /tmp/clean.json`. Check the JS files still parse (`node -e` JSON parse of each bank). Run `python3 build_routes.py --pages` is NOT needed.
6. Append a line to tools/daily/log.md (date, accepted count, rejects, disagreements, core total). Commit on a branch, open a PR, merge, confirm commit status is success.

Schema: `{"bank":"code|calc|theory","cat":"Art. 430 Motors, Motor Circuits and Controllers" (code) or an existing category name (calc/theory),"d":1-3,"q":"...","o":["a","b","c","d"],"a":0-3,"e":"explanation (why right, why the tempting wrong answer is wrong)","r":"NEC 430.32(A)(1)","eds":[2023]}`

Rules for the writer:
- NEC 2023 edition. Add "eds":[2023] to code questions unless the rule is unchanged in 2020 and 2026 too. If unsure which edition, leave the question out.
- One unambiguous right answer, four plausible options of similar length, no "all/none of the above", no "option B" references.
- Cite the section. If you cannot cite a section, do not write the question.
- Calc questions: show the worked steps in `e` and compute the numbers with Python before writing the key.
- Never copy NEC text verbatim (copyright). Paraphrase.
- Nothing about the NEC table values you are not sure of. Skip rather than guess.
