/**
 * KIT2D — THE FRAME OF A FLAT WORLD (GAME_WORLD.md §0 A2, A11, A13, A16, A17, « kit2d »): the top bar, Zéro's card, the
 * modal over a held world, the pause, the toast, the frame that fills the width. Born in « Ligne Express »; draws no
 * story — the world gives Zéro's face, the top bar's centre slot and its ⚡ slot, its own words where they differ.
 * Every class and hook is `<prefix>-…` / `data-<prefix>-…` (Ligne Express keeps `lx`; a new world uses `k2`).
 *
 *   headerHtml({ prefix, title, centre, lead, ficheCount, lab, soundOn, music, voice })   the top bar's markup: the
 *       brand mark and the lesson's title (KaTeX'd by the caller), a centre slot (« 🗺️ Le plan »), the ⚡ slot (`lead`),
 *       « 📘 Fiche », « 🧪 Labo » when `lab`, ⛶, 🔊, 🎵, 🗣 when `voice !== null`, ✕ (the pause)
 *   mapButtonHtml({ prefix, title })          the centre slot's default: « 🗺️ Le plan » and where he is
 *   sayHtml({ prefix, face, viewBox })        Zéro's card: his face (the world's drawing), his text, ⏸ ▶ 🔁
 *   createZeroCard({ box, frame, stage, fx, V, tex, on, prefix, hasVoice, onMood, root })
 *       → { say(text, mood, { voice, queue, mute }), paintVoice(), paintPlays(), press(id) } — in a place, his card
 *       docks in the place's slot `[data-<prefix>-say-slot]` under the console: it never covers a control
 *   createModal({ node, onHold, onRelease, onClose }) → { open({ back }), keep(disposable), close(), isOpen() } — the
 *       world is HELD while a window, the pause or the map is open (`onHold`), given back on close (`onRelease`)
 *   pauseCard({ el, on, button, later, prefix, noFoes, noFoesText, onToggle, onResume, onRestart, onQuit }) → the card of
 *       ✕: « Reprendre », « Recommencer l’étape » when he is in one, « Tests sans obstacles » (off by default), « Quitter la leçon »
 *   createToast(node, tex) → { show(text), dispose() }   a short word in a corner that covers nothing
 *   fitFrame({ root, frame, H, BOX, svgs }) → { fit(), scale(), width(), local(e) }   768 tall, as wide as the window's
 *       shape (never under 1366), scaled to the window
 */
import { LEAD } from './voice';

export const BRAND_MARK =
  '<img class="PFX-brand__mark" src="/brand/mark-color.svg" width="34" height="34" decoding="async" alt="Smarter Academy"/>';

export const mapButtonHtml = ({ prefix = 'k2', title = 'Le plan de la leçon' } = {}) =>
  `<button class="${prefix}-mapbtn" data-${prefix}-map title="${title}"><span class="${prefix}-mapbtn__icon">🗺️</span><em>Le plan</em><b data-${prefix}-map-here></b></button>`;

export function headerHtml({
  prefix = 'k2',
  title = '',
  centre = null,
  lead = '',
  ficheCount = '',
  lab = false,
  soundOn = true,
  music = true,
  voice = null,
}) {
  const P = prefix;
  return `<header class="${P}-top">
        <div class="${P}-brand${String(title).replace(/<[^>]*>/g, '').length > 34 ? ` ${P}-brand--long` : ''}" data-${P}-title>${BRAND_MARK.replace('PFX', P)}<span class="${P}-brand__text">${title}</span></div>
        ${centre ?? mapButtonHtml({ prefix: P })}
        <div class="${P}-hud">${lead}
          <button class="${P}-fiche-btn" data-${P}-fiche title="Les fenêtres de la leçon">📘 <em>Fiche</em><b data-${P}-fiche-count>${ficheCount}</b></button>
          ${lab ? `<button class="${P}-lab-btn" data-${P}-lab title="Mon labo — ouvre-le, puis reviens où tu en étais">🧪 <em>Labo</em></button>` : ''}
          <button class="${P}-icon" data-${P}-full title="Plein écran">⛶</button>
          <button class="${P}-icon" data-${P}-sound title="Son">${soundOn ? '🔊' : '🔈'}</button>
          <button class="${P}-icon ${music ? 'is-on' : 'is-off'}" data-${P}-music title="Musique" aria-pressed="${music}">🎵</button>
          ${voice === null ? '' : `<button class="${P}-icon ${voice ? 'is-on' : 'is-off'}" data-${P}-voice title="La voix de Zéro" aria-pressed="${voice}">🗣</button>`}
          <button class="${P}-icon ${P}-quit" data-${P}-quit title="Pause">✕</button></div>
      </header>`;
}

export const sayHtml = ({ prefix = 'k2', face = '', viewBox = '-40 -120 80 120' } = {}) => {
  const P = prefix;
  return `<div class="${P}-say" data-${P}-say><svg viewBox="${viewBox}" class="${P}-say__face">${face}</svg><p data-${P}-say-text></p>
        <span class="${P}-say__voice" data-${P}-say-voice><i class="${P}-say__waves" aria-hidden="true"><b></b><b></b><b></b></i>
          <button tabindex="-1" data-${P}-voice-toggle title="Pause">⏸</button><button tabindex="-1" data-${P}-voice-again title="Réécouter">🔁</button></span></div>`;
};

const PAUSE_SVG =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/></svg>';
const PLAY_SVG =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.2v11.6a.8.8 0 0 0 1.2.7l9.4-5.8a.8.8 0 0 0 0-1.4L5.2 1.5A.8.8 0 0 0 4 2.2Z"/></svg>';

/**
 * ZÉRO'S CARD. He speaks: his voice says the line whose `screen` is this text; `o.voice`: the lines to say instead,
 * `o.queue`: after what he is saying, `o.mute`: no voice. A text with no line stops the voice (the card and the voice
 * never disagree). ⏸ / ▶ and 🔁 on his card are mouse only: they never take the keyboard's focus (Space jumps).
 */
export function createZeroCard({ box, frame, stage, fx, V, tex, on, prefix = 'k2', hasVoice = true, onMood, root }) {
  const P = prefix;
  const voice = V.voice;
  const rootOf = () => root ?? frame;
  const paintPlays = () => {
    const talking = voice.state === 'speaking' || voice.state === 'loading';
    const cur = voice.seq[voice.k];
    const btns = [...rootOf().querySelectorAll(`[data-${P}-play-id]`)];
    btns.forEach((b) => {
      const mine = b.getAttribute(`data-${P}-play-id`) === cur && voice.state !== 'idle';
      const playing = mine && talking;
      b.innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
      b.title = playing ? 'Pause' : mine ? 'Continuer' : 'Écouter';
      b.classList.toggle('is-playing', playing);
      b.classList.toggle('is-paused', mine && !playing);
      b.classList.remove('is-next');
    });
    if (voice.state === 'idle' && voice.ended) {
      const seen = btns.filter((b) => b.offsetParent);
      const at = seen.findIndex((b) => b.getAttribute(`data-${P}-play-id`) === voice.ended);
      if (at >= 0) seen[at + 1]?.classList.add('is-next');
    }
  };
  /** ▶ / ⏸ of a window's block: pause the block he hears, go on with it, or read another one. */
  const press = (id) => {
    const mine = voice.seq[voice.k] === id;
    if (mine && (voice.state === 'speaking' || voice.state === 'loading')) voice.pause();
    else if (mine && (voice.state === 'paused' || voice.state === 'blocked')) voice.go();
    else voice.play([id]);
  };
  const paintVoice = () => {
    paintPlays();
    const has = voice.seq.length > 0 && voice.able();
    const talking = voice.state === 'speaking' || voice.state === 'loading';
    box.classList.toggle('has-voice', has);
    box.classList.toggle('is-speaking', has && talking);
    const t = box.querySelector(`[data-${P}-voice-toggle]`);
    t.hidden = !(talking || voice.state === 'paused' || voice.state === 'blocked');
    // drawn, not the ⏸ glyph: most fonts draw it tiny
    t.innerHTML = talking ? PAUSE_SVG : PLAY_SVG;
    t.title = talking ? 'Pause' : 'Écouter';
  };
  const voiceBtn = (b, fn) => {
    on(b, 'mousedown', (e) => e.preventDefault());
    on(b, 'pointerdown', (e) => e.stopPropagation());
    on(b, 'click', (e) => {
      e.stopPropagation();
      fn();
    });
  };
  voiceBtn(box.querySelector(`[data-${P}-voice-toggle]`), () => {
    if (voice.state === 'speaking' || voice.state === 'loading') voice.pause();
    else if (voice.state === 'paused' || voice.state === 'blocked') voice.go();
  });
  voiceBtn(box.querySelector(`[data-${P}-voice-again]`), () => voice.again());

  const say = (text, mood = '', o = {}) => {
    const slot = stage.querySelector(`[data-${P}-say-slot]`);
    if (slot && box.parentElement !== slot) slot.appendChild(box);
    if (!slot && box.parentElement !== frame) frame.insertBefore(box, fx);
    box.classList.toggle('in-slot', Boolean(slot));
    if (!text) {
      box.classList.remove('is-on');
      voice.cut(null);
      voice.stop();
      return;
    }
    const line = V.byScreen.get(text);
    if (!line && !o.voice && hasVoice) voice.misses.add(text);
    const ids = o.mute ? [] : (o.voice ?? (line ? [line] : []));
    const same =
      ['loading', 'speaking'].includes(voice.state) && ids.length && ids.join() === voice.seq.slice(voice.k).join();
    if (o.queue) voice.then(ids);
    else if (!same) voice.play(ids, LEAD);
    const p = box.querySelector('p');
    // a line said in PIECES (a copy's verdict, `copyVoice`): each piece's `screen` is a part of the card, wrapped in
    // its own span so its words light up as said (founder, 2026-12-10 — the pieces had no clip before that day)
    let html = '';
    let rest = text;
    for (const id of o.voice ?? []) {
      const part = V.lines[id]?.screen;
      const at = part && part !== text ? rest.indexOf(part) : -1;
      if (at < 0) continue;
      html += `${tex(rest.slice(0, at))}<span data-${P}-read="${id}">${tex(part)}</span>`;
      rest = rest.slice(at + part.length);
    }
    p.innerHTML = html + tex(rest);
    p.removeAttribute(`data-${P}-tok`);
    // the card reads the lines whose screen is this very text (its words light up as he says them)
    p.setAttribute(
      `data-${P}-read`,
      [line, ...(o.voice ?? [])].filter((id) => id && V.lines[id]?.screen === text).join(' '),
    );
    box.classList.remove('is-good', 'is-bad');
    box.classList.add('is-on');
    if (mood) {
      box.classList.add(`is-${mood}`);
      onMood?.(mood);
    }
    box.style.animation = 'none';
    void box.offsetWidth;
    box.style.animation = '';
  };
  return { say, paintVoice, paintPlays, press };
}

/** THE MODAL over the world: the world held while it is open, given back when it closes; `back` runs after. */
export function createModal({ node, onHold = () => {}, onRelease = () => {}, onClose = () => {} }) {
  let back = null;
  let kept = null;
  const isOpen = () => node.classList.contains('is-on');
  return {
    node,
    isOpen,
    open({ back: then = null } = {}) {
      onHold();
      node.innerHTML = '';
      node.classList.add('is-on');
      back = then;
    },
    /** What the open window gives back to dispose (`{ dispose }`), when it closes. */
    keep(disposable) {
      kept = disposable;
    },
    close() {
      if (!isOpen()) return;
      node.classList.remove('is-on');
      kept?.dispose?.();
      kept = null;
      onClose();
      node.innerHTML = '';
      const then = back;
      back = null;
      onRelease();
      then?.();
    },
  };
}

/**
 * THE PAUSE behind ✕ (owner, 2026-12-07, decision 4): « Reprendre », the tests without obstacles (for a student who
 * cannot jump easily: off by default; the answers still wait for him), « Quitter la leçon ». → the card.
 */
export function pauseCard({
  el,
  on,
  button,
  later,
  prefix = 'k2',
  noFoes = false,
  noFoesText = 'Pas d’obstacles dans les tests : il suffit d’attraper ta réponse.',
  onToggle,
  onResume,
  onRestart = null,
  onQuit,
}) {
  const P = prefix;
  const card =
    el(`<div class="${P}-pause" data-${P}-pause role="dialog" aria-modal="true" aria-labelledby="${P}-pause-h">
      <h2 id="${P}-pause-h">⏸ Pause</h2>
      <label class="${P}-switch"><input type="checkbox" data-${P}-nofoes ${noFoes ? 'checked' : ''}/>
        <span><b>Tests sans obstacles</b><small>${noFoesText}</small></span></label>
    </div>`);
  const box = card.querySelector(`[data-${P}-nofoes]`);
  on(box, 'change', () => onToggle(box.checked));
  const row = el(`<div class="${P}-row ${P}-row--center"></div>`);
  const resume = button('Reprendre ▶', 'resume', `${P}-btn--go`);
  const quit = button('Quitter la leçon', 'quit');
  row.append(quit, resume);
  if (onRestart) {
    const restart = button('↺ Recommencer l’étape', 'restart');
    restart.onclick = () => onRestart();
    quit.after(restart);
  }
  card.appendChild(row);
  resume.onclick = () => onResume();
  quit.onclick = () => onQuit();
  later(() => resume.focus(), 60);
  return card;
}

/** A short word in a corner that covers nothing: it goes by itself after 4.2 s. */
export function createToast(node, tex) {
  let t = 0;
  return {
    show(text) {
      node.innerHTML = tex(text);
      node.classList.add('is-on');
      clearTimeout(t);
      t = setTimeout(() => node.classList.remove('is-on'), 4200);
    },
    dispose() {
      clearTimeout(t);
    },
  };
}

/**
 * THE FRAME FILLS THE WIDTH: 768 tall, as wide as the window's shape (never under `BOX` = 1366), scaled to the window;
 * the world's SVGs (`svgs`) take the frame's width as their viewBox. `--fw` carries the width to the CSS.
 */
export function fitFrame({ root, frame, H = 768, BOX = 1366, svgs = '', onFit = () => {} }) {
  let scale = 1;
  let FW = BOX;
  const fit = () => {
    const w = root.clientWidth || window.innerWidth;
    const h = root.clientHeight || window.innerHeight;
    FW = Math.max(BOX, Math.round((H * w) / h));
    scale = Math.min(w / FW, h / H);
    frame.style.width = `${FW}px`;
    frame.style.transform = `translate(-50%, -50%) scale(${scale})`;
    if (svgs) root.querySelectorAll(svgs).forEach((svg) => svg.setAttribute('viewBox', `0 0 ${FW} ${H}`));
    frame.style.setProperty('--fw', `${FW}px`);
    onFit(FW);
  };
  const local = (e) => {
    const r = frame.getBoundingClientRect();
    return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale];
  };
  return { fit, local, scale: () => scale, width: () => FW };
}
