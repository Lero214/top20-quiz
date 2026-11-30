/* Shared helpers for all three pages */
window.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
window.$ = (id) => document.getElementById(id);

/* ------------------------------------------------------------------ */
/* Danish (default) and English                                        */
/* ------------------------------------------------------------------ */
const enOrd = (n) => { const s = ['th', 'st', 'nd', 'rd']; const v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
const pl = (n, one, many) => (n === 1 ? one : many);

window.I18N = {
  da: {
    'conn.connecting': 'forbinder…', 'conn.live': 'live', 'conn.lost': 'genopretter forbindelse…',
    ord: (n) => `${n}.`,
    points: (n) => `${n} point`,
    questionOf: (v) => `Spørgsmål ${v.n} af ${v.total}`,
    question: (n) => `Spørgsmål ${n}`,
    topN: (n) => `Top ${n}`,
    notOnList: 'Ikke på listen',
    // big screen
    'scr.ready': 'Gør jer klar', 'scr.final': 'Slutresultat',
    'scr.lead': 'Hvert spørgsmål har en top 20-liste. Find svaret på plads nr.&nbsp;20.',
    'scr.rule20': '<b>#20</b> = 20 point. Jackpot!',
    'scr.rule1': '<b>#1</b> = kun 1 point. For nemt.',
    'scr.ruleX': '<b>✗</b> Ikke på listen = 0 point.',
    'scr.rule1x': '<b>1×</b> Ét svar pr. hold pr. spørgsmål.',
    'scr.join': 'Scan koden eller skriv linket, og skriv jeres holdnavn',
    'scr.qrAlt': 'QR-kode til at deltage',
    'scr.groupsReady': (n) => `${n} hold er klar`,
    'scr.waiting': 'Venter på, at holdene logger ind…',
    'scr.answersIn': (v) => `Svar modtaget: ${v.a}/${v.n}`,
    'scr.noAnswer': 'intet svar',
    'scr.allHit': 'Alle hold ramte listen!',
    'scr.scoreboard': 'Stilling',
    'scr.winnerIs': 'Og vinderen er',
    // phone
    'tm.pick': 'Vælg et holdnavn. Én telefon pr. hold er nok.',
    'tm.namePh': 'Holdnavn', 'tm.join': 'Deltag i spillet',
    'tm.noName': 'Skriv et holdnavn.', 'tm.noConn': 'Ingen forbindelse. Prøv igen.', 'tm.cantJoin': 'Kunne ikke deltage. Prøv igen.',
    'tm.switchQ': 'Skifte til et andet hold på denne telefon?',
    'tm.youreIn': 'I er med',
    'tm.waitText': 'Hold øje med den store skærm. Quizmasteren starter første spørgsmål om lidt.',
    'tm.aim': (v) => `Gå efter <b>#${v.size}</b> = ${v.max} point. #1 giver kun 1 point.`,
    'tm.topNote': (n) => `OBS: Denne liste er en top ${n}.`,
    'tm.answerPh': 'Jeres svar', 'tm.send': 'Send svar', 'tm.change': 'Ret svar',
    'tm.noAnswer': 'Skriv et svar først.', 'tm.notSent': 'Ikke sendt. Prøv igen.', 'tm.locked': 'Svarene er låst.', 'tm.joinFirst': 'Deltag i spillet først.',
    'tm.sent': '✓ Sendt:', 'tm.canChange': 'I kan rette svaret, indtil quizmasteren låser svarene.',
    'tm.look': 'Kig på den store skærm!',
    'tm.yourAnswerQ': (a) => `Jeres svar: “${a}”`, 'tm.didNotAnswer': 'I svarede ikke på dette spørgsmål.',
    'tm.yourAnswer': 'Jeres svar', 'tm.plusPoints': (n) => `+${n} point`, 'tm.jackpot': 'Jackpot! 🎯',
    'tm.missLine': 'Ikke på listen · 0 point', 'tm.noAnswerTitle': 'Intet svar denne gang', 'tm.zero': '0 point',
    'tm.total': 'Point i alt', 'tm.place': 'Placering', 'tm.placeOf': (v) => `${v.p} af ${v.n}`,
    'tm.finalTitle': 'Slutresultat', 'tm.won': 'I vandt! 🏆', 'tm.podium': 'På podiet! 🎉', 'tm.thanks': 'Tak for spillet!',
    'tm.outOf': (n) => `ud af ${n} hold`,
    'tm.wrong': 'Forkert hold?', 'tm.switch': 'Skift hold',
    // host
    'h.title': 'Top 20 · Quizmaster', 'h.openScreen': 'Åbn storskærm ↗',
    'h.pin': 'Quizmaster-PIN', 'h.open': 'Åbn styringen', 'h.wrongPin': 'Forkert PIN, prøv igen.',
    'h.restore': 'Gendan spil', 'h.fresh': 'Start forfra', 'h.back': '◀ Tilbage',
    'h.langLabel': 'Sprog på storskærm og telefoner',
    'h.groups': (n) => `Hold (${n})`, 'h.noGroups': 'Ingen hold endnu. De logger ind via linket på storskærmen.',
    'h.listTitle': 'Listen (kun du kan se den)', 'h.scoreboard': 'Stilling', 'h.noGroupsShort': 'Ingen hold endnu',
    'h.notes': 'Til quizmasteren', 'h.notesGeneral': 'Til quizmasteren: regler',
    'h.links': 'Links og spil', 'h.joinAt': 'Holdene logger ind på', 'h.screenAt': 'Storskærm:', 'h.reset': 'Nulstil spil',
    'h.thGroup': 'Hold', 'h.thAnswer': 'Svar', 'h.thCounts': 'Tæller som',
    'h.check': 'tjek?', 'h.fixed': 'rettet', 'h.waitingAns': 'venter…', 'h.remove': 'Fjern hold',
    'h.removeQ': (n) => `Fjern holdet "${n}"? Deres point fjernes også.`,
    'h.notAnsweredQ': (n) => `${n} hold har ikke svaret endnu. Lås svarene alligevel?`,
    'h.resetQ': 'Nulstil spillet? Alle hold og point slettes, og spørgsmålene indlæses igen.',
    'h.restoreText': (v) => `Serveren genstartede, og spillet blev ryddet. Denne browser har en kopi (${v.n} hold, ${v.where}). Vil du gendanne den?`,
    'h.inLobby': 'i lobbyen', 'h.atFinal': 'ved slutresultatet', 'h.atQ': (n) => `ved spørgsmål ${n}`,
    'h.cantRestore': 'Kunne ikke gendanne.',
    'ph.lobby': 'Lobby', 'ph.question': 'Holdene svarer', 'ph.reveal': 'Afsløres på storskærmen', 'ph.full': 'Hele listen på storskærmen',
    'ph.scores': 'Stillingen på storskærmen', 'ph.final': 'Slutresultat',
    'h.waitingGroups': 'Venter på, at holdene logger ind', 'h.gameOver': 'Spillet er slut',
    'hint.lobby': (n) => `${n} hold er med. Forklar reglerne, og start spørgsmål 1.`,
    'hint.question': (v) => `${v.a} af ${v.n} hold har svaret. Tjek kolonnen "Tæller som", og lås så svarene.`,
    'hint.reveal': 'Svarene dukker op ét ad gangen på storskærmen. Du kan stadig rette et svar.',
    'hint.full': 'Hele listen er på storskærmen nu.', 'hint.scores': 'Stillingen er på storskærmen.', 'hint.final': 'Vinderen er på storskærmen. 🎉',
    'next.question': (n) => `Start spørgsmål ${n}`, 'next.reveal': 'Lås svar og afslør', 'next.full': 'Vis hele listen',
    'next.scores': 'Vis stillingen', 'next.final': 'Vis slutresultatet', 'next.none': 'Slut',
    'h.qInfo': (v) => `${v.n} spørgsmål indlæst: ${v.list}`,
  },
  en: {
    'conn.connecting': 'connecting…', 'conn.live': 'live', 'conn.lost': 'reconnecting…',
    ord: enOrd,
    points: (n) => `${n} ${pl(n, 'point', 'points')}`,
    questionOf: (v) => `Question ${v.n} of ${v.total}`,
    question: (n) => `Question ${n}`,
    topN: (n) => `Top ${n}`,
    notOnList: 'Not on the list',
    'scr.ready': 'Get ready', 'scr.final': 'Final results',
    'scr.lead': 'Every question has a top-20 list. Find the answer at number&nbsp;20.',
    'scr.rule20': '<b>#20</b> = 20 points. The jackpot.',
    'scr.rule1': '<b>#1</b> = only 1 point. Too easy.',
    'scr.ruleX': '<b>✗</b> Not on the list = 0 points.',
    'scr.rule1x': '<b>1×</b> One answer per group per question.',
    'scr.join': 'Scan or type the link, then enter your group name',
    'scr.qrAlt': 'QR code to join',
    'scr.groupsReady': (n) => `${n} ${pl(n, 'group', 'groups')} ready`,
    'scr.waiting': 'Waiting for groups to join…',
    'scr.answersIn': (v) => `Answers in: ${v.a}/${v.n}`,
    'scr.noAnswer': 'no answer',
    'scr.allHit': 'Every group made the list!',
    'scr.scoreboard': 'Scoreboard',
    'scr.winnerIs': 'And the winner is',
    'tm.pick': 'Pick a group name. One phone per group is enough.',
    'tm.namePh': 'Group name', 'tm.join': 'Join the game',
    'tm.noName': 'Please type a group name.', 'tm.noConn': 'No connection. Try again.', 'tm.cantJoin': 'Could not join. Try again.',
    'tm.switchQ': 'Switch to another group on this phone?',
    'tm.youreIn': "You're in",
    'tm.waitText': 'Keep your eyes on the big screen. The host starts the first question soon.',
    'tm.aim': (v) => `Aim for <b>#${v.size}</b> = ${v.max} points. #1 gives only 1 point.`,
    'tm.topNote': (n) => `Note: this list is a top ${n}.`,
    'tm.answerPh': "Your group's answer", 'tm.send': 'Send answer', 'tm.change': 'Change answer',
    'tm.noAnswer': 'Type an answer first.', 'tm.notSent': 'Not sent. Try again.', 'tm.locked': 'Answers are locked.', 'tm.joinFirst': 'Please join first.',
    'tm.sent': '✓ Sent:', 'tm.canChange': 'You can change it until the host locks the answers.',
    'tm.look': 'Look at the big screen!',
    'tm.yourAnswerQ': (a) => `Your answer: “${a}”`, 'tm.didNotAnswer': 'Your group did not answer this one.',
    'tm.yourAnswer': 'Your answer', 'tm.plusPoints': (n) => `+${n} ${pl(n, 'point', 'points')}`, 'tm.jackpot': 'Jackpot! 🎯',
    'tm.missLine': 'Not on the list · 0 points', 'tm.noAnswerTitle': 'No answer this time', 'tm.zero': '0 points',
    'tm.total': 'Total points', 'tm.place': 'Place', 'tm.placeOf': (v) => `${v.p} of ${v.n}`,
    'tm.finalTitle': 'Final result', 'tm.won': 'You won! 🏆', 'tm.podium': 'On the podium! 🎉', 'tm.thanks': 'Thanks for playing!',
    'tm.outOf': (n) => `out of ${n} groups`,
    'tm.wrong': 'Wrong group?', 'tm.switch': 'Switch group',
    'h.title': 'Top 20 · Host', 'h.openScreen': 'Open big screen ↗',
    'h.pin': 'Host PIN', 'h.open': 'Open host controls', 'h.wrongPin': 'Wrong PIN, try again.',
    'h.restore': 'Restore game', 'h.fresh': 'Start fresh', 'h.back': '◀ Back',
    'h.langLabel': 'Language on big screen and phones',
    'h.groups': (n) => `Groups (${n})`, 'h.noGroups': "No groups yet. They join on the big screen's link.",
    'h.listTitle': 'The list (only you see this)', 'h.scoreboard': 'Scoreboard', 'h.noGroupsShort': 'No groups yet',
    'h.notes': 'For the host', 'h.notesGeneral': 'For the host: rules',
    'h.links': 'Links and game', 'h.joinAt': 'Groups join at', 'h.screenAt': 'Big screen:', 'h.reset': 'Reset game',
    'h.thGroup': 'Group', 'h.thAnswer': 'Answer', 'h.thCounts': 'Counts as',
    'h.check': 'check?', 'h.fixed': 'fixed', 'h.waitingAns': 'waiting…', 'h.remove': 'Remove group',
    'h.removeQ': (n) => `Remove group "${n}"? Their points are removed too.`,
    'h.notAnsweredQ': (n) => `${n} ${pl(n, 'group has', 'groups have')} not answered yet. Lock the answers anyway?`,
    'h.resetQ': 'Reset the game? All groups and points are cleared and the questions are read again.',
    'h.restoreText': (v) => `The server restarted and the game was cleared. This browser kept a copy (${v.n} groups, ${v.where}). Restore it?`,
    'h.inLobby': 'in the lobby', 'h.atFinal': 'at the final results', 'h.atQ': (n) => `at question ${n}`,
    'h.cantRestore': 'Could not restore.',
    'ph.lobby': 'Lobby', 'ph.question': 'Groups are answering', 'ph.reveal': 'Revealing on screen', 'ph.full': 'Full list on screen',
    'ph.scores': 'Scoreboard on screen', 'ph.final': 'Final results',
    'h.waitingGroups': 'Waiting for groups to join', 'h.gameOver': 'Game over',
    'hint.lobby': (n) => `${n} ${pl(n, 'group', 'groups')} joined. Explain the rules, then start question 1.`,
    'hint.question': (v) => `${v.a} of ${v.n} groups answered. Check the "Counts as" column, then lock the answers.`,
    'hint.reveal': 'Answers pop up one by one on the big screen. You can still fix a match.',
    'hint.full': 'The whole list is on the big screen now.', 'hint.scores': 'The scoreboard is on the big screen.', 'hint.final': 'The winner is on the big screen. 🎉',
    'next.question': (n) => `Start question ${n}`, 'next.reveal': 'Lock answers & reveal', 'next.full': 'Show the full list',
    'next.scores': 'Show scoreboard', 'next.final': 'Show final results', 'next.none': 'Game over',
    'h.qInfo': (v) => `${v.n} questions loaded: ${v.list}`,
  },
};

window.LANG = 'da';
window.t = (key, v) => {
  const s = I18N[LANG][key] !== undefined ? I18N[LANG][key] : I18N.da[key];
  if (s === undefined) return key;
  return typeof s === 'function' ? s(v) : s;
};
// Picks the current language from a { da, en } pair (question texts, answer names)
window.L = (x) => (x == null ? '' : typeof x === 'string' ? x : x[LANG] || x.da || x.en || '');
window.ordinal = (n) => t('ord', n);

// Switches the page language: fills every data-i18n element and marks the DA/EN buttons
window.applyLang = (lang) => {
  window.LANG = lang === 'en' ? 'en' : 'da';
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  document.querySelectorAll('[data-i18n-alt]').forEach((el) => { el.alt = t(el.dataset.i18nAlt); });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll('.lang [data-lang]').forEach((b) => b.classList.toggle('on', b.dataset.lang === LANG));
  if (window.connState) window.connState();
};

/* Connects, sends "hello" on every (re)connect, shows a small status dot */
window.connect = (hello, onState, onHello) => {
  const socket = io({ transports: ['websocket', 'polling'], auth: (cb) => cb(hello()) });
  const dot = document.getElementById('conn');
  let key = 'conn.connecting';
  window.connState = () => { if (dot) { dot.classList.toggle('ok', key === 'conn.live'); dot.textContent = t(key); } };
  const setConn = (k) => { key = k; window.connState(); };
  socket.on('connect', () => {
    setConn('conn.live');
    socket.emit('hello', hello(), (res) => onHello && onHello(res));
  });
  socket.on('disconnect', () => setConn('conn.lost'));
  socket.on('connect_error', () => setConn('conn.lost'));
  socket.on('state', onState);
  return socket;
};
