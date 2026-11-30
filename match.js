'use strict';
/*
 * Reads the questions file and matches typed answers to the list.
 *
 * File format (one question):
 *   # Danish question                 the category shown on screen (Danish, the default language)
 *   #EN English question              optional English version
 *   > Danish note for the host        optional, only the host sees notes
 *   >EN English note for the host
 *   1. Kalium = Potassium | K
 *      Danish name = English name, then extra accepted spellings after |
 *   11-12. Jordbær = Strawberry       shared place: every answer in the range scores the highest number (12)
 *   ... | ~jordbær                    ~ = also accept any answer that contains this word ("friske jordbær")
 * Notes before the first question are general notes (shown to the host in the lobby and at the end).
 * A question can have fewer than 20 answers (for example a top 18): points still follow the place.
 */

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/ß/g, 'ss').replace(/œ/g, 'oe')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/^(the|a|an|en|et|den|det|de) /, '');
}

function parseQuiz(text) {
  const questions = [];
  const intro = { da: [], en: [] };
  let cur = null;
  for (const raw of String(text).replace(/^﻿/, '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('//')) continue;
    let m;
    if ((m = line.match(/^#EN[:\s]\s*(.*)$/))) {
      if (cur) cur.category.en = m[1].trim();
      continue;
    }
    if (line.startsWith('#')) {
      cur = { category: { da: line.replace(/^#+\s*/, '').trim(), en: '' }, notes: { da: [], en: [] }, answers: [] };
      questions.push(cur);
      continue;
    }
    if ((m = line.match(/^>EN[:\s]\s*(.*)$/))) {
      (cur ? cur.notes : intro).en.push(m[1].trim());
      continue;
    }
    if (line.startsWith('>')) {
      (cur ? cur.notes : intro).da.push(line.replace(/^>\s*/, '').trim());
      continue;
    }
    if (!cur) continue;
    // "11-12. Jordbær = Strawberry"  /  "1. Kalium = Potassium | K"
    const pm = line.match(/^(\d+)(?:\s*[-–]\s*(\d+))?\s*[.):-]\s*/);
    const parts = (pm ? line.slice(pm[0].length) : line).split('|').map((s) => s.trim()).filter(Boolean);
    if (!parts.length) continue;
    const [da, en] = parts[0].split(/\s+=\s+/).map((s) => s.trim());
    const place = cur.answers.length + 1;
    const range = pm && pm[2] ? [Number(pm[1]), Number(pm[2])] : null;
    const keys = [];
    const contains = [];
    [da, en, ...parts.slice(1)].forEach((k) => {
      if (!k) return;
      if (k.startsWith('~')) contains.push(norm(k.slice(1)).replace(/ /g, ''));
      else keys.push(norm(k));
    });
    cur.answers.push({
      name: { da, en: en || da },
      label: range ? `${range[0]}–${range[1]}` : String(place),
      points: range ? range[1] : place,
      keys: [...new Set(keys.filter(Boolean))],
      contains: [...new Set(contains.filter(Boolean))],
    });
  }
  const list = questions.filter((q) => q.category.da && q.answers.length);
  list.forEach((q) => { if (!q.category.en) q.category.en = q.category.da; });
  return { questions: list, intro };
}

const parseQuestions = (text) => parseQuiz(text).questions;

/* ------------------------------------------------------------------ */
/* Answer matching: exact (with aliases), then small typos,            */
/* then "contains" words (~ keys). Returns the place on the list.       */
/* ------------------------------------------------------------------ */

function lev(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

// Short words must be exact (Iran vs Iraq), longer ones may have 1-2 typos (Rusia -> Russia).
const allowedTypos = (len) => (len >= 10 ? 2 : len >= 5 ? 1 : 0);
const digits = (s) => s.replace(/\D/g, '');

function matchAnswer(text, answers) {
  const t = norm(text);
  if (!t) return { rank: null, fuzzy: false };
  for (let i = 0; i < answers.length; i++) {
    if (answers[i].keys.includes(t)) return { rank: i + 1, fuzzy: false };
  }
  const tn = t.replace(/ /g, '');
  let best = null;
  let bestD = Infinity;
  let ambiguous = false;
  answers.forEach((a, i) => {
    let d = Infinity;
    for (const k of a.keys) {
      const kn = k.replace(/ /g, '');
      if (kn === tn) { d = 0; break; }
      if (kn[0] !== tn[0]) continue;
      if (digits(kn) !== digits(tn)) continue; // numbers must be exact (iPhone 15 is not iPhone 16)
      const max = allowedTypos(Math.min(kn.length, tn.length));
      if (!max || Math.abs(kn.length - tn.length) > max) continue;
      const dd = lev(kn, tn);
      if (dd <= max && dd < d) d = dd;
    }
    if (d === Infinity) return;
    if (d < bestD) { bestD = d; best = i; ambiguous = false; }
    else if (d === bestD) ambiguous = true;
  });
  if (best !== null && !ambiguous) return { rank: best + 1, fuzzy: bestD > 0 };
  if (best !== null) return { rank: null, fuzzy: false };

  // "contains" words: when several answers match, the longest matching word wins
  let cBest = null;
  let cLen = 0;
  let cAmb = false;
  answers.forEach((a, i) => {
    const len = Math.max(0, ...(a.contains || []).filter((c) => tn.includes(c)).map((c) => c.length));
    if (!len) return;
    if (len > cLen) { cLen = len; cBest = i; cAmb = false; }
    else if (len === cLen) cAmb = true;
  });
  if (cBest !== null && !cAmb) return { rank: cBest + 1, fuzzy: true };
  return { rank: null, fuzzy: false };
}

module.exports = { norm, parseQuiz, parseQuestions, matchAnswer };
