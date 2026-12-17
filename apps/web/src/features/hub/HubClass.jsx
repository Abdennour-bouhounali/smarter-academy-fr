/**
 * « MA CLASSE » AS A PLACE (founder, 2026-12-17; docs/architecture/STUDENT_HUB.md) — a school on the quay. Alone, its
 * great door has a code lock and the notice on the wall says, whole, what his teacher will see; in a class, its name is
 * over the door, his teacher's advice is pinned on the wall and the glasses open what his teacher sees. The page
 * (`pages/student/Qism`) keeps every decision: this screen sends nothing by itself, it shows what the page holds and
 * hands its gestures back.
 *
 * The text of what is shared is the page's own (`qism.sharing.*`, `SHARED_ITEMS`): a consent is not given on a second
 * version of a text. Joining is still ONE gesture, « J’accepte et je rejoins la classe », beside that text. The same
 * door and the same notice ask for a consent the server still waits for.
 */
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fx } from '../../sound/service';
import PortStage, { Draw, Scene } from './PortStage';
import { Ask, Pager, PortHead, Sheet, usePages } from './PortKit';
import { fitText } from './portArt';
import { glasses, school } from './classArt';
import { useHat } from './useHat';
import { SHARED_ITEMS } from '../../pages/student/qismConsent';
import './portClasse.css';

const T = {
  back: 'Moi',
  sees: 'Ce que ton professeur voit',
  seesNot: 'Et ce qu’il ne voit pas',
  joinedOn: 'Rejointe le',
  change: 'Ce que change une classe',
  games: 'Dans l’espace jeux, tu te mesures à tes camarades chaque semaine.',
  left: (n) => `Encore ${n} caractère${n > 1 ? 's' : ''}`,
  whole: 'Six caractères : le code est complet.',
  adviceLine: 'Des conseils pour t’aider, jamais obligatoires : rien ne se verrouille et il n’y a pas de date limite.',
  open: 'Ouvrir',
  readAll: 'Tout lire',
  noAdvice: 'Ton professeur ne t’a pas encore laissé de conseil.',
  zeroIn: 'En classe, c’est ton professeur qui ouvre les leçons.',
  zeroOut: 'Ton professeur t’a donné un code ? Tape-le ici.',
};
/** The colour of a note, by what it advises. */
const KIND = { review_prerequisite: 'pt-h3', recommend_lesson: 'pt-h4', recommend_practice: 'pt-h1' };
const PER_PAGE = 2;
const SIX = [0, 1, 2, 3, 4, 5];
/** Beyond that many letters a message does not hold on its note: the note offers to read it whole. */
const LONG = 70;

/** What his teacher sees, whole, in the page's sentences. `intro`: before he joins. */
function Sharing({ title = null, intro = false }) {
  const { t } = useTranslation('student');
  return (
    <div className="pt-shared" data-qism-sharing>
      {title && <h2>{title}</h2>}
      {intro && <p>{t('qism.sharing.intro')}</p>}
      <ul>
        {SHARED_ITEMS.map((item) => (
          <li key={item}>{t(`qism.sharing.items.${item}`)}</li>
        ))}
        <li className="pt-no">{t('qism.sharing.email')}</li>
      </ul>
      <p>{t('qism.sharing.teacherNotes')}</p>
      <p>{t('qism.sharing.leave')}</p>
      <p data-qism-sharing-school-future>{t('qism.sharing.schoolFuture')}</p>
    </div>
  );
}

/**
 * The code lock: six tiles drawn from ONE real field laid over them, so typing, pasting, erasing and a screen reader
 * work as in any field. The field's own letters are invisible; the tiles show them, the caret and the selection.
 */
function CodeLock({ code, onCode, wrong }) {
  const { t } = useTranslation('student');
  const field = useRef(null);
  const [focus, setFocus] = useState(false);
  const [range, setRange] = useState([0, 0]);
  // a caret in the middle of the code would show nowhere: it goes back to the end, a selection stays
  const onSelect = () => {
    const { selectionStart: from, selectionEnd: to, value } = field.current;
    if (from === to && to < value.length) field.current.setSelectionRange(value.length, value.length);
    else setRange([from, to]);
  };
  return (
    <div className={`pt-lock${wrong ? ' pt-wrong' : ''}`}>
      {SIX.map((k) => {
        const picked = focus && k >= range[0] && k < range[1];
        const caret = focus && k === code.length;
        return (
          <i
            key={k}
            className={`${code[k] ? 'pt-typed' : ''}${picked ? ' pt-picked' : ''}${caret ? ' pt-caret' : ''}`}
            aria-hidden="true"
          >
            {code[k] ?? ''}
          </i>
        );
      })}
      <input
        ref={field}
        id="join-code"
        name="code"
        type="text"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        dir="ltr"
        autoFocus
        value={code}
        onChange={(event) => onCode(event.target.value)}
        onSelect={onSelect}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        aria-label={t('qism.codeLabel')}
        aria-invalid={wrong ? 'true' : undefined}
        aria-describedby="join-code-hint"
      />
    </div>
  );
}

/** One piece of advice. `onRead`: it is pinned on the board, small; without it, it is read whole. */
function Note({ advice, onRead = null }) {
  const { t } = useTranslation('student');
  const title = advice.learningPoint?.title || advice.lesson?.title || '';
  const { message } = advice;
  return (
    <div className={`pt-advice ${KIND[advice.kind] ?? 'pt-h6'}`} data-qism-recommendation={advice.kind}>
      <small>{t(`qism.recommendations.kinds.${advice.kind}`)}</small>
      <b className={onRead ? (message ? 'pt-cut2' : 'pt-cut3') : undefined} title={onRead ? title : undefined}>
        {title}
      </b>
      {message && (
        <p className={onRead ? 'pt-cut2' : undefined} aria-label={t('qism.recommendations.messageLabel')}>
          « {message} »
        </p>
      )}
      <div className="pt-advice-keys">
        {advice.lessonPath && (
          <Link
            className="pt-key"
            to={advice.lessonPath}
            aria-label={`${t('qism.recommendations.openLesson')} : ${advice.lesson?.title ?? title}`}
          >
            {T.open}
          </Link>
        )}
        {onRead && message && message.length > LONG && (
          <button
            type="button"
            className="pt-link"
            onClick={() => onRead(advice)}
            aria-label={`${T.readAll} : ${title}`}
          >
            {T.readAll}
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * @param {string} backTo   « Moi »
 * @param {{ id: number|string, name: string, teacherName: string, gradeName: string, joinedOn: string }[]} classrooms  empty when he works alone
 * @param {string} openLine  what his class leaves open (« Toutes les leçons te sont ouvertes. »)
 * @param {object[]} recommendations  his teacher's advice, as `visibleRecommendations` returns it
 * @param {{ key: string, title: string, body: string, accept: string, busy: boolean, classroom: object|null, onAccept: () => void }|null} consent
 *        the ONE consent still waited for (asked at the school's door, never a wall: the rest of his space stays open)
 * @param {{ code: string, onCode: (raw: string) => void, onJoin: (event) => void, pending: boolean }} join
 * @param {string|null} error    what the server refused, in a sentence
 * @param {string|null} joined   the sentence of a class just joined
 * @param {{ classroom: object|null, busy: boolean, ask: (classroom) => void, cancel: () => void, confirm: () => void }} leave
 */
export default function HubClass({
  backTo,
  classrooms = [],
  openLine,
  recommendations = [],
  consent = null,
  join,
  error = null,
  joined = null,
  leave,
}) {
  const { t } = useTranslation('student');
  const [hat] = useHat();
  const [sheet, setSheet] = useState(null); // 'sees' | 'change' | 'advice' | the advice read whole
  const inClass = classrooms.length > 0;
  const gate = !inClass || consent !== null;
  const scene = useMemo(() => school({ inClass, gate, hat }), [inClass, gate, hat]);
  const klass = usePages(classrooms, 1);
  const advice = usePages(recommendations, PER_PAGE);
  const current = klass.shown[0] ?? null;
  const sign = current ? fitText(current.name, 400, 2, gate ? 30 : 48, 20).size : 0;
  const missing = 6 - join.code.length;
  const open = (id) => {
    fx('open');
    setSheet(id);
  };
  const close = () => {
    fx('close');
    setSheet(null);
  };
  // a refusal (he could not leave) is said before the welcome of a class just joined
  const refused = inClass && !consent ? error : null;

  return (
    <PortStage screen="classe" data-qism-page>
      <Scene aria-hidden="true">
        <Draw html={scene} />
      </Scene>
      <PortHead back={{ to: backTo, label: T.back }} title={t('qism.title')} />

      {/* the wall: the notice while a yes is asked, else his teacher's advice and the glasses */}
      {gate ? (
        <section className="pt-card pt-notice">
          <Sharing title={inClass ? T.sees : t('qism.sharing.title')} intro={!inClass} />
        </section>
      ) : (
        <>
          <section className="pt-cork" aria-labelledby="pt-cork-title" data-qism-recommendations>
            <div className="pt-cork-top">
              <h2 id="pt-cork-title">{t('qism.recommendations.title')}</h2>
              <Pager {...advice} />
            </div>
            {recommendations.length > 0 ? (
              <>
                <p>{T.adviceLine}</p>
                <div className="pt-pinned">
                  {advice.shown.map((r) => (
                    <Note key={r.id} advice={r} onRead={open} />
                  ))}
                </div>
              </>
            ) : (
              <p className="pt-advice pt-none">{T.noAdvice}</p>
            )}
          </section>
          <button type="button" className="pt-thing" onClick={() => open('sees')} data-hub-open="sees">
            <svg viewBox="0 0 130 76" aria-hidden="true" dangerouslySetInnerHTML={{ __html: glasses() }} />
            <span className="pt-card">
              <b>{T.sees}</b>
              <small>{T.seesNot}</small>
            </span>
          </button>
        </>
      )}

      {/* the entrance: his class over the door; at the great door, the code or the consent */}
      {inClass && (
        <section className={`pt-entry${gate ? ' pt-tight' : ''}`} aria-label={t('qism.currentTitle')} data-qism-current>
          <h2 className="pt-cut2" style={{ fontSize: sign }} title={current.name}>
            {current.name}
          </h2>
          <dl>
            <div>
              <dt>{t('qism.teacherLabel')}</dt>
              <dd className="pt-one" title={current.teacherName}>
                {current.teacherName || '—'}
              </dd>
            </div>
            <div>
              <dt>{t('qism.gradeLabel')}</dt>
              <dd>{current.gradeName}</dd>
            </div>
            {current.joinedOn && (
              <div>
                <dt>{T.joinedOn}</dt>
                <dd>{current.joinedOn}</dd>
              </div>
            )}
          </dl>
          <Pager {...klass} />
        </section>
      )}
      {consent && (
        <section
          className="pt-gate pt-asks"
          aria-labelledby="pt-consent-title"
          data-qism-consent-required={consent.key}
        >
          <h2 id="pt-consent-title">{consent.title}</h2>
          <p>{consent.body}</p>
          {error && (
            <p role="alert" className="pt-err">
              {error}
            </p>
          )}
          <div className="pt-keys">
            <button
              type="button"
              className="pt-go"
              onClick={consent.onAccept}
              disabled={consent.busy}
              data-qism-consent-accept
            >
              {consent.accept}
            </button>
            {consent.classroom && (
              <button
                type="button"
                className="pt-go pt-quiet"
                onClick={() => leave.ask(consent.classroom)}
                disabled={consent.busy}
              >
                {t('qism.leave')}
              </button>
            )}
          </div>
        </section>
      )}
      {!inClass && (
        <form className="pt-gate" onSubmit={join.onJoin} noValidate data-tour="qism.join" data-qism-join>
          <h2>{t('qism.joinTitle')}</h2>
          <p>{t('qism.joinBody')}</p>
          <CodeLock code={join.code} onCode={join.onCode} wrong={Boolean(error)} />
          {error ? (
            <p role="alert" className="pt-err" id="join-code-hint">
              {error}
            </p>
          ) : (
            <p className="pt-hint" id="join-code-hint" data-hub-code-hint>
              {missing > 0 ? T.left(missing) : T.whole}
            </p>
          )}
          <button type="submit" className="pt-go" disabled={join.pending || missing > 0} data-qism-consent-join>
            {join.pending ? t('qism.joining') : t('qism.consentJoin')}
          </button>
        </form>
      )}

      {/* the water: what Zéro says, the quiet ways */}
      <p
        className={`pt-card pt-says${refused ? ' pt-h3' : ''}`}
        role={refused ? 'alert' : joined ? 'status' : undefined}
        data-qism-joined={joined && !refused ? '' : undefined}
      >
        {refused || joined || (inClass ? `${T.zeroIn} ${openLine}` : T.zeroOut)}
      </p>
      <div className="pt-quiets">
        {gate && recommendations.length > 0 && (
          <button type="button" className="pt-link" onClick={() => open('advice')} data-hub-open="advice">
            {t('qism.recommendations.title')}
          </button>
        )}
        {!inClass && (
          <button type="button" className="pt-link" onClick={() => open('change')} data-hub-open="change">
            {T.change}
          </button>
        )}
        {inClass && !consent?.classroom && (
          <button type="button" className="pt-link" onClick={() => leave.ask(current)} data-qism-leave>
            {t('qism.leave')}
          </button>
        )}
      </div>

      {!gate && (
        <Sheet open={sheet === 'sees'} onClose={close} title={T.sees}>
          <Sharing />
          <p className="pt-mut" data-qism-one-class>
            {t('qism.oneClassOnly')}
          </p>
        </Sheet>
      )}
      {!inClass && (
        <Sheet open={sheet === 'change'} onClose={close} title={T.change}>
          <p>{t('qism.subtitle')}</p>
          <p>{T.games}</p>
        </Sheet>
      )}
      {gate && recommendations.length > 0 && (
        <Sheet
          open={sheet === 'advice'}
          onClose={close}
          title={t('qism.recommendations.title')}
          data-qism-recommendations
        >
          <p className="pt-mut">{T.adviceLine}</p>
          {advice.shown.map((r) => (
            <Note key={r.id} advice={r} />
          ))}
          <Pager {...advice} />
        </Sheet>
      )}
      {sheet?.kind && (
        <Sheet open onClose={close} title={t('qism.recommendations.messageLabel')}>
          <Note advice={sheet} />
        </Sheet>
      )}

      {leave.classroom && (
        <Ask
          title={t('qism.leaveConfirmTitle', { name: leave.classroom.name })}
          body={t('qism.leaveConfirmBody')}
          onCancel={leave.busy ? () => {} : leave.cancel}
          data-qism-leave-ask
        >
          <button
            type="button"
            className="pt-key pt-warn"
            onClick={leave.confirm}
            disabled={leave.busy}
            data-qism-leave-confirm
          >
            {t('qism.leaveConfirm')}
          </button>
          <button type="button" className="pt-key" onClick={leave.cancel} disabled={leave.busy} autoFocus>
            {t('qism.cancel')}
          </button>
        </Ask>
      )}
    </PortStage>
  );
}
