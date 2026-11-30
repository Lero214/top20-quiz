/* Host controls: step through the game, fix matches, manage groups, pick the language */
const PIN_KEY = 'top20.hostPin';
const BACKUP_KEY = 'top20.backup';
const ls = {
  get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
  set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (_) { /* ignore */ } },
};
let pin = ls.get(PIN_KEY) || '';
let S = null;
let restoreDismissed = false;
let pendingTeams = false;

applyLang('da');

function onHello(res) {
  if (res && res.ok) {
    ls.set(PIN_KEY, pin);
    $('pinForm').hidden = true;
    $('main').hidden = false;
    $('langBtns').hidden = false;
  } else {
    $('main').hidden = true;
    $('langBtns').hidden = true;
    $('pinForm').hidden = false;
    $('pinErr').textContent = pin ? t('h.wrongPin') : '';
  }
}
const socket = connect(() => ({ role: 'host', pin }), render, onHello);

$('pinForm').addEventListener('submit', (e) => {
  e.preventDefault();
  pin = $('pinInput').value.trim();
  socket.emit('hello', { role: 'host', pin }, onHello);
});

// DA / EN: sets the big screen, this page and every phone that has not picked its own language
$('langBtns').addEventListener('click', (e) => {
  const b = e.target.closest('[data-lang]');
  if (b) socket.emit('lang', { lang: b.dataset.lang });
});

/* ---------- links ---------- */
(async function links() {
  let origin = location.origin;
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
    try {
      const r = await fetch('/api/lan').then((x) => x.json());
      if (r.ips && r.ips[0]) origin = `${location.protocol}//${r.ips[0]}${location.port ? ':' + location.port : ''}`;
    } catch (_) { /* keep */ }
  }
  $('joinLink').textContent = origin + '/';
  $('screenLink').textContent = origin + '/screen';
})();

/* ---------- controls ---------- */
let busy = false;
function go(event) {
  if (busy) return;
  if (event === 'next' && S && S.phase === 'question') {
    const missing = S.teams.filter((x) => !x.sub).length;
    if (missing && !confirm(t('h.notAnsweredQ', missing))) return;
  }
  busy = true;
  setTimeout(() => { busy = false; }, 400); // no accidental double steps
  socket.emit(event);
}
$('nextBtn').addEventListener('click', () => go('next'));
$('backBtn').addEventListener('click', () => go('back'));
// Presenter clickers send PageDown/PageUp or arrow keys
document.addEventListener('keydown', (e) => {
  if ($('main').hidden || /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName)) return;
  if (['ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); if (S && S.next) go('next'); }
  if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); if (S && S.canBack) go('back'); }
});

$('subs').addEventListener('change', (e) => {
  const sel = e.target.closest('select[data-team]');
  if (!sel || !S) return;
  socket.emit('override', { q: S.q, teamId: sel.dataset.team, rank: sel.value === '' ? null : Number(sel.value) });
  sel.blur();
});
$('subs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-remove]');
  if (!b) return;
  if (confirm(t('h.removeQ', b.dataset.name))) socket.emit('removeTeam', { teamId: b.dataset.remove });
});
$('subs').addEventListener('focusout', () => setTimeout(() => { if (pendingTeams && S) renderTeams(S); }, 0));

$('resetBtn').addEventListener('click', () => {
  if (!confirm(t('h.resetQ'))) return;
  ls.set(BACKUP_KEY, null);
  restoreDismissed = true;
  socket.emit('reset');
});

/* ---------- backup / restore after a server restart ---------- */
function describeStep(step, total) {
  if (!step) return t('h.inLobby');
  if (step > total * 4) return t('h.atFinal');
  return t('h.atQ', Math.floor((step - 1) / 4) + 1);
}
function handleBackup(s) {
  if (!s.pristine) {
    restoreDismissed = false;
    ls.set(BACKUP_KEY, JSON.stringify(s.backup));
    $('restore').hidden = true;
    return;
  }
  let b = null;
  try { b = JSON.parse(ls.get(BACKUP_KEY) || 'null'); } catch (_) { b = null; }
  const usable = b && b.teams && Object.keys(b.teams).length && b.questionsHash === s.questionsHash;
  if (usable && !restoreDismissed) {
    $('restoreText').textContent = t('h.restoreText', { n: Object.keys(b.teams).length, where: describeStep(b.step, s.total) });
    $('restore').hidden = false;
  } else {
    $('restore').hidden = true;
  }
}
$('restoreYes').addEventListener('click', () => {
  let b = null;
  try { b = JSON.parse(ls.get(BACKUP_KEY) || 'null'); } catch (_) { b = null; }
  socket.emit('restore', { backup: b }, (res) => { if (!res || !res.ok) alert((res && res.error) || t('h.cantRestore')); });
});
$('restoreNo').addEventListener('click', () => {
  restoreDismissed = true;
  ls.set(BACKUP_KEY, null);
  $('restore').hidden = true;
});

/* ---------- rendering ---------- */
function hintFor(s) {
  const n = s.teams.length;
  const answered = s.teams.filter((x) => x.sub).length;
  switch (s.phase) {
    case 'lobby': return t('hint.lobby', n);
    case 'question': return t('hint.question', { a: answered, n });
    case 'reveal': return t('hint.reveal');
    case 'full': return t('hint.full');
    case 'scores': return t('hint.scores');
    case 'final': return t('hint.final');
    default: return '';
  }
}
const nextText = (n) => (!n ? t('next.none') : n.phase === 'question' ? t('next.question', n.q + 1) : t('next.' + n.phase));
// The other language in grey, so answers typed in either language are easy to spot
const both = (x) => {
  const other = LANG === 'da' ? x.en : x.da;
  return esc(L(x)) + (other && other !== L(x) ? ` <span class="alt">${esc(other)}</span>` : '');
};

function renderTeams(s) {
  const a = document.activeElement;
  if (a && a.closest && a.closest('#subs') && a.tagName === 'SELECT') { pendingTeams = true; return; }
  pendingTeams = false;
  const showAns = s.q >= 0 && !['lobby', 'final'].includes(s.phase);
  $('teamsTitle').textContent = t('h.groups', s.teams.length);
  $('noTeams').hidden = s.teams.length > 0;
  let html = s.teams.length ? `<tr><th>${t('h.thGroup')}</th>${showAns ? `<th>${t('h.thAnswer')}</th><th>${t('h.thCounts')}</th>` : ''}<th></th></tr>` : '';
  for (const x of s.teams) {
    html += `<tr><td><span class="dot ${x.online ? 'on' : ''}"></span>${esc(x.name)}</td>`;
    if (showAns) {
      if (x.sub) {
        const opts = [`<option value="">✗ ${t('notOnList')}</option>`]
          .concat(s.answers.map((ans, i) => `<option value="${i + 1}" ${x.sub.rank === i + 1 ? 'selected' : ''}>${esc(ans.label)}. ${esc(L(ans.name))} (${ans.points})</option>`))
          .join('');
        const cls = x.sub.rank ? (x.sub.fuzzy ? 'fuzzy' : '') : 'miss';
        html += `<td>${esc(x.sub.text)}${x.sub.fuzzy ? `<span class="tag">${t('h.check')}</span>` : ''}${x.sub.manual ? `<span class="tag">${t('h.fixed')}</span>` : ''}</td>`;
        html += `<td><select data-team="${x.id}" class="${cls}">${opts}</select></td>`;
      } else {
        html += `<td class="empty">${t('h.waitingAns')}</td><td></td>`;
      }
    }
    html += `<td style="text-align:right"><button class="x" title="${t('h.remove')}" data-remove="${x.id}" data-name="${esc(x.name)}">✕</button></td></tr>`;
  }
  $('subs').innerHTML = html;
}

function renderAnswers(s) {
  const visible = s.answers.length > 0 && !['lobby', 'final'].includes(s.phase);
  $('answersCard').hidden = !visible;
  if (!visible) return;
  const by = {};
  s.teams.forEach((x) => { if (x.sub && x.sub.rank) (by[x.sub.rank] = by[x.sub.rank] || []).push(x.name); });
  $('answerList').innerHTML = s.answers.map((ans, i) => {
    const who = by[i + 1];
    return `<li class="${who ? 'taken' : ''} ${ans.points === s.maxPoints ? 'is20' : ''}"><span class="n">${esc(ans.label)}</span>
      <span>${both(ans.name)}${who ? ` <span class="who">← ${who.map(esc).join(', ')}</span>` : ''}</span></li>`;
  }).join('');
}

function renderNotes(s) {
  const notes = s.notes ? (s.notes[LANG] && s.notes[LANG].length ? s.notes[LANG] : s.notes.da) : [];
  $('notesCard').hidden = !notes.length;
  $('notesTitle').textContent = ['lobby', 'final'].includes(s.phase) ? t('h.notesGeneral') : t('h.notes');
  $('notesList').innerHTML = notes.map((n) => `<li>${esc(n)}</li>`).join('');
}

function renderBoard(s) {
  $('hboard').innerHTML = s.leaderboard.length
    ? s.leaderboard.map((r) => `<li><span>${r.place}. ${esc(r.name)}</span><b>${r.score}${r.round != null ? ` <small>(+${r.round})</small>` : ''}</b></li>`).join('')
    : `<li class="empty">${t('h.noGroupsShort')}</li>`;
}

function render(s) {
  S = s;
  if (s.lang !== LANG) applyLang(s.lang);
  handleBackup(s);
  const top = s.size !== 20 && s.q >= 0 ? ` · ${t('topN', s.size)}` : '';
  $('phaseLabel').textContent = ['lobby', 'final'].includes(s.phase)
    ? t('ph.' + s.phase)
    : `${t('questionOf', { n: s.q + 1, total: s.total })}${top} · ${t('ph.' + s.phase)}`;
  $('hCat').textContent = s.category ? L(s.category) : s.phase === 'lobby' ? t('h.waitingGroups') : t('h.gameOver');
  $('hint').textContent = hintFor(s);
  $('nextBtn').textContent = s.next ? nextText(s.next) + '  ▶' : nextText(null);
  $('nextBtn').disabled = !s.next;
  $('backBtn').disabled = !s.canBack;
  renderNotes(s);
  renderTeams(s);
  renderAnswers(s);
  renderBoard(s);
  $('qInfo').textContent = t('h.qInfo', { n: s.total, list: s.categories.map((c, i) => `${i + 1}. ${L(c)}`).join(' · ') });
}
