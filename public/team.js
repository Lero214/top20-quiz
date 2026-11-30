/* Phone page for groups: join, answer, see result */
const KEY = 'top20.teamId';
const LANG_KEY = 'top20.lang';
const ls = {
  get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
  set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (_) { /* private mode */ } },
};
let teamId = ls.get(KEY);
let myLang = ls.get(LANG_KEY); // null = follow the big screen's language (Danish by default)
let lastQ = null;
let last = null;
const VIEWS = ['join', 'wait', 'question', 'watch', 'result', 'final'];
const show = (v) => VIEWS.forEach((x) => { $('v-' + x).hidden = x !== v; });
const serverErr = (res, fallback) => (res && res.code ? t('tm.' + res.code) : fallback);

applyLang(myLang || 'da');

const socket = connect(
  () => ({ role: 'team', teamId }),
  render,
  (res) => { if (res && !res.ok) { teamId = null; ls.set(KEY, null); } },
);

/* ---------- language switch ---------- */
$('langBtns').addEventListener('click', (e) => {
  const b = e.target.closest('[data-lang]');
  if (!b) return;
  myLang = b.dataset.lang;
  ls.set(LANG_KEY, myLang);
  applyLang(myLang);
  if (last) render(last);
});

/* ---------- join ---------- */
$('joinForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('joinName').value.trim();
  if (!name) { $('joinErr').textContent = t('tm.noName'); return; }
  $('joinErr').textContent = '';
  socket.timeout(8000).emit('join', { name }, (err, res) => {
    if (err) { $('joinErr').textContent = t('tm.noConn'); return; }
    if (!res || !res.ok) { $('joinErr').textContent = serverErr(res, t('tm.cantJoin')); return; }
    teamId = res.team.id;
    ls.set(KEY, teamId);
  });
});

$('leave').addEventListener('click', (e) => {
  e.preventDefault();
  if (!confirm(t('tm.switchQ'))) return;
  teamId = null;
  ls.set(KEY, null);
  lastQ = null;
  $('joinName').value = '';
  socket.emit('leave');
});

/* ---------- answer ---------- */
$('answerForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const text = $('answerInput').value.trim();
  if (!text) { $('answerErr').textContent = t('tm.noAnswer'); return; }
  $('answerBtn').disabled = true;
  socket.timeout(8000).emit('submit', { text }, (err, res) => {
    $('answerBtn').disabled = false;
    if (err) { $('answerErr').textContent = t('tm.noConn'); return; }
    $('answerErr').textContent = res && res.ok ? '' : serverErr(res, t('tm.notSent'));
    if (res && res.ok) $('answerInput').blur();
  });
});

/* ---------- views ---------- */
function renderQuestion(s) {
  $('qKicker').textContent = t('questionOf', { n: s.q + 1, total: s.total });
  $('qCat').textContent = L(s.category);
  $('aim').innerHTML = t('tm.aim', { size: s.size, max: s.maxPoints });
  $('topNote').hidden = s.size === 20;
  $('topNote').textContent = s.size === 20 ? '' : t('tm.topNote', s.size);
  if (lastQ !== s.q) {
    lastQ = s.q;
    $('answerInput').value = s.answer || '';
    $('answerErr').textContent = '';
  }
  $('sent').hidden = !s.answer;
  $('sentText').textContent = s.answer || '';
  $('answerBtn').textContent = s.answer ? t('tm.change') : t('tm.send');
}

function renderResult(s) {
  const r = s.result || { none: true, points: 0 };
  let html;
  if (r.rank) {
    html = `<div class="kicker">${t('tm.yourAnswer')}</div><div class="ans">${esc(L(r.name))}</div>
      <div class="big ${r.top ? 'hit20' : ''} ${r.label.length > 2 ? 'tie' : ''}">#${esc(r.label)}</div>
      <div class="pts">${t('tm.plusPoints', r.points)}</div>
      ${r.top ? `<p>${t('tm.jackpot')}</p>` : ''}`;
  } else if (r.miss) {
    html = `<div class="kicker">${t('tm.yourAnswer')}</div><div class="ans">${esc(r.text)}</div>
      <div class="big">✗</div><div class="pts">${t('tm.missLine')}</div>`;
  } else {
    html = `<div class="kicker">${t('tm.noAnswerTitle')}</div><div class="big">–</div><div class="pts">${t('tm.zero')}</div>`;
  }
  $('resultCard').innerHTML = html;
  $('rScore').textContent = s.score == null ? 0 : s.score;
  const mv = s.move ? ` <span class="mv ${s.move > 0 ? 'up' : 'down'}">${s.move > 0 ? '▲' : '▼'}${Math.abs(s.move)}</span>` : '';
  $('rPlace').innerHTML = s.place ? `${t('tm.placeOf', { p: ordinal(s.place), n: s.teamCount })}${mv}` : '–';
}

function renderFinal(s) {
  const p = s.place || s.teamCount;
  const msg = p === 1 ? t('tm.won') : p <= 3 ? t('tm.podium') : t('tm.thanks');
  $('finalCard').innerHTML = `<div class="kicker">${t('tm.finalTitle')}</div>
    <div class="big ${p === 1 ? 'hit20' : ''}">${ordinal(p)}</div>
    <div class="pts">${t('points', s.score)}</div><p>${msg}</p><p class="ans">${t('tm.outOf', s.teamCount)}</p>`;
}

function render(s) {
  last = s;
  const want = myLang || s.lang || LANG;
  if (want !== LANG) applyLang(want);
  const joined = s.phase !== 'join';
  $('foot').hidden = !joined;
  $('whoName').textContent = joined ? s.team.name : '';
  if (!joined) { show('join'); return; }
  if (s.team.id !== teamId) { teamId = s.team.id; ls.set(KEY, teamId); }

  switch (s.phase) {
    case 'lobby':
      $('waitTitle').textContent = s.team.name;
      show('wait');
      break;
    case 'question':
      renderQuestion(s);
      show('question');
      break;
    case 'reveal':
      $('watchText').textContent = s.answer ? t('tm.yourAnswerQ', s.answer) : t('tm.didNotAnswer');
      show('watch');
      break;
    case 'full':
    case 'scores':
      renderResult(s);
      show('result');
      break;
    case 'final':
      renderFinal(s);
      show('final');
      break;
    default:
      show('wait');
  }
}
