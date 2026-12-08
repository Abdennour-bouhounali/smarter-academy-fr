/**
 * « L’atelier des machines » IN MISSION MODE — the parts its own component (`MachineAtelier.jsx`, prop `mission`)
 * shows only when a stop of a lesson opens it (owner, 2026-12-03: « use A and Some from C »): Zéro's band on top with
 * the four moments, the deck under the machine (the choices, the action button beside them), the kiosk's screen, the
 * side (the real situation, the mission's orders). The flow is `../machineMission.js` (pure); the machine, the drags,
 * the run, the table and the graph stay the atelier's own. Hooks of a walk: `data-lab-band`, `data-lab-moment-pill`,
 * `data-lab-choice`, `data-lab-launch`, `data-lab-next`, `data-lab-seal-go`, `data-lab-rebuild`, `data-lab-continue`,
 * `data-lab-zone`, `data-lab-seal-his`, `data-lab-seal-kiosk`, `data-lab-dot`.
 */
import MathText from '../../../components/MathText';
import { nTex } from '../../../gameworld/numberGallery/functions';
import { Go, Panel, Tex } from './labKit';
import { exprTex, programWords, situationOf, calcTex } from '../machineAtelier';
import { MOMENTS, WORDS, bandOf, canLaunch, canSeal, exprChipsOf, launchX, namedOf, valTex } from '../machineMission';

const NB = '\u00a0';

/** A sentence with its formulas ($…$) and its words in *italics*. */
function Rich({ children }) {
  const parts = String(children ?? '').split(/\*([^*]+)\*/g);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <em key={i}>
            <MathText>{p}</MathText>
          </em>
        ) : p ? (
          <MathText key={i}>{p}</MathText>
        ) : null,
      )}
    </>
  );
}

/** Where the mission stands, for the band's moments: predict · run · rule · seal · sealed. */
const nowOf = (m, running) => (running && m.moment !== 'seal' ? 'run' : m.moment === 'ran' ? 'run' : m.moment);

const Zero = ({ mood }) => (
  <svg className={`mx-zero${mood ? ` is-${mood}` : ''}`} viewBox="0 0 80 110" aria-hidden="true">
    <circle cx="40" cy="6" r="5" fill="#f2b84b" />
    <rect x="38" y="8" width="4" height="10" fill="#16203d" />
    <rect x="12" y="16" width="56" height="36" rx="14" fill="#fff" stroke="#16203d" strokeWidth="4" />
    <rect x="20" y="24" width="40" height="20" rx="9" fill="#16203d" />
    <rect className="mx-zero__eye" x="27" y="29" width="8" height="10" rx="4" fill="#6ff0ff" />
    <rect className="mx-zero__eye" x="45" y="29" width="8" height="10" rx="4" fill="#6ff0ff" />
    <ellipse cx="40" cy="78" rx="28" ry="26" fill="#fff" stroke="#16203d" strokeWidth="4" />
    <rect x="20" y="64" width="40" height="24" rx="6" fill="#0d2233" />
  </svg>
);

/** Zéro's band: he leads and speaks; the four moments beside him. */
export function MissionBand({ stop, w, running }) {
  const { say, hint } = bandOf(w, stop, running);
  const now = nowOf(w.m, running);
  const at = now === 'sealed' ? 5 : (MOMENTS.find((mo) => mo.id === now)?.n ?? 1);
  const mood = now === 'sealed' ? 'happy' : w.m.moment === 'ran' && w.m.match ? 'happy' : null;
  return (
    <header className="mx-band" data-lab-band={now}>
      <Zero mood={mood} />
      <div className="mx-band__text" key={`${say}`}>
        <b className="mx-band__who">Zéro</b>
        <p className="mx-band__say" data-lab-band-say>
          <Rich>{say}</Rich>
        </p>
        <small className="mx-band__hint">
          <Rich>{hint}</Rich>
        </small>
      </div>
      <ol className="mx-moments" aria-label="Les quatre moments de la mission">
        {MOMENTS.map((mo) => (
          <li
            key={mo.id}
            className={`mx-moment${mo.n === at ? ' is-on' : ''}${mo.n < at ? ' is-done' : ''}`}
            data-lab-moment-pill={mo.id}
            aria-current={mo.n === at ? 'step' : undefined}
          >
            <i>{mo.n < at ? '✓' : mo.n}</i>
            {mo.label}
          </li>
        ))}
      </ol>
    </header>
  );
}

/** What comes out, beside the exit: HIS ticket before and after the run, or the kiosk's ticket at the seal. */
export function Beside({ stop, w, running, over, onZone }) {
  const m = w.m;
  const o = m.order;
  if (stop.mode === 'ticket' && (m.moment === 'predict' || m.moment === 'ran')) {
    const has = m.his != null;
    return (
      <div
        className={`mx-his${has ? ' is-laid' : ''}${over === 'his' ? ' is-over' : ''}${m.moment === 'ran' ? ' is-after' : ''}`}
        data-mx-drop="his"
        data-lab-zone="his"
        onClick={() => onZone('his')}
      >
        <small>ton ticket</small>
        <b>{has ? <Tex>{valTex(o, m.his)}</Tex> : <span className="mx-dot">?</span>}</b>
      </div>
    );
  }
  if (m.moment === 'seal' || m.moment === 'sealed') {
    const s = m.seal;
    const shown = s.shown && !running;
    if (stop.mode === 'ticket')
      return (
        <div className={`mx-his is-kiosk${shown ? ' is-laid' : ''}`} data-lab-seal-kiosk={shown ? s.truth : ''}>
          <small>la borne</small>
          <b>{shown ? <Tex>{valTex(o, s.truth)}</Tex> : <span className="mx-dot">…</span>}</b>
        </div>
      );
  }
  if (stop.mode === 'find' && m.moment === 'predict')
    return (
      <div className="mx-his is-want" data-lab-want={o.target}>
        <small>le ticket voulu</small>
        <b>
          <Tex>{valTex(o, o.target)}</Tex>
        </b>
      </div>
    );
  return <div className="mx-his is-empty" aria-hidden="true" />;
}

/** A piece he takes (a ticket, a number, an expression, a word): dragged by the atelier's own hand, or tapped. */
function Piece({ id, tex, text, kind, on, gone, grab, tap, ...rest }) {
  return (
    <button
      type="button"
      className={`mx-piece mx-piece--${kind}${on ? ' is-on' : ''}${gone ? ' is-gone' : ''}`}
      onPointerDown={(e) => grab({ src: 'chip', id, kind, tex, text, k: kind === 'word' ? 'word' : 'num' }, e)}
      onClick={(e) => e.detail === 0 && tap({ src: 'chip', id, kind })}
      data-lab-drag={`${kind}:${id}`}
      {...rest}
    >
      {tex != null ? <Tex>{tex}</Tex> : text}
    </button>
  );
}

/** The deck under the machine: what he lays, and the button that acts — always beside the choices. */
export function MissionDeck({ stop, w, running, act, grab, pick, feedRow }) {
  const m = w.m;
  const o = m.order;
  const tap = (p) => act.tap(p);
  const launchLabel = <MathText>{`Lancer $${nTex(launchX(w, stop))}$ ▸`}</MathText>;
  let row = null;
  if (m.moment === 'predict' && stop.mode === 'ticket')
    row = (
      <>
        <span className="mx-deck__cap">Les tickets</span>
        {m.deal.map((d) => (
          <Piece
            key={d.v}
            id={String(d.v)}
            kind="ticket"
            tex={valTex(o, d.v)}
            on={m.his === d.v}
            grab={grab}
            tap={tap}
            data-lab-choice={d.v}
          />
        ))}
        <Go onClick={act.launch} disabled={running || !canLaunch(w, stop)} data-lab-launch>
          {running ? 'En route…' : launchLabel}
        </Go>
      </>
    );
  else if (m.moment === 'predict' && stop.mode === 'write')
    row = (
      <>
        <span className="mx-deck__cap">Les nombres</span>
        {m.deal.map((t) => (
          <Piece
            key={t.id}
            id={t.id}
            kind="token"
            tex={nTex(t.v)}
            on={pick === t.id}
            gone={m.his.in === t.id || m.his.out === t.id}
            grab={grab}
            tap={tap}
            data-lab-choice={t.id}
            data-lab-value={t.v}
          />
        ))}
        <Go onClick={act.launch} disabled={running || !canLaunch(w, stop)} data-lab-launch>
          {running ? 'En route…' : launchLabel}
        </Go>
      </>
    );
  else if (m.moment === 'predict')
    row = (
      <>
        {feedRow}
        <Go onClick={act.launch} disabled={running} data-lab-launch>
          {running ? 'En route…' : launchLabel}
        </Go>
      </>
    );
  else if (m.moment === 'ran')
    row = (
      <>
        <p className="mx-deck__line">
          <Tex>{calcTex(o.name, w.mods, launchX(w, stop))}</Tex>
        </p>
        <Go onClick={act.next} disabled={running} data-lab-next>
          Nouvelle commande ▸
        </Go>
      </>
    );
  else if (m.moment === 'rule') {
    const chips =
      stop.mode === 'write'
        ? exprChipsOf(o.mods).map((c) => (
            <Piece
              key={c.id}
              id={c.id}
              kind="expr"
              tex={c.tex}
              on={m.expr === c.id}
              grab={grab}
              tap={tap}
              data-lab-choice={c.id}
            />
          ))
        : stop.mode === 'find'
          ? Object.entries(WORDS).map(([id, text]) => (
              <Piece
                key={id}
                id={id}
                kind="word"
                text={text}
                on={pick === id}
                grab={grab}
                tap={tap}
                data-lab-choice={id}
              />
            ))
          : null;
    row = (
      <>
        {chips ? (
          <span className="mx-deck__cap">{stop.mode === 'write' ? 'Les expressions' : 'Les mots'}</span>
        ) : (
          <span className="mx-deck__soft">
            <MathText>{`Ta machine${NB}: ${w.mods.length ? programWords(w.mods) : 'aucun module.'}`}</MathText>
          </span>
        )}
        {chips}
        <Go onClick={act.seal} disabled={running || !canSeal(w, stop)} data-lab-seal-go>
          Sceller ma règle ▸
        </Go>
      </>
    );
  } else if (m.moment === 'seal') {
    const s = m.seal;
    row =
      s.shown && !running ? (
        <>
          <SealPair stop={stop} w={w} />
          <Go onClick={act.rebuild} data-lab-rebuild>
            Reconstruis ▸
          </Go>
        </>
      ) : (
        <span className="mx-deck__soft">{`Le monde teste ta règle${NB}…`}</span>
      );
  } else
    row = (
      <>
        <span className="mx-key" data-lab-key-sealed>
          🗝
        </span>
        <p className="mx-deck__named">
          <Rich>{namedOf(w, stop)}</Rich>
        </p>
        <Go onClick={act.done} data-lab-continue>
          Continuer ▸
        </Go>
      </>
    );
  return (
    <div className={`mx-deck is-${m.moment}`} data-lab-deck={m.moment}>
      {row}
    </div>
  );
}

/** The two tickets side by side after a seal that failed: his rule's, the kiosk's. Never the right machine. */
function SealPair({ stop, w }) {
  const s = w.m.seal;
  const o = w.m.order;
  if (stop.mode === 'find') {
    const word = (k) => (k ? WORDS[k] : '…');
    // one text child per side: the pair is a flex row, and a gap between a formula and its full stop is a joint
    return (
      <div className="mx-pair">
        <span className="mx-pair__his" data-lab-seal-his={`${s.rule.onX ?? ''}|${s.rule.onY ?? ''}`}>
          <small>ta phrase</small>
          <span>
            <MathText>{`$${nTex(s.x)}$ est ${word(s.rule.onX)} de $${nTex(s.truth)}$.`}</MathText>
          </span>
        </span>
        <span className="mx-pair__kiosk" data-lab-seal-kiosk={`${nTex(s.x)}|${nTex(s.truth)}`}>
          <small>la borne</small>
          <span>
            <MathText>{`$${nTex(s.x)}$ est entré, $${nTex(s.truth)}$ est sorti.`}</MathText>
          </span>
        </span>
      </div>
    );
  }
  return (
    <div className="mx-pair">
      <span className="mx-pair__his" data-lab-seal-his={s.his}>
        <small>ta règle</small>
        <Tex>{valTex(o, s.his)}</Tex>
      </span>
      <span className="mx-pair__kiosk" data-lab-seal-kiosk={s.truth}>
        <small>la borne</small>
        <Tex>{valTex(o, s.truth)}</Tex>
      </span>
    </div>
  );
}

/** A gap of the screen: a drop zone; what he laid stays in it. */
function Gap({ id, value, over, onZone, wide }) {
  return (
    <span
      className={`mx-gap${wide ? ' is-wide' : ''}${value != null ? ' is-full' : ''}${over === id ? ' is-over' : ''}`}
      data-mx-drop={id}
      data-lab-zone={id}
      onClick={() => onZone(id)}
    >
      {value != null ? <Tex>{value}</Tex> : <span className="mx-dot">?</span>}
    </span>
  );
}

/** « L’écran de la borne »: earned at the second stop, it stays (C). */
export function ScreenView({ stop, w, running, over, onZone, earned }) {
  const m = w.m;
  const o = m.order;
  const n = o.name;
  const tok = (id) => (id ? nTex(m.deal.find((t) => t.id === id).v) : null);
  let live = null;
  if (stop.mode === 'write' && (m.moment === 'predict' || m.moment === 'ran')) {
    const after = m.moment === 'ran' && !running;
    live = (
      <>
        <p className="mx-screen__line" data-lab-screen="his">
          <small>ton écran</small>
          <Tex>{`${n}(`}</Tex>
          <Gap id="gap:in" value={tok(m.his.in)} over={over} onZone={onZone} />
          <Tex>{') ='}</Tex>
          <Gap id="gap:out" value={tok(m.his.out)} over={over} onZone={onZone} />
        </p>
        <p className={`mx-screen__line is-kiosk${after ? ' is-on' : ''}`} data-lab-screen="kiosk">
          <small>la borne</small>
          {after ? <Tex>{`${n}(${nTex(o.x)}) = ${nTex(m.out)}`}</Tex> : <span className="mx-dot">…</span>}
        </p>
      </>
    );
  } else if (stop.mode === 'write') {
    const chip = exprChipsOf(o.mods).find((c) => c.id === m.expr);
    const s = m.seal;
    live = (
      <>
        <p className="mx-screen__line" data-lab-screen="rule">
          <small>ta règle</small>
          <Tex>{`${n} : x \\mapsto`}</Tex>
          <Gap id="gap:expr" value={chip?.tex ?? null} over={over} onZone={onZone} wide />
        </p>
        {s?.shown && !running ? (
          <p className="mx-screen__line is-kiosk is-on" data-lab-screen="seal">
            <small>ta règle</small>
            <Tex>{`${n}(${nTex(s.x)}) = ${exprTex(chip?.mods ?? [], s.x)} = ${nTex(s.his)}`}</Tex>
          </p>
        ) : null}
      </>
    );
  }
  // the screens already met, as small screens of the kiosk — never the one shown live just above (no double)
  const shownLive = live && m.moment === 'ran' && !running ? 1 : 0;
  const past = w.notes.slice(0, w.notes.length - shownLive).slice(live ? -3 : -6);
  return (
    <section className={`mx-screen${earned ? ' is-earned' : ''}${live ? '' : ' is-memory'}`} data-lab-view-screen>
      <h4 className="lk-cap">{live ? 'L’écran de la borne' : 'Les écrans de la borne'}</h4>
      {live}
      {past.length ? (
        <ul className="mx-notes" aria-label="Les écrans déjà vus" data-lab-notes={past.length}>
          {past.map((t, i) => (
            <li key={`${t.name}${t.x}${i}`} className="mx-lcd" style={{ '--i': i }}>
              <Tex>{`${t.name}(${nTex(t.x)}) = ${nTex(t.y)}`}</Tex>
            </li>
          ))}
        </ul>
      ) : !live ? (
        <p className="mx-soft">Les écrans que tu écris restent ici.</p>
      ) : null}
    </section>
  );
}

/**
 * The side: the mission's road (its orders, then the key), and what he SAW in real life — sentences of what came
 * out, never how the machine computes (review of 2026-12-03). The drawn scene of the order is in the views' row.
 */
export function MissionSide({ stop, w }) {
  const m = w.m;
  const done = m.moment === 'rule' || m.moment === 'seal' || m.moment === 'sealed';
  const seen = (w.seen ?? []).filter((f) => situationOf(f.sit).say).slice(-4);
  const at = done ? m.queue.length : m.k;
  return (
    <>
      <Panel title={`La mission — ${stop.key.name}`} className="mx-plan">
        <div
          className="mx-dots"
          aria-label="Les commandes"
          style={{ '--n': m.queue.length + 1, '--at': at / m.queue.length }}
        >
          {m.queue.map((q, i) => (
            <i
              key={`${q.sit}${i}`}
              className={`mx-dot-o${i < m.k || done ? ' is-done' : ''}${i === m.k && !done ? ' is-on' : ''}`}
              title={q.title}
              data-lab-dot={i < m.k || done ? 'done' : i === m.k ? 'on' : 'todo'}
            >
              {q.icon}
            </i>
          ))}
          <i className={`mx-dot-o is-rule${done ? ' is-on' : ''}`} data-lab-dot="rule">
            🗝
          </i>
        </div>
        <p className="mx-soft">{`${m.queue.length} commandes, puis ta règle${NB}: le monde la scelle.`}</p>
      </Panel>
      <Panel title="Ce que tu as vu" className="mx-seen">
        {seen.length ? (
          <ul className="mx-seen__list" data-lab-seen={seen.length}>
            {seen.map((f) => {
              const sit = situationOf(f.sit);
              return (
                <li key={f.key} className="mx-seen__fact">
                  <span className="mx-seen__icon" aria-hidden="true">
                    {sit.icon}
                  </span>
                  <span>
                    <MathText>{sit.say(f.x, f.y)}</MathText>
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mx-soft">Chaque commande lancée s’écrit ici, dans la vraie vie.</p>
        )}
      </Panel>
    </>
  );
}
