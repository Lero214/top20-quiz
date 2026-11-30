/*
 * Checks a questions file before you use it (for example before pasting it into Render).
 *   npm run check -- path/to/questions.txt          summary + warnings
 *   npm run check -- path/to/questions.txt 3 Kina   which place does "Kina" get in question 3?
 */
const fs = require('fs');
const path = require('path');
const { parseQuiz, matchAnswer } = require('../match');

const file = process.argv[2] || path.join(__dirname, '..', 'questions.txt');
const { questions, intro } = parseQuiz(fs.readFileSync(file, 'utf8'));
let warnings = 0;
const warn = (msg) => { warnings++; console.log('  ! ' + msg); };

if (process.argv[3]) {
  const q = questions[Number(process.argv[3]) - 1];
  if (!q) { console.log('No question ' + process.argv[3]); process.exit(1); }
  for (const text of process.argv.slice(4)) {
    const m = matchAnswer(text, q.answers);
    const a = m.rank && q.answers[m.rank - 1];
    console.log(`"${text}" -> ${a ? `${a.label}. ${a.name.da} (${a.points} points)${m.fuzzy ? ' [check?]' : ''}` : 'not on the list (0 points)'}`);
  }
  process.exit(0);
}

console.log(`${file}\n${questions.length} questions, general host notes: ${intro.da.length} DA / ${intro.en.length} EN\n`);
questions.forEach((q, i) => {
  const max = Math.max(...q.answers.map((a) => a.points));
  console.log(`${i + 1}. ${q.category.da}\n   EN: ${q.category.en}`);
  console.log(`   ${q.answers.length} answers, top score ${max}, notes ${q.notes.da.length} DA / ${q.notes.en.length} EN`);
  if (q.category.en === q.category.da) warn('no English question (#EN line)');
  if (q.answers.length > 20) warn('more than 20 answers');
  if (q.notes.da.length !== q.notes.en.length) warn('Danish and English notes differ in number');
  const seen = new Map();
  q.answers.forEach((a) => a.keys.forEach((k) => {
    if (seen.has(k) && seen.get(k) !== a.label) warn(`"${k}" is accepted for both ${seen.get(k)} and ${a.label} (the first one wins)`);
    else seen.set(k, a.label);
  }));
  const ties = q.answers.filter((a) => a.label.includes('–')).map((a) => `${a.label} ${a.name.da}`);
  if (ties.length) console.log(`   shared places: ${ties.join(', ')}`);
});
console.log(warnings ? `\n${warnings} warning(s)` : '\nNo problems found.');
