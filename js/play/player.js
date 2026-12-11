// Episode player: cinematic dialogue in 3 levels, character voices, tap-to-translate, clues, "Objection!", recall, notebook.
// The app calls play(); the 3D scene of the story is loaded on first use and kept (paused) between episodes.
import { branchTarget, episodeProgress } from './progress.js';
import { episodeById, episodeCheckpoint, episodeSave } from '../content/catalog.js';
import { WRONG, HINT, RECALL_INTRO, RECALL_OK } from '../content/common.js';
import { pick, parse, plain, trackedIn, LEVELS, LEVEL_NAME } from '../engine/text.js';
import { lookup, registerWords, trackedInfo, trackedKeys } from '../engine/lex.js';
import { pronunciation } from '../engine/pronunciation.js';
import { S, save, meet, dueWords, mastery, MASTERY, daysUntil, countLine, markDay, finishEpisode, savedWordKey, saveWord, progressMode } from '../engine/vocab.js';
import { unlock, startRain, startMusic, setMusic, setMood, ambience, duck, sfx, speak } from '../engine/sound.js';
import { playLine, stopLine, voiceState, voiceTime } from '../engine/voice.js';
import { renderSavedWords } from './saved-words.js';

const tg = window.Telegram?.WebApp;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const paintProgress = value => { $('ep-progress').value = value; $('ep-percent').textContent = value + '%'; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const haptic = (k = 'light') => tg?.HapticFeedback?.impactOccurred(k);

let ep = null, world = null, hooks = {}, storyId = null;
// ONE 3D stage for all series (phones dislike several WebGL contexts); each series brings its locations
let stageP = null;
const getStage = () => stageP ||= import('../stories/stage.js').then(m => m.createStage($('c'))).catch(error => {
  stageP = null;
  throw error;
});
const STORY = {
  a: { mood: 'arctic', locs: {
    radio: async () => (await import('../stories/a/loc-radio.js')).buildRadio,
    generator: async () => (await import('../stories/a/loc-generator.js')).buildGenerator,
    entry: async () => (await import('../stories/a/loc-entry.js')).buildEntry,
    stairs: async () => (await import('../stories/a/loc-entry.js')).buildStairs,
    pad: async () => (await import('../stories/a/loc-entry.js')).buildPad,
  } },
  c: { mood: 'coast', locs: {
    platform: async () => (await import('../stories/c/loc-platform.js')).buildPlatform,
    puffin: async () => (await import('../stories/c/loc-puffin.js')).buildPuffin,
    room: async () => (await import('../stories/c/loc-puffin.js')).buildRoom,
    lighthouse: async () => (await import('../stories/c/loc-lighthouse.js')).buildLighthouse,
  } },
  b: { mood: 'noir', locs: {
    cafe: async () => (await import('../stories/b/loc-cafe.js')).buildCafe,
    office: async () => (await import('../stories/b/loc-office.js')).buildOffice,
    terminal: async () => (await import('../stories/b/loc-terminal.js')).buildTerminal,
  } },
  d: { mood: 'noir', locs: {
    flat: async () => (await import('../stories/d/loc-flat.js')).buildFlat,
    label: async () => (await import('../stories/d/loc-label.js')).buildLabel,
    studio: async () => (await import('../stories/d/loc-label.js')).buildStudio,
    street: async () => (await import('../stories/d/loc-street.js')).buildStreet,
  } },
};
const sceneKey = sc => sc.loc + (sc.mood ? ':' + sc.mood : '');
// a speaking character who is not in the current location is on the phone
const remote = who => who !== 'narr' && who !== 'you' && !!ep.chars[who]?.voice && !world.present(who);

// ---------------------------------------------------------------- level (with first-run placement)
// First run: lines 1–2 are A1, 3–4 A2, 5–6 B1. The first band where the player needed help sets the level.
const PLACE = ['a1', 'a1', 'a2', 'a2', 'b1', 'b1'];
const level = () => S.placing && R.place < PLACE.length ? PLACE[R.place] : (S.level || 'a2');
const L = v => pick(v, level());
voiceState.on = S.voice;

// ---------------------------------------------------------------- run state
const R = { run: 0, lines: 0, clean: 0, al: 0, ac: 0, found: new Set(), asked: false, line: null, ruShown: false, ruUsed: false, tapped: new Set(), helped: false, typing: null, onRu: null, place: 0, placeHelp: {} };
function resetRun() { Object.assign(R, { lines: 0, clean: 0, al: 0, ac: 0, found: new Set(), asked: false, line: null, place: 0, placeHelp: {}, relationships: {}, storyFlags: new Set() }); }

// ---------------------------------------------------------------- HUD
function paintLevel() { for (const b of $('lvl').children) b.classList.toggle('on', b.dataset.l === level()); }
$('lvl').onclick = e => {
  const l = e.target.dataset?.l; if (!l || l === level()) return;
  const previous = L(R.line?.text);
  S.level = l; S.auto = false; S.placing = false; S.placed = true; save(); paintLevel(); sfx('tap');
  const textChanged = previous !== L(R.line?.text);
  if (textChanged) { stopLine(); hidePop(); }
  if (R.line && $('phone').classList.contains('hide')) {
    if (!$('card').classList.contains('hide')) R.onLevel?.(textChanged);
    else {
      renderLine(R.line, true);
      R.onLevel?.();
      if (textChanged && !dlg.classList.contains('hidden')) voice(R.line);
    }
  }
  refreshChat();
  toast(`Уровень текста: <b>${LEVEL_NAME[l]}</b>`);
};
function paintVoice() { $('b-voice').classList.toggle('off', !voiceState.on); $('b-voice').textContent = voiceState.on ? '🗣️' : '🔇'; }
$('b-voice').onclick = () => {
  voiceState.on = S.voice = !S.voice;
  save(); paintVoice();
  if (!voiceState.on) {
    stopLine();
    clearSpeaking(R.line?.who);
  }
  toast(voiceState.on ? '🗣️ Озвучка включена' : '🔇 Озвучка выключена');
};

let toastT;
export function toast(html, ms = 1600) { const t = $('toast'); t.innerHTML = html; t.classList.remove('hide'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hide'), ms); }
function hidePop() { $('pop').classList.add('hide'); document.querySelectorAll('.tk.hl').forEach(e => e.classList.remove('hl')); }
let tapStart = null, nextLine = null;
document.addEventListener('pointerdown', e => {
  const outsideWord = !e.target.closest('#pop, .tk.w');
  tapStart = { x: e.clientX, y: e.clientY, blocked: !e.isPrimary || e.button !== 0 || !$('pop').classList.contains('hide') };
  if (outsideWord) hidePop();
});
document.addEventListener('pointermove', e => {
  if (tapStart && Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y) > 8) tapStart.blocked = true;
});
document.addEventListener('pointercancel', () => { if (tapStart) tapStart.blocked = true; });
document.addEventListener('click', e => {
  const blocked = tapStart?.blocked;
  tapStart = null;
  if (!nextLine || blocked || e.target.closest('button, a, .tk.w, #pop, .ov')) return;
  if ($('phone').classList.contains('hide')) {
    if (dlg.classList.contains('hidden') || !(e.target === $('c') || e.target.closest('#dlg'))) return;
    if (document.querySelector('.ov:not(.hide), #render-recovery[open]')) return;
  } else if (!e.target.closest('#phone') || e.target.closest('.bub, .ph-top')) return;
  nextLine();
});

function showPop(el, tok) {
  const r = lookup(tok.s, tok.key);
  const p = $('pop'), w = tok.key && trackedInfo(tok.key);
  p.classList.toggle('over-card', !!el.closest('#card'));
  const st = r.key && S.words[r.key];
  p.innerHTML = `<b>${esc(r.word)}</b><button type="button" class="word-audio" data-say aria-label="Послушать">🔊</button>
    <div class="word-ipa">${esc(pronunciation(tok.s))}</div>
    <div class="ru2">${r.ru ? esc(r.ru) : '<i>Нет в словаре. Нажми «Перевод», чтобы увидеть всю фразу.</i>'}</div>
    ${w ? `<span class="tag">${st ? MASTERY[mastery(st)] : '★ новое слово'}</span>` : ''}
    <button type="button" class="word-save"></button>`;
  p.querySelector('[data-say]').onclick = () => speak(tok.s);
  const saveButton = p.querySelector('.word-save');
  const paintSaved = () => {
    const saved = Object.hasOwn(S.savedWords, savedWordKey(tok.s));
    saveButton.disabled = saved;
    saveButton.textContent = saved ? '✓ В моих словах' : '＋ Сохранить слово';
  };
  saveButton.onclick = () => { saveWord(tok.s, r.ru); paintSaved(); };
  paintSaved();
  p.classList.remove('hide');
  const b = el.getBoundingClientRect(), pw = p.offsetWidth, ph = p.offsetHeight;
  const box = el.closest('.box, .card');
  const topEdge = box ? box.getBoundingClientRect().top - (box.querySelector('.por:not(.hide)') ? 48 : 0) : b.top;
  p.style.left = Math.max(8, Math.min(innerWidth - pw - 8, b.left + b.width / 2 - pw / 2)) + 'px';
  p.style.top = Math.max(8, topEdge - ph - 8) + 'px';
  document.querySelectorAll('.tk.hl').forEach(e => e.classList.remove('hl')); el.classList.add('hl');
}

function renderTokens(container, text, { hidden = false, onTap } = {}) {
  container.innerHTML = '';
  const spans = [];
  for (const tok of parse(text)) {
    const s = document.createElement('span');
    s.textContent = tok.s;
    s.className = 'tk' + (tok.t === 'w' ? ' w' : '') + (tok.track ? ' tr' : '') + (hidden ? ' hid' : '');
    if (tok.t === 'w') s.onclick = e => { e.stopPropagation(); if (s.classList.contains('hid')) return finishTyping(); sfx('tap'); showPop(s, tok); onTap?.(tok); };
    container.appendChild(s); spans.push(s);
  }
  return spans;
}

// ---------------------------------------------------------------- dialogue panel
const dlg = $('dlg'), boxEl = dlg.querySelector('.box'), copyEl = dlg.querySelector('.dialog-copy'), txt = dlg.querySelector('.txt'), ruBox = dlg.querySelector('.ru'), acts = dlg.querySelector('.acts'), por = dlg.querySelector('.por'), more = dlg.querySelector('.more');
const charOf = who => ep.chars[who] || { name: 'You', color: '#8fb3ff' };
let lastWho = null, lastPhone = false;
function setWho(who) {
  const c = charOf(who);
  dlg.style.setProperty('--who', c.color);
  dlg.querySelector('.nm').textContent = who === 'narr' ? '' : c.name;
  dlg.querySelector('.role').textContent = c.role || '';
  const img = world.portraits[who];
  por.classList.toggle('hide', !img); boxEl.classList.toggle('has-por', !!img);
  const onPhone = remote(who), holder = ep.phoneHolder;
  const badge = c.via === 'radio' ? '📻' : c.via === 'screen' ? '' : '📞';
  if (img) { por.style.backgroundImage = `url(${img})`; por.innerHTML = onPhone && badge ? `<span class="call">${badge}</span>` : ''; }
  txt.classList.toggle('narr', who === 'narr');
  // staging: the phone holder keeps the phone at the ear while someone on the line talks
  if (holder && onPhone) world.play(holder, 'phone');
  else if (holder && lastWho && lastPhone && who !== lastWho) world.play(holder, who === holder ? 'talk' : 'fold');
  world.setSpeaker(who === 'narr' || who === 'you' || onPhone ? null : who);
  lastWho = who; lastPhone = onPhone;
}

function lineHelped(tok) { R.helped = true; if (tok?.key) R.tapped.add(tok.key); }
function finishTyping() {
  if (!R.typing) return false;
  clearInterval(R.typing); R.typing = null;
  txt.querySelectorAll('.hid').forEach(s => s.classList.remove('hid'));
  R.onTyped?.();
  return true;
}
function renderLine(line, instant = false, speed = 30) {
  const text = L(line.text);
  const spans = renderTokens(txt, text, { hidden: !instant, onTap: lineHelped });
  ruBox.textContent = L(line.ru);
  ruBox.classList.toggle('hide', !R.ruShown);
  $('b-ru').classList.toggle('on', R.ruShown);
  $('b-ru').setAttribute('aria-expanded', R.ruShown);
  clearInterval(R.typing); R.typing = null;
  if (!instant) {
    let i = 0;
    R.typing = setInterval(() => {
      if (i >= spans.length) { clearInterval(R.typing); R.typing = null; R.onTyped?.(); return; }
      spans[i++].classList.remove('hid');
    }, speed);
  } else R.onTyped?.();
}
function setTranslation(shown) {
  S.translate = shown;
  R.ruShown = shown;
  if (shown && R.line) { R.helped = true; R.ruUsed = true; }
  save();
}
$('b-ru').onclick = e => {
  e.stopPropagation(); if (!R.line) return;
  setTranslation(!S.translate);
  ruBox.classList.toggle('hide', !R.ruShown); $('b-ru').classList.toggle('on', R.ruShown);
  $('b-ru').setAttribute('aria-expanded', R.ruShown); sfx('tap');
  R.onRu?.();
};
$('b-say').onclick = e => { e.stopPropagation(); if (R.line) voice(R.line); };

function clearSpeaking(who) {
  duck(false);
  por.classList.remove('talk');
  if (who) world.talk(who, false);
}

function voice(line) {
  const c = charOf(line.who);
  if (!voiceState.on || !c.voice) return 0;
  return playLine(c.voice, L(line.text), undefined, playing => {
    if (!playing) { clearSpeaking(line.who); return; }
    duck(true);
    por.classList.add('talk'); world.talk(line.who, true, voiceTime);
  });
}

function finishLine() {
  const line = R.line; if (!line) return;
  for (const k of trackedIn(L(line.text))) meet(k, R.ruUsed || R.tapped.has(k), ep.id);
  if (!line.noCount) {
    countLine(!R.helped); R.lines++; if (!R.helped) R.clean++;
    if (S.placing) placeStep(); else { R.al++; if (!R.helped) R.ac++; }
  }
  save(); R.line = null; hidePop();
}
function placeStep() {
  const band = PLACE[R.place];
  R.placeHelp[band] ||= R.helped;
  if (++R.place < PLACE.length) { paintLevel(); return; }
  const first = LEVELS.findIndex(l => R.placeHelp[l]);
  S.level = first < 0 ? 'b1' : LEVELS[Math.max(0, first - 1)];
  S.placing = false; S.placed = true; S.auto = true; save(); paintLevel();
  setTimeout(() => toast(`🎯 Подобрали уровень текста: <b>${LEVEL_NAME[S.level]}</b><br><small>Поменять можно кнопками вверху или в профиле</small>`, 3600), 400);
}

// show a line; `fill(actsEl, done)` adds buttons; without it a tap on the panel continues
function present(line, fill) {
  const run = R.run;
  return new Promise(async resolve => {
    dlg.classList.remove('hidden'); document.body.classList.add('cine');
    R.line = line; R.helped = R.ruUsed = R.ruShown = !!S.translate; R.tapped = new Set(); R.onRu = null; R.onTyped = null; R.onLevel = null;
    if (line.sfx) { sfx(line.sfx); await sleep(line.sfx === 'ring' ? (storyId === 'b' ? 330 : 700) : 200); }
    if (run !== R.run) return;
    boxEl.classList.toggle('task-controls', line.sceneTask === true);
    if (line.shot) {
      const transition = world.shot(line.shot);
      if (transition) {
        dlg.classList.add('hidden');
        await transition;
        if (run !== R.run) return;
        dlg.classList.remove('hidden');
      }
    }
    setWho(line.who);
    if (line.anim && world.present(line.who)) world.play(line.who, line.anim);
    if (world.present(line.who)) world.mood(line.who, line.mood);
    acts.innerHTML = ''; more.classList.add('hide');
    copyEl.scrollTop = 0;
    voice(line);
    renderLine(line, false, 26);
    if (!fill && L(line.ru) && !S.seenTranslationTip) {
      S.seenTranslationTip = true;
      save();
      toast('Нажми «Перевод», чтобы включить русский текст для всех реплик. Повторное нажатие его выключит.', 4800);
    }
    let finished = false;
    const done = v => { if (finished || run !== R.run) return; finished = true; nextLine = null; boxEl.onclick = null; stopLine(); clearSpeaking(line.who); finishLine(); resolve(v); };
    if (fill) { fill(acts, done); boxEl.onclick = () => finishTyping(); }
    else {
      R.onTyped = () => more.classList.remove('hide');
      nextLine = () => { if (finishTyping()) return; sfx('next'); done(); };
    }
  });
}

// ---------------------------------------------------------------- beats
function choiceBeat(b) {
  const line = { who: 'you', text: b.prompt || 'What do you say?', ru: b.promptRu || 'Что ответишь?', noCount: true };
  return present(line, (box, done) => {
    R.onLevel = () => {
      box.replaceChildren();
      b.options.forEach((o, i) => {
        const btn = document.createElement('button'); btn.className = 'btn choice';
        btn.innerHTML = `<span class="n">${i + 1}</span><span>${esc(plain(L(o.text)))}<small class="opt-ru${R.ruShown ? '' : ' hide'}">${esc(L(o.ru))}</small></span>`;
        btn.onclick = e => { e.stopPropagation(); sfx('next'); haptic(); done(i); };
        box.appendChild(btn);
      });
    };
    R.onRu = () => box.querySelectorAll('.opt-ru').forEach(x => x.classList.toggle('hide', !R.ruShown));
    R.onLevel();
  });
}

function openClue(k) {
  return new Promise(resolve => {
    const cover = { line: R.line, helped: R.helped, ruUsed: R.ruUsed, tapped: R.tapped, onLevel: R.onLevel };
    const c = ep.clues[k];
    world.shot(k);
    const card = $('card'), el = card.firstElementChild;
    el.innerHTML = `<div class="icon">${c.icon}</div><h2>${esc(c.title)}</h2>${c.doc ? `<div class="doc">${esc(c.doc)}</div>` : ''}
      <div class="txt"></div><div class="ru hide"></div>
      <div class="row"><button class="btn" id="cl-ru" style="flex:none" aria-label="Перевод всей улики" aria-expanded="false">Перевод</button><button class="btn" id="cl-say" style="flex:none">🔊</button><button class="btn pri" id="cl-ok">${R.found.has(k) ? 'Закрыть' : ep.clueOk || 'В досье ✓'}</button></div>`;
    const line = { who: 'narr', text: c.text, ru: c.ru };
    R.line = line; R.helped = R.ruUsed = !!S.translate; R.tapped = new Set();
    const paint = () => {
      renderTokens(el.querySelector('.txt'), L(c.text), { onTap: lineHelped });
      el.querySelector('.ru').textContent = L(c.ru);
      el.querySelector('.ru').classList.toggle('hide', !S.translate);
      el.querySelector('#cl-ru').setAttribute('aria-expanded', S.translate);
    };
    const listen = () => c.cue ? sfx(c.cue) : playLine(ep.chars[c.who || 'narr'].voice, L(c.audioText ?? c.text));
    R.onLevel = changed => { paint(); if (changed && !c.cue) listen(); };
    paint();
    el.querySelector('#cl-ru').onclick = () => { setTranslation(!S.translate); paint(); };
    el.querySelector('#cl-say').onclick = listen;
    el.querySelector('#cl-ok').onclick = () => {
      stopLine();
      const isNew = !R.found.has(k);
      if (isNew) { R.found.add(k); finishLine(); sfx('clue'); haptic('medium'); } else { R.line = null; hidePop(); }
      Object.assign(R, cover);
      R.ruShown = !!S.translate;
      if (R.line) {
        R.helped ||= S.translate; R.ruUsed ||= S.translate;
        renderLine(R.line, true); R.onRu?.();
      }
      card.classList.add('hide'); resolve(isNew);
    };
    card.classList.remove('hide');
    if (!c.cue && !c.who) sfx('paper');
    listen();
  });
}

async function exploreBeat(b, advance) {
  const all = b.clues || Object.keys(ep.clues);
  const views = b.views;
  let view = views ? Math.floor(views.length / 2) : 0;
  const restoreView = () => world.shot(views ? views[view] : 'wide');
  restoreView(); world.setSpeaker(null);
  const run = R.run;
  let busy = false, finish, hintTimer, counted = b.need.filter(k => R.found.has(k)).length, turnButtons = [];
  const doneP = new Promise(r => { finish = r; });
  const paint = () => {
    world.setExplore(all, R.found);
    const n = b.need.filter(k => R.found.has(k)).length;
    advance(n - counted);
    counted = n;
    const cnt = $('ex-count'); if (cnt) cnt.textContent = `${n}/${b.need.length}`;
    if (n >= b.need.length) finish();
  };
  const turn = direction => {
    if (busy || run !== R.run) return;
    clearTimeout(hintTimer);
    view = Math.max(0, Math.min(views.length - 1, view + direction));
    turnButtons.forEach((button, i) => { button.disabled = i === 0 ? view === 0 : view === views.length - 1; });
    restoreView();
  };
  world.onTap(async k => {
    if (busy) return;
    clearTimeout(hintTimer);
    busy = true;
    world.setExplore([], R.found);
    await openClue(k);
    if (run !== R.run) return;
    busy = false;
    restoreView();
    paint();
  }, views?.length > 1 ? turn : null);
  const line = { who: 'narr', text: b.hint, ru: b.hintRu, noCount: true };
  // some things may be off screen (phones, very wide windows): tell the player the scene moves
  if (!views) setTimeout(() => { if (run === R.run && world.hidden(b.need.filter(k => !R.found.has(k))).length) toast('👆 Проведи по сцене влево или вправо, чтобы осмотреться', 2600); }, 900);
  const p = present(line, (box, done) => {
    const c = document.createElement('div'); c.className = 'btn explore-count'; c.style.flex = 'none'; c.innerHTML = `🔎 ${b.countLabel || 'Улики'}: <b id="ex-count">0/${b.need.length}</b>`;
    const h = document.createElement('button'); h.className = 'btn explore-hint'; h.style.flex = 'none'; h.textContent = '💡 Подсказка';
    h.onclick = e => {
      e.stopPropagation();
      if (busy) return;
      const k = b.need.find(x => !R.found.has(x));
      if (!k) return;
      clearTimeout(hintTimer);
      world.shot(k); toast('Посмотри сюда 👀');
      hintTimer = setTimeout(() => { if (run === R.run) restoreView(); }, 2200);
    };
    box.append(c, h);
    if (views?.length > 1) {
      const nav = document.createElement('div');
      nav.className = 'search-views';
      turnButtons = ['← Осмотреть слева', 'Осмотреть справа →'].map((label, i) => {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'btn'; button.textContent = label;
        button.onclick = e => { e.stopPropagation(); turn(i === 0 ? -1 : 1); };
        nav.append(button);
        return button;
      });
      box.prepend(nav);
      turn(0);
    }
    doneP.then(() => done());
  });
  paint();
  await p;
  world.setExplore(null); world.onTap(null);
  toast(b.doneToast || '🗂️ Все улики в досье');
}

// ---------------------------------------------------------------- "Do it by the instruction": tap the right thing in the scene
async function taskBeat(b, advance, part) {
  const run = R.run;
  const done = new Set(b.steps.slice(0, part.step || 0).map(step => step.do));
  world.setSpeaker(null);
  for (let si = part.step || 0; si < b.steps.length; si++) {
    const st = b.steps[si];
    let wrong = 0;
    const showTargets = () => {
      world.shot(b.shot);
      world.setExplore(b.targets, done, 'dot');
      if (world.hidden(b.targets).length) world.frame(b.targets);
    };
    showTargets();
    let hintTimer;
    const showHint = () => {
      clearTimeout(hintTimer);
      world.peek(st.do); world.setExplore([st.do], done, 'dot'); toast('Вот это 👀');
      hintTimer = setTimeout(() => { if (run === R.run) showTargets(); }, 2200);
    };
    await present({ who: b.who, text: st.text, ru: st.ru, sceneTask: true }, (box, fin) => {
      const info = document.createElement('div'); info.className = 'stmt';
      info.innerHTML = `Шаг ${si + 1}/${b.steps.length} · <span class="ok">нажми в сцене</span>`;
      const h = document.createElement('button'); h.className = 'btn'; h.style.flex = 'none'; h.textContent = '💡 Подсказка';
      h.onclick = e => { e.stopPropagation(); R.helped = true; showHint(); };
      box.append(info, h);
      world.onTap(k => {
        if (k === st.do) {
          clearTimeout(hintTimer);
          clearTimeout(toastT);
          $('toast').classList.add('hide');
          world.onTap(null);
          sfx(st.sound || 'click'); haptic('medium'); world.fx('press', k);
          setTimeout(fin, storyId === 'b' ? 215 : 450);
          return;
        }
        sfx('bad'); haptic('rigid'); world.fx('wrongPress', k);
        const feedback = st.wrong || b.wrong;
        toast(`✋ ${esc(L(feedback?.text) || 'Try the marked control.')}<br><small>${esc(L(feedback?.ru) || 'Попробуй нажать на отмеченный элемент.')}</small>`, 2400);
        if (++wrong >= 2) { R.helped = true; showHint(); }
      });
    });
    if (run !== R.run) return;
    done.add(st.do);
    part.step = si + 1;
    advance();
  }
  world.setExplore(null); world.onTap(null);
  sfx('ok');
}

// ---------------------------------------------------------------- a radio message breaks up: pick the word lost in the static
const mapText = (t, f) => typeof t === 'string' ? f(t) : Object.fromEntries(Object.entries(t).map(([k, v]) => [k, f(v)]));
export const decodeGap = t => mapText(t, v => v.replace(/\{([^}]+)\}/g, '___'));
export const decodeFull = t => mapText(t, v => v.replace(/\{([^}]+)\}/g, '[$1]'));
async function decodeBeat(b, part, persist) {
  const run = R.run;
  const radio = b.mode !== 'word';
  if (radio && !part.solved) fxBeat({ fx: 'static' });
  while (!part.solved) {
    const pickd = await present({ who: b.who, shot: b.shot, text: decodeGap(b.text), ru: b.ru, noCount: true }, (box, done) => {
      R.onLevel = () => {
        const answer = L(b.text).match(/\{([^}]+)\}/)?.[1];
        const opts = shuffle(Array.isArray(b.options) ? b.options : b.options[level()] || b.options.a1);
        const info = document.createElement('div'); info.className = 'stmt'; info.textContent = radio ? '📡 Помехи! Какое слово пропало?' : 'Какое слово пропущено?';
        box.replaceChildren(info);
        opts.forEach((o, n) => { const btn = document.createElement('button'); btn.className = 'btn choice'; btn.innerHTML = `<span class="n">${n + 1}</span><span>${esc(o)}</span>`; btn.onclick = e => { e.stopPropagation(); done(o === answer); }; box.appendChild(btn); });
      };
      R.onLevel();
    });
    if (run !== R.run) return;
    if (pickd) { part.solved = true; persist(); sfx('ok'); haptic('medium'); break; }
    sfx('bad'); haptic('rigid'); R.helped = true; toast(radio ? 'Не то слово. Послушай ещё раз 🎧' : 'Не то слово. Попробуй ещё раз', 2000);
  }
  await present({ who: b.who, shot: b.shot, text: decodeFull(b.text), ru: b.ru });
}

// Keep the last finished chapter intact until a replay reaches its own ending.
function applyChoice(option) {
  if (option.flag) R.storyFlags.add(option.flag);
  const run = R.run;
  for (const [id, delta] of Object.entries(option.rel || {})) {
    R.relationships[id] = (R.relationships[id] || 0) + delta;
    const name = esc(ep.chars[id].name);
    const message = delta > 0 ? `❤️ ${name} это запомнит` : `💔 ${name}: не лучший ответ`;
    setTimeout(() => { if (R.run === run) toast(message, 1800); }, 350);
  }
}

function saveChapterChoices() {
  const flagsInChapter = ep.beats.flatMap(beat => beat.options || beat.msgs?.flatMap(msg => msg.reply || []) || [])
    .map(option => option.flag).filter(Boolean);
  if (!ep.rel && !flagsInChapter.length) return;
  const story = S.stories[storyId] ||= {};
  if (ep.rel) (story.relEp ||= {})[ep.id] = R.relationships;
  const flags = story.flags ||= {};
  for (const flag of flagsInChapter) delete flags[flag];
  for (const flag of R.storyFlags) flags[flag] = true;
}

function relOf(id) {
  return Object.entries(S.stories[storyId]?.relEp || {}).reduce((total, [episode, values]) => {
    const entry = episodeById(episode);
    return episode === ep.id || (entry && episodeSave(entry)?.done) ? total + (values[id] || 0) : total;
  }, 0);
}

// ---------------------------------------------------------------- the hero's phone: a chat with short messages (reading, slang, emoji)
let refreshChat = () => {};
async function chatBeat(b, advance, part) {
  const run = R.run;
  dlg.classList.add('hidden'); hidePop();
  const ph = $('phone'), c = ep.chars[b.with], img = world.portraits[b.with];
  ph.innerHTML = `<div class="ph"><div class="ph-top"><span class="av" style="background-image:url(${img || ''});--c:${c.color}"></span><span><b>${esc(c.name)}</b><small>${esc(L(b.title) || 'online')}</small></span></div><div class="ph-msgs"></div><div class="ph-foot"></div></div>`;
  ph.classList.remove('hide');
  const msgs = ph.querySelector('.ph-msgs'), foot = ph.querySelector('.ph-foot');
  const scroll = () => { msgs.scrollTop = msgs.scrollHeight; };
  const rows = [];
  let paintReplies;
  const paintRow = ({ message, text, ru, button, line }) => {
    if (button) {
      renderTokens(text, L(message.text), { onTap: tok => { if (R.line === line) lineHelped(tok); } });
      ru.textContent = L(message.ru);
      ru.classList.toggle('hide', !S.translate);
      button.setAttribute('aria-expanded', S.translate);
    } else text.textContent = plain(L(message.text));
  };
  refreshChat = () => {
    for (const row of rows) paintRow(row);
    paintReplies?.();
    scroll();
  };
  let explanationRequested;
  const previous = part.replies ||= [];
  for (const [index, message] of b.msgs.entries()) {
    const restored = index < (part.step || 0);
    const m = message.explanation && message.explanation.for === explanationRequested
      ? { ...message, ...message.explanation }
      : message;
    if (m.from) {
      const typing = document.createElement('div'); typing.className = 'bub in typing'; typing.innerHTML = '<i></i><i></i><i></i>';
      if (!restored) { msgs.appendChild(typing); scroll(); await sleep(850); }
      if (run !== R.run) return;
      typing.remove();
      const currentMessage = { who: m.from, text: m.text, ru: m.ru };
      if (!restored) {
        R.line = currentMessage; R.helped = R.ruUsed = !!S.translate; R.tapped = new Set();
      }
      const d = document.createElement('div'); d.className = 'bub in';
      const t = document.createElement('div');
      const ru = document.createElement('div'); ru.className = 'bru hide';
      const rb = document.createElement('button'); rb.className = 'rb'; rb.textContent = 'Перевод';
      rb.setAttribute('aria-label', 'Перевод всего сообщения');
      rb.onclick = e => {
        e.stopPropagation();
        setTranslation(!S.translate);
        refreshChat();
      };
      const row = { message: m, text: t, ru, button: rb, line: currentMessage };
      rows.push(row); paintRow(row);
      d.append(t, ru, rb); msgs.appendChild(d); scroll();
      if (restored) continue;
      sfx('beep'); haptic();
      await new Promise(res => {
        foot.innerHTML = '<button class="btn pri">Дальше ▸</button>';
        nextLine = foot.firstChild.onclick = () => {
          nextLine = null;
          hidePop();
          foot.replaceChildren();
          sfx('next');
          res();
        };
      });
      if (run !== R.run) return;
      finishLine();
    } else if (m.reply) {
      const selected = restored ? previous[index] : await new Promise(res => {
        paintReplies = () => {
          foot.replaceChildren();
          m.reply.forEach((o, i) => { const btn = document.createElement('button'); btn.className = 'btn choice'; btn.innerHTML = `<span class="n">${i + 1}</span><span>${esc(plain(L(o.text)))}<small class="opt-ru${S.translate ? '' : ' hide'}">${esc(L(o.ru))}</small></span>`; btn.onclick = () => { sfx('next'); haptic(); res(i); }; foot.appendChild(btn); });
        };
        paintReplies();
      });
      if (run !== R.run) return;
      foot.innerHTML = '';
      paintReplies = null;
      const picked = m.reply[selected];
      const d = document.createElement('div'); d.className = 'bub out';
      const text = picked.image ? document.createElement('div') : d;
      if (picked.image) {
        const image = document.createElement('img');
        image.className = 'bub-image';
        image.src = picked.image.src;
        image.alt = picked.image.alt;
        d.append(image, text);
      }
      const row = { message: picked, text };
      rows.push(row); paintRow(row); msgs.appendChild(d); scroll();
      explanationRequested = picked.ask;
      if (restored) continue;
      previous[index] = selected;
      applyChoice(picked);
    }
    part.step = index + 1;
    advance();
    if (m.reply) await sleep(500);
    if (run !== R.run) return;
  }
  await sleep(500);
  if (run === R.run) { ph.classList.add('hide'); refreshChat = () => {}; }
}

// ---------------------------------------------------------------- screen and room effects
async function fxBeat(b) {
  if (b.shot) {
    dlg.classList.add('hidden');
    const run = R.run;
    await world.shot(b.shot);
    if (run !== R.run) return;
  }
  const veil = $('veil');
  if (b.fx === 'black') { veil.className = 'black'; return; }
  if (b.fx === 'clear') { veil.className = ''; return; }
  if (b.fx === 'eyes') { dlg.classList.add('hidden'); veil.className = 'eyes'; await sleep(2600); veil.className = ''; return; }
  if (b.fx === 'static') { sfx('static'); veil.className = ''; void veil.offsetWidth; veil.className = 'static'; setTimeout(() => { if (veil.className === 'static') veil.className = ''; }, 900); return; }
  if (b.fx === 'quiet' || b.fx === 'restore-music') {
    setMusic(b.fx === 'restore-music' && S.music);
    return;
  }
  if (b.fx === 'shake') { world.shake(0.4); haptic('heavy'); return; }
  if (b.fx === 'alarm' && b.v) sfx('alarm');
  if (b.fx === 'lights' && b.v === 'off') sfx('hum');
  if (b.fx === 'channel') sfx('click');
  const effect = world.fx(b.fx, b.v);
  if (effect?.then) await effect;
  const cueDuration = { demo: 1550, 'second-take': 1550, knocks: 650, 'door-knocks': 1950, 'window-light': 5900,
    'camden-piano': 1950, 'camden-close': 1950, 'camden-room': 2400, 'camden-promo': 2600, 'camden-leo': 2100 }[b.fx];
  if (cueDuration) {
    sfx(b.fx);
    await sleep(cueDuration);
  }
}

function pickEvidence(sub = 'Какая улика опровергает эти слова?', statement) {
  return new Promise(resolve => {
    const ov = $('sheet'), el = ov.firstElementChild;
    el.innerHTML = `<div class="hd"><h2>Предъявить улику</h2><button class="ib" id="ev-x">✕</button></div>
      <div class="tabs"><span style="color:var(--muted);font-size:14px">${sub}</span></div>
      ${statement ? `<div class="evidence-statement">«${esc(plain(L(statement.text)))}»${S.translate ? `<small>${esc(L(statement.ru))}</small>` : ''}</div>` : ''}
      <div class="bd">${[...R.found].map(k => `<button class="ev pick" data-k="${k}"><span class="i">${ep.clues[k].icon}</span><span><b>${esc(ep.clues[k].title)}</b><br><small style="color:var(--muted)">${esc(plain(L(ep.clues[k].text)))}</small></span></button>`).join('')}</div>`;
    ov.classList.remove('hide');
    el.querySelector('#ev-x').onclick = () => { ov.classList.add('hide'); resolve(null); };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { ov.classList.add('hide'); resolve(b.dataset.k); });
  });
}

async function recordEvidence(message) {
  sfx('clue'); haptic('light');
  toast(message, 1400);
  await sleep(400);
}

async function interrogateBeat(b, advance, part, persist) {
  const run = R.run;
  let wrong = 0, wi = 0;
  const examiner = b.examiner || 'reyes';
  const examinerShot = b.examiner ? b.shot : 'reyes';
  for (let ri = part.round || 0; ri < b.rounds.length; ri++) {
    const sts = b.rounds[ri].statements;
    const solved = new Set(part.solved);
    const lies = sts.map((s, i) => s.lie ? i : -1).filter(i => i >= 0);
    let i = part.statement || 0;
    while (lies.some(j => !solved.has(j))) {
      const st = sts[i];
      if (part.after == null) {
        const res = await present({ who: b.who, shot: b.shot, text: st.text, ru: st.ru, anim: i % 2 ? 'talk' : undefined, noCount: true }, (box, done) => {
          const info = document.createElement('div'); info.className = 'stmt';
          info.innerHTML = `Показание ${i + 1}/${sts.length} · Раунд ${ri + 1}/${b.rounds.length}<span class="dots">${sts.map((_, j) => `<i class="${solved.has(j) ? 'done' : j === i ? 'on' : ''}"></i>`).join('')}</span>${solved.has(i) ? ' · <span class="ok">✓ опровергнуто</span>' : ''}`;
          const help = document.createElement('div'); help.className = 'stmt-help';
          help.textContent = 'Листай показания стрелками. Если улика опровергает эту фразу, предъяви её. Порядок свободный.';
          const prev = document.createElement('button'); prev.className = 'btn nav'; prev.textContent = '◀';
          const next = document.createElement('button'); next.className = 'btn nav'; next.textContent = '▶';
          prev.setAttribute('aria-label', 'Предыдущее показание');
          next.setAttribute('aria-label', 'Следующее показание');
          const obj = document.createElement('button'); obj.className = 'btn obj'; obj.textContent = 'Предъявить улику';
          prev.onclick = e => { e.stopPropagation(); sfx('next'); done(-1); };
          next.onclick = e => { e.stopPropagation(); sfx('next'); done(1); };
          obj.onclick = e => { e.stopPropagation(); done('obj'); };
          obj.disabled = solved.has(i);
          box.append(info, help, prev, obj, next);
        });
        if (run !== R.run) return;
        if (typeof res === 'number') {
          part.statement = i = (i + res + sts.length) % sts.length;
          persist();
          continue;
        }
        const clue = await pickEvidence(undefined, st);
        if (run !== R.run) return;
        if (!clue) continue;
        if (!st.lie || st.lie !== clue) {
          sfx('bad'); haptic('rigid'); wrong++;
          toast('Улика не опровергает текущую фразу. Можно проверить другое показание.');
          if (wrong >= 2) {
            await present({ ...WRONG[wi++ % WRONG.length], who: examiner, shot: examinerShot, noCount: true });
            await present({ who: examiner, anim: 'think', ...(b.hint || HINT), shot: examinerShot, noCount: true });
            wrong = 0;
          }
          world.shot(b.shot);
          continue;
        }
        part.after = 0;
        advance();
        await recordEvidence('✓ Противоречие записано в досье');
      }
      for (let ai = part.after; ai < st.after.length; ai++) {
        const a = st.after[ai];
        await present({ ...a, shot: a.shot || (world.present(a.who) && a.who !== 'reyes' ? a.who : 'reyes') });
        if (run !== R.run) return;
        part.after = ai + 1;
        advance();
      }
      delete part.after;
      solved.add(i);
      part.solved = [...solved];
      part.statement = i = (i + 1) % sts.length;
      wrong = 0;
      persist();
      world.shot(b.shot);
    }
    part.round = ri + 1;
    part.statement = 0;
    part.solved = [];
    persist();
  }
}

async function recallBeat(b) {
  const due = shuffle(dueWords().filter(k => trackedInfo(k)?.cloze)).slice(0, b.max || 1);
  if (!due.length) return;
  const shot = b.shot || 'reyes';
  await present({ ...RECALL_INTRO, who: b.who, shot, noCount: true });
  for (const k of due) {
    const info = trackedInfo(k);
    const others = shuffle(trackedKeys().filter(x => x !== k && trackedInfo(x).form !== info.form)).slice(0, 2).map(x => trackedInfo(x).form);
    const opts = shuffle([info.form, ...others]);
    const ans = await present({ who: b.who, shot, text: info.cloze.text, ru: info.cloze.ru, noCount: true }, (box, done) => {
      opts.forEach((o, n) => { const btn = document.createElement('button'); btn.className = 'btn choice'; btn.innerHTML = `<span class="n">${n + 1}</span><span>${esc(o)}</span>`; btn.onclick = e => { e.stopPropagation(); done(o); }; box.appendChild(btn); });
    });
    const ok = ans === info.form;
    meet(k, !ok, ep.id); save();
    if (ok) { sfx('ok'); await present({ ...RECALL_OK, who: b.who, noCount: true }); }
    else { sfx('bad'); await present({ who: b.who, text: `Not quite. It's "${info.form}". No worries!`, ru: `Не совсем. Ответ: «${info.form}» (${info.ru}). Ничего страшного!`, noCount: true }); }
  }
}

export function ask(html, yes, no) {
  return new Promise(res => {
    const ov = $('ask'), el = ov.firstElementChild;
    el.innerHTML = `${html}<div class="row"><button class="btn" id="ak-n">${no}</button><button class="btn pri" id="ak-y">${yes}</button></div>`;
    ov.classList.remove('hide');
    el.querySelector('#ak-y').onclick = () => { ov.classList.add('hide'); res(true); };
    el.querySelector('#ak-n').onclick = () => { ov.classList.add('hide'); res(false); };
  });
}
async function maybeAdjust() {
  if (R.asked || S.placing || R.al < 12) return;
  const ratio = R.ac / R.al, i = LEVELS.indexOf(level());
  if (ratio >= 0.85 && i < 2 && S.keepUp !== level()) {
    R.asked = true;
    if (S.auto || await ask(`<h2>Тебе легко 💪</h2><p>Ты понял(а) ${Math.round(ratio * 100)}% реплик без перевода. Сделать текст сложнее (${LEVEL_NAME[LEVELS[i + 1]]})?</p>`, 'Да, сложнее', 'Оставить')) { S.level = LEVELS[i + 1]; save(); paintLevel(); toast(`Уровень текста: <b>${LEVEL_NAME[level()]}</b>`); }
    else if (!S.auto) { S.keepUp = level(); save(); }   // said no: don't ask again at this level
  } else if (ratio < 0.4 && i > 0 && S.keepDown !== level()) {
    R.asked = true;
    if (S.auto || await ask(`<h2>Сделать попроще?</h2><p>Ты часто открываешь перевод, и это нормально. Можно упростить текст (${LEVEL_NAME[LEVELS[i - 1]]}), история не изменится.</p>`, 'Да, проще', 'Оставить')) { S.level = LEVELS[i - 1]; save(); paintLevel(); toast(`Уровень текста: <b>${LEVEL_NAME[level()]}</b>`); }
    else if (!S.auto) { S.keepDown = level(); save(); }
  }
}


// ---------------------------------------------------------------- "Previously on…": polaroids over a sepia, blurred scene
async function recapBeat(b, advance, part) {
  const run = R.run;
  document.body.classList.add('flashback');
  const rc = $('recap');
  rc.innerHTML = `<div class="rt">Previously on<b>${esc(ep.story)}</b></div><div class="pol hide"></div>`;
  rc.classList.remove('hide'); sfx('paper');
  await sleep(1500);
  if (run !== R.run) return;
  const pol = rc.querySelector('.pol');
  rc.querySelector('.rt').classList.add('small');
  for (let index = part.step || 0; index < b.frames.length; index++) {
    const f = b.frames[index];
    pol.innerHTML = `<div class="ic">${f.icon}</div>${f.doc ? `<div class="dc">${esc(f.doc)}</div>` : ''}`;
    pol.style.setProperty('--r', (Math.random() * 8 - 4).toFixed(1) + 'deg');
    pol.classList.remove('hide', 'in'); void pol.offsetWidth; pol.classList.add('in');
    sfx('paper');
    await present({ who: 'narr', text: f.text, ru: f.ru, noCount: true });
    if (run !== R.run) return;
    part.step = index + 1;
    advance();
  }
  rc.classList.add('hide'); document.body.classList.remove('flashback');
}

// ---------------------------------------------------------------- change location: fade through black + a typewritten caption
function caption(text) {
  const c = $('caption');
  c.innerHTML = `<span>${esc(text)}</span>`; c.classList.remove('hide', 'go'); void c.offsetWidth; c.classList.add('go');
  clearTimeout(caption.t); caption.t = setTimeout(() => c.classList.add('hide'), 3600);
}
async function sceneBeat(b) {
  const run = R.run;
  dlg.classList.add('hidden'); hidePop();
  const key = sceneKey(ep.scenes[b.to]);
  if (world.location !== key) { sfx('whoosh'); lastWho = null; lastPhone = false; }
  await world.enter(key, b.shot || 'establish', false, b.reset);
  if (run !== R.run) return;
  if (b.caption) { caption(b.caption); await sleep(storyId === 'b' ? 680 : 1700); }
}

// ---------------------------------------------------------------- final accusation: who did it, then prove when and how we know
async function accuseBeat(b, advance, part) {
  const run = R.run;
  while (!part.suspect) {
    const pick = await present({ who: b.who, shot: b.shot, ...b.ask, noCount: true }, (box, done) => {
      const grid = document.createElement('div'); grid.className = 'suspects';
      for (const id of b.suspects) {
        const c = ep.chars[id], img = world.portraits[id];
        const btn = document.createElement('button'); btn.className = 'sus';
        btn.style.setProperty('--c', c.color);
        btn.innerHTML = `<span class="ph" style="background-image:url(${img || ''})"></span><b>${esc(c.name)}</b><small>${esc(c.role || '')}</small>`;
        btn.onclick = e => { e.stopPropagation(); sfx('next'); haptic(); done(id); };
        grid.appendChild(btn);
      }
      box.appendChild(grid);
    });
    if (run !== R.run) return;
    if (pick === b.culprit) {
      part.suspect = true;
      advance();
      sfx('ok'); world.play(b.culprit, 'no');
      break;
    }
    sfx('bad'); haptic('rigid');
    await present({ who: b.who, shot: b.shot, anim: 'no', ...b.wrong[pick], noCount: true });
  }
  for (let index = part.proofs || 0; index < b.proofs.length; index++) {
    const pr = b.proofs[index];
    for (;;) {
      await present({ who: b.who, shot: b.shot, anim: 'fold', text: pr.text, ru: pr.ru, noCount: true }, (box, done) => {
        const btn = document.createElement('button'); btn.className = 'btn obj'; btn.textContent = '🗂️ SHOW EVIDENCE';
        btn.onclick = e => { e.stopPropagation(); done(); };
        box.appendChild(btn);
      });
      if (run !== R.run) return;
      const k = await pickEvidence('Покажи улику, которая это доказывает');
      if (!k) continue;
      if (k === pr.answer) { part.proofs = index + 1; advance(); sfx('clue'); haptic('medium'); world.shake(0.25); break; }
      sfx('bad'); haptic('rigid');
      await present({ who: b.who, shot: b.shot, anim: 'no', ...b.wrongProof, noCount: true });
    }
  }
  await recordEvidence('✓ Вывод подтверждён уликами');
  await present({ who: b.who, shot: b.shot, anim: 'point', ...b.ok });
}

// ---------------------------------------------------------------- CASE CLOSED rubber stamp
async function stampBeat(b) {
  dlg.classList.add('hidden'); hidePop();
  const st = $('stamp');
  st.innerHTML = `<span>${esc(b.text)}</span>`; st.classList.remove('hide', 'go'); void st.offsetWidth; st.classList.add('go');
  await sleep(380); sfx('stamp'); haptic('heavy'); world.shake(0.35);
  await sleep(2100);
  st.classList.add('hide');
}

// ---------------------------------------------------------------- in-episode notebook & dossier
function notebook(tab = 'saved') {
  const ov = $('sheet'), el = ov.firstElementChild;
  const ev = R.found.size ? [...R.found].map(k => `<div class="ev"><span class="i">${ep.clues[k].icon}</span><span><b>${esc(ep.clues[k].title)}</b><br><small style="color:var(--muted)">${esc(plain(L(ep.clues[k].text)))}</small></span></div>`).join('') : '<div class="empty">Улик пока нет</div>';
  el.innerHTML = `<div class="hd"><h2>${tab === 'ev' ? '🗂️ Досье' : '📓 Блокнот'}</h2><button class="ib" id="nb-x">✕</button></div>
    <div class="tabs"><button data-t="saved" class="${tab === 'saved' ? 'on' : ''}">Мои слова · ${Object.keys(S.savedWords).length}</button><button data-t="ev" class="${tab === 'ev' ? 'on' : ''}">Улики · ${R.found.size}</button></div>
    <div class="bd">${tab === 'ev' ? ev : ''}</div>`;
  ov.classList.remove('hide');
  el.querySelector('#nb-x').onclick = () => ov.classList.add('hide');
  el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => notebook(b.dataset.t));
  if (tab === 'saved') renderSavedWords(el.querySelector('.bd'), () => notebook('saved'));
}
$('b-note').onclick = () => { sfx('tap'); notebook(); };
$('b-ev').onclick = () => { sfx('tap'); notebook('ev'); };
$('b-home').onclick = async () => {
  sfx('tap');
  const message = progressMode === 'local' ? 'Продолжишь с того же места.' : 'Сможешь продолжить, пока мини-приложение открыто.';
  if (await ask(`<h2>Выйти из эпизода?</h2><p>${message}</p>`, 'Выйти', 'Остаться')) exit();
};

// ---------------------------------------------------------------- summary
function finish() {
  dlg.classList.add('hidden'); document.body.classList.remove('cine');
  world.shot('wide'); world.setSpeaker(null); sfx('end');
  saveChapterChoices();
  const days = markDay();
  const pct = R.lines ? Math.round(R.clean / R.lines * 100) : 0;
  finishEpisode(ep.id, pct, episodeById(ep.id)?.revision);
  const ov = $('sum'), el = ov.firstElementChild;
  el.innerHTML = `<h2>${esc(ep.endTitle || ep.part + ' closed')}</h2>
    <div class="big"><div><b>${pct}%</b><small>понял(а) без перевода</small></div><div><b>${Object.keys(ep.words).length}</b><small>новых слов и фраз</small></div><div><b>🔥 ${days}</b><small>${days === 1 ? 'день' : 'дней'} подряд</small></div></div>
    ${Object.keys(ep.words).map(k => { const w = S.words[k], info = ep.words[k]; return `<div class="wd"><div><b>${esc(info.form)}</b><div class="ex">${esc(info.ru)}</div></div><div class="m">${MASTERY[mastery(w)]}<small>${w ? (daysUntil(w) ? `повтор через ${daysUntil(w)} дн.` : 'пора повторить') : 'не встретилось'}</small></div></div>`; }).join('')}
    ${ep.rel ? `<div class="rel">${ep.rel.map(id => { const n = relOf(id); return `<span style="--c:${ep.chars[id].color}"><b>${esc(ep.chars[id].name)}</b>${'❤️'.repeat(Math.max(0, Math.min(3, n)))}${n <= 0 ? '🤍' : ''}<small>${n > 1 ? 'тепло' : n === 1 ? 'симпатия' : n === 0 ? 'нейтрально' : 'прохладно'}</small></span>`; }).join('')}</div>` : ''}
    ${hooks.onClub ? '<button class="btn pri demo-club" id="sm-club">Узнать о клубе</button>' : `<div class="teaser">${ep.icon || '🕵'} ${esc(L(ep.teaser))}<div style="font-family:Inter,sans-serif;font-size:13px;color:#d9a7c0;margin-top:4px">${esc(L(ep.teaserRu))}</div></div>`}
    <div class="row"><button class="btn" id="sm-nb" style="text-align:center;flex:none">📓</button><button class="btn pri" id="sm-home">Готово</button></div>
    <p style="color:var(--muted);font-size:12px;text-align:center;margin:10px 0 0">Эти слова снова встретятся в следующих эпизодах.</p>`;
  ov.classList.remove('hide');
  if (hooks.onClub) el.querySelector('#sm-club').onclick = () => {
    exit(true);
    hooks.onClub();
  };
  else playLine(ep.chars.narr.voice, L(ep.teaser));
  el.querySelector('#sm-nb').onclick = () => notebook();
  el.querySelector('#sm-home').onclick = () => { ov.classList.add('hide'); exit(true); };
}

function exit(completed = false) {
  R.run++; stopLine(); duck(false); ambience(false); hidePop(); clearInterval(R.typing);
  nextLine = null;
  refreshChat = () => {};
  for (const id of ['card', 'sheet', 'sum', 'ask', 'recap', 'caption', 'stamp', 'phone']) $(id).classList.add('hide');
  $('veil').className = '';
  document.body.classList.remove('flashback');
  dlg.classList.add('hidden'); document.body.classList.remove('cine', 'playing');
  $('top').classList.add('hide');
  world?.setExplore(null); world?.onTap(null); world?.pause(true);
  hooks.onExit?.(completed);
}

// ---------------------------------------------------------------- loading + runner
// loads the episode data and the story's 3D scene; onProgress(0..1)
export async function prepare(entry, onProgress) {
  const [{ default: mod }, w] = await Promise.all([entry.load(), getStage()]);
  registerWords(mod.words, mod.id);
  const st = STORY[entry.story], scenes = Object.values(mod.scenes);
  w.checkContext();
  const [builders] = await Promise.all([
    Promise.all(scenes.map(sc => st.locs[sc.loc]())),
    w.preloadAssets(mod.chars, p => onProgress?.(p * 0.7)),
  ]);
  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    await w.load(sceneKey(sc), builders[i], { chars: mod.chars, cast: sc.cast, mood: sc.mood }, p => onProgress?.(0.7 + 0.3 * (i + p) / (scenes.length + 0.2)));
  }
  await w.makePortraits(mod.chars);
  onProgress?.(1);
  return mod;
}

function episodeLayout(beats) {
  return JSON.stringify(beats.map(b => [b.type, b.label, b.goto, b.to, b.fx, b.id, b.steps?.map(s => s.do),
    b.need, b.msgs?.map(m => m.reply?.length || 0), b.frames?.length,
    b.rounds?.map(r => r.statements.map(s => [s.lie, s.after?.length])), b.proofs?.map(p => p.answer)]));
}

async function restoreScene(route, i, part, run) {
  for (const index of route) {
    if (run !== R.run) return;
    const beat = ep.beats[index];
    if (beat.type === 'scene') await world.enter(sceneKey(ep.scenes[beat.to]), beat.shot || 'establish', true, beat.reset);
    if (beat.type === 'fx') {
      if (beat.shot) await world.shot(beat.shot, true);
      if (beat.fx === 'black' || beat.fx === 'clear') $('veil').className = beat.fx === 'black' ? 'black' : '';
      else if (['quiet', 'restore-music'].includes(beat.fx)) setMusic(beat.fx === 'restore-music' && S.music);
      else await world.restoreEffect(beat.fx, beat.v);
    }
    if (beat.type === 'task') for (const step of beat.steps) await world.restoreEffect('press', step.do);
  }
  const beat = ep.beats[i];
  if (beat.type === 'task') for (const step of beat.steps.slice(0, part.step || 0)) await world.restoreEffect('press', step.do);
}

async function runEpisode(mod, story, h) {
  ep = mod; hooks = h; world = await getStage(); storyId = story;
  world.checkContext();
  document.body.dataset.story = story; document.body.dataset.episode = mod.id; setMood(STORY[story].mood); $('veil').className = '';
  // start in the first location (the one the first scene beat names, or the only one)
  const firstScene = mod.beats.find(b => b.type === 'scene');
  const firstKey = sceneKey(mod.scenes[firstScene ? firstScene.to : Object.keys(mod.scenes)[0]]);
  const firstState = firstScene?.reset;
  await world.enter(firstKey, firstScene?.shot || 'establish', true,
    (firstState && firstState !== true ? firstState : mod.initialSceneState) || true);
  world.pause(false);
  unlock(); startRain(); startMusic(); setMusic(S.music); ambience(true);
  voiceState.on = S.voice; paintVoice();
  resetRun(); hidePop(); R.run++;
  const run = R.run;
  lastWho = null; lastPhone = false;
  document.body.classList.add('playing');
  $('top').classList.remove('hide'); $('ep-title').textContent = ep.story; $('ep-part').textContent = `${ep.part} · ${ep.title}`;
  paintLevel();
  const beats = ep.beats;
  const layout = episodeLayout(beats);
  const entry = episodeById(ep.id) || { id: ep.id, revision: 1 };
  const stored = episodeCheckpoint(entry);
  const checkpoint = stored?.layout === layout && beats[stored.index] ? stored : null;
  const flags = checkpoint?.flags ?? S.stories[story]?.flags ?? {};
  const progress = episodeProgress(beats, flags, paintProgress, checkpoint?.progress);
  const route = checkpoint?.route || [];
  let i = checkpoint?.index ?? 0, part = checkpoint?.part || {};
  if (checkpoint) {
    const state = checkpoint.state;
    Object.assign(R, state, { found: new Set(state.found), storyFlags: new Set(state.storyFlags) });
    paintLevel();
  }
  const persist = () => {
    if (run !== R.run) return;
    const { lines, clean, al, ac, asked, place, placeHelp, relationships, storyFlags, found } = R;
    S.checkpoints[ep.id] = {
      layout, route, index: i, part, flags, revision: entry.revision, updated: Date.now(), progress: progress.snapshot(),
      state: { lines, clean, al, ac, asked, place, placeHelp, relationships, storyFlags: [...storyFlags], found: [...found] },
    };
    save();
  };
  if (checkpoint) {
    await restoreScene(route, i, part, run);
    if (run !== R.run) return;
  }
  while (i < beats.length && run === R.run) {
    const b = beats[i];
    let go = b.goto;
    const step = i, update = progress.start(i, part.units || 0);
    const advance = (amount = 1) => {
      if (run !== R.run || step !== i) return;
      part.units = (part.units || 0) + amount;
      update(amount);
      persist();
    };
    persist();
    if (b.type === 'branch') go = branchTarget(b, flags);
    else if (b.type === 'line') await present(b);
    else if (b.type === 'choice') {
      const option = b.options[await choiceBeat(b)];
      if (run !== R.run) return;
      applyChoice(option);
      go = option.goto;
    }
    else if (b.type === 'chat') await chatBeat(b, advance, part);
    else if (b.type === 'recap') await recapBeat(b, advance, part);
    else if (b.type === 'scene') await sceneBeat(b);
    else if (b.type === 'clue') await openClue(b.id);
    else if (b.type === 'accuse') await accuseBeat(b, advance, part);
    else if (b.type === 'stamp') await stampBeat(b);
    else if (b.type === 'explore') await exploreBeat(b, advance);
    else if (b.type === 'interrogate') await interrogateBeat(b, advance, part, persist);
    else if (b.type === 'recall') await recallBeat(b);
    else if (b.type === 'task') await taskBeat(b, advance, part);
    else if (b.type === 'decode') await decodeBeat(b, part, persist);
    else if (b.type === 'fx') await fxBeat(b);
    else if (b.type === 'end') {
      progress.finish();
      return finish();
    }
    if (run !== R.run) return;
    progress.complete(i);
    route.push(i);
    i = progress.next(i, go);
    part = {};
    persist();
    const asked = R.asked;
    await maybeAdjust();
    if (asked !== R.asked) persist();
  }
}

export async function play(mod, story, hooks = {}) {
  try {
    await runEpisode(mod, story, hooks);
  } catch (error) {
    exit();
    throw error;
  }
}

export const debug = { R, get world() { return world; } };
