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

Known traps (each of these reached the bank once; `node tests/banktest.js` must pass before the merge):
- Non-dwelling lighting: 2023 Table 220.42(A) values (office 1.3, retail 1.9, school 1.5, warehouse 1.2 VA/sq ft). The 125 percent is already included. The old Table 220.12 values (3.5, 3, 1/4) are 2017 and earlier: use them only with "Using the 2017 NEC" in the question and "eds":[2017].
- 2023 numbering in Article 220: 220.41 dwelling lighting, 220.42 non-dwelling lighting, 220.45 lighting demand, 220.46 show window and track, 220.47 receptacle demand. Hospitals left the lighting demand table in 2020; hotels are 60/50/35 percent.
- 220.53 (75 percent) only counts appliances of 1/4 hp or 500 W and up.
- 230.71: six disconnects in one enclosure ended with the 2017 edition.
- 240.21(C): no 240.4(B) next-size-up for transformer secondary conductors.
- Chapter 9 Table 5: THW is 14 AWG 0.0139, 12 AWG 0.0181, 10 AWG 0.0243, 8 AWG 0.0437 in². The larger 0.0209, 0.0260, 0.0333, 0.0556 are RHW. `tests/filltab.js` holds Tables 4 and 5 and solves fill questions: take areas from it.
- Section moves: 310.12 (83 percent dwelling rule) and Table 310.16 date from the 2020 edition; the insulation table is Table 310.4(1) in 2023.
- Rigid metal conduit, 40 percent areas: 3/4 0.220, 1 0.355, 1-1/4 0.610, 1-1/2 0.829, 2 1.363, 2-1/2 1.946, 3 3.000, 3-1/2 4.004, 4 5.153. Table 1 Note 7: same-size conductors, a decimal of 0.8 or more rounds up.
