/* VoltCE Exam Bootcamp: the 30-day path. Each task can open a real study tool (go = key handled in paid.js). */
window.BOOTCAMP = (function () {
  function d(t, p, tasks) { return { t: t, p: p, tasks: tasks } }
  var A = 'Baseline and book navigation', B = 'Theory', C = 'Calculations', D = 'Weak areas', E = 'Mock exams and review'
  return {
    phases: [{ n: A, from: 1, to: 5 }, { n: B, from: 6, to: 12 }, { n: C, from: 13, to: 20 }, { n: D, from: 21, to: 26 }, { n: E, from: 27, to: 30 }],
    days: [
      d('Take your baseline', A, [['Play today\u2019s five and note your score', 'five'], ['Open My skills and write down your lowest area', 'skills'], ['Write your exam date and code edition on a sticky note', '']]),
      d('How the NEC is organized', A, [['Skim chapters 1 to 9 and the Annexes: what each one is for', ''], ['Learn the major articles with the flashcards (10 cards)', 'fc'], ['Tab the front of your code book: Articles 90, 100, 110', '']]),
      d('Find anything in the book', A, [['Run the index drill for 15 minutes', 'idx'], ['Look up five terms you do not know using the index only', ''], ['Note which lookups took longest', '']]),
      d('Test-taking process', A, [['Read the test-taking process and pick your pass order', 'proc'], ['Mark your book with tabs and highlights the way the process says', ''], ['Practice one timed set using the three-pass method', 'pq']]),
      d('Timed baseline quiz', A, [['Take a mixed practice quiz', 'pq'], ['Review every miss and write the article number next to it', ''], ['Check My skills: did your lowest area change?', 'skills']]),
      d('Ohm\u2019s law and power', B, [['Work the theory problems on Ohm\u2019s law and power', 'theory'], ['Explain P = I\u00b2R to yourself without notes', ''], ['Redo the three you missed', 'theory']]),
      d('Series and parallel circuits', B, [['Theory set: series and parallel resistance', 'theory'], ['Draw one of each and label the currents and voltages', ''], ['Check one answer against the worked solution', '']]),
      d('AC, reactance and power factor', B, [['Theory set: AC circuits, impedance and power factor', 'theory'], ['Write the three power formulas (real, reactive, apparent)', ''], ['Take today\u2019s five', 'five']]),
      d('Three-phase basics', B, [['Theory set: three-phase voltage, current and power', 'theory'], ['Practice wye versus delta line and phase values', ''], ['Flashcards: article names (10 cards)', 'fc']]),
      d('Motors and transformers', B, [['Parts explorer: motors and transformers', 'parts'], ['Theory set on motors and transformers', 'theory'], ['Write the transformer turns ratio rule', '']]),
      d('Grounding and bonding theory', B, [['Theory set on grounding versus bonding', 'theory'], ['Code articles drill: Article 250', 'code'], ['Explain the effective ground-fault current path out loud', '']]),
      d('Theory check', B, [['Take a theory practice quiz', 'pq'], ['Review misses and rework the math', ''], ['Look at My skills theory score', 'skills']]),
      d('Conductor ampacity', C, [['Calculation set: ampacity and temperature correction', 'calc'], ['Find Table 310.16 and the adjustment factors in your book', ''], ['Redo any you missed', 'calc']]),
      d('Voltage drop', C, [['Calculation set: voltage drop', 'calc'], ['Write the single-phase and three-phase formulas', ''], ['Take today\u2019s five', 'five']]),
      d('Box and conduit fill', C, [['Calculation set: box fill and conduit fill', 'calc'], ['Find Chapter 9 tables and Annex C in your book', ''], ['Time yourself on one conduit fill', '']]),
      d('Dwelling and service loads', C, [['Run the NEC 220 load calculator on a house', 'n220'], ['Do one by hand and compare', ''], ['Calculation set: service and feeder sizing', 'calc']]),
      d('Motor calculations', C, [['Calculation set: motor conductors and protection', 'calc'], ['Find Article 430 tables in your book', ''], ['Flashcards: Article 430 (10 cards)', 'fc']]),
      d('Transformer calculations', C, [['Calculation set: transformer sizing and protection', 'calc'], ['Find Article 450 in your book', ''], ['Redo any you missed', 'calc']]),
      d('Mixed calculations', C, [['Take a timed mixed calculation quiz', 'pq'], ['Rework every miss on paper', ''], ['Take today\u2019s five', 'five']]),
      d('Timed calculation set', C, [['Take a timed calculation quiz and keep the clock honest', 'pq'], ['Compare your time per question to day 13', ''], ['Check My skills calculations score', 'skills']]),
      d('Drill your weakest area', D, [['Open Train my weak spots and run a drill', 'train'], ['Write the three articles you missed most', ''], ['Flashcards for those articles', 'fc']]),
      d('Drill your second weakest area', D, [['Open Train my weak spots and run a drill', 'train'], ['Find each missed topic in the book and tab it', ''], ['Take today\u2019s five', 'five']]),
      d('Code articles you keep missing', D, [['Code articles drill', 'code'], ['Index drill on the same topics', 'idx'], ['Re-read the explanations for every miss', '']]),
      d('Cards for your weak articles', D, [['Flashcards: multiple choice mode on your weak articles', 'fc'], ['Switch to type-the-answer mode for ten cards', 'fc'], ['Note any card you still miss', '']]),
      d('Re-baseline', D, [['Take a mixed practice quiz', 'pq'], ['Compare My skills to day 1', 'skills'], ['Pick the two areas to finish with', '']]),
      d('Final weak-area pass', D, [['Train my weak spots, one more full drill', 'train'], ['Rework every math miss on paper', ''], ['Flashcards: formulas and theory', 'fc']]),
      d('Mock exam 1', E, [['Take a full-length timed mock using your three-pass order', 'pq'], ['Do not look anything up that you would not have in the exam', ''], ['Write down your score and time', '']]),
      d('Review mock exam 1', E, [['Review every miss and find the article in your book', ''], ['Run a weak-spot drill on your worst area', 'train'], ['Take today\u2019s five', 'five']]),
      d('Mock exam 2', E, [['Take a second full-length timed mock', 'pq'], ['Compare score and time to mock 1', ''], ['Note the two topics still costing you points', '']]),
      d('Final review and rest', E, [['Review your tabbed book and your miss list', ''], ['Flashcards: quick pass on your weakest articles', 'fc'], ['Pack your ID, pencils and approved calculator. Rest.', '']])
    ]
  }
})()
