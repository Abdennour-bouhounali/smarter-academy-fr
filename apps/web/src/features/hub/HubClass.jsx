/**
 * « MA CLASSE » AS A PLACE (the hub's screen 12; owner, 2026-12-09, the accepted mockup) — the class he is in (its
 * pennant, his teacher, what stays open), his teacher's advice and, always in sight, WHAT HIS TEACHER SEES; alone, the
 * code his teacher gave him, typed, under the same text. The page (`pages/student/Qism`) keeps every decision: this
 * screen sends nothing by itself, it shows what the page holds and hands its gestures back.
 *
 * The text of what is shared is the page's own (`qism.sharing.*`, `SHARED_ITEMS`): a consent is not given on a second
 * version of a text. Joining is still ONE gesture, « J’accepte et je rejoins la classe », under that text.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import HubStage, { Art, Scene, Zero } from './HubStage';
import { streetBands, streetScene } from './hubArt';
import { pennantArt } from './hubArtPages';
import { SHARED_ITEMS } from '../../pages/student/qismConsent';
import './hubPages.css';

const T = {
  back: '‹ Moi',
  plain: 'Liste',
  sees: 'Ce que ton professeur voit',
  joinedOn: 'Rejointe le',
  change: 'Ce que change une classe',
  games: 'Dans l’espace jeux, tu te mesures à tes camarades chaque semaine.',
  left: (n) => `⌨ tape le code : encore ${n} caractère${n > 1 ? 's' : ''}`,
  whole: 'Six caractères : le code est complet.',
  adviceLine: 'Des conseils pour t’aider, jamais obligatoires : rien ne se verrouille et il n’y a pas de date limite.',
  open: 'Ouvrir',
  noAdvice: 'Ton professeur ne t’a pas encore laissé de conseil.',
  zeroIn: 'En classe, c’est ton professeur qui ouvre les leçons.',
  zeroOut: 'Ton professeur t’a donné un code ? Tape-le ici.',
  page: (k, n) => `${k} sur ${n}`,
  prev: 'Précédent',
  next: 'Suivant',
};
const KIND = { review_prerequisite: 'hb-c', recommend_lesson: 'hb-q', recommend_practice: 'hb-s' };
const PER_PAGE = 2;

/** A list shown a few at a time: what is on the page, and its pager's state. */
function usePages(list, per) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(list.length / per));
  const at = Math.min(page, pages - 1);
  return { shown: list.slice(at * per, at * per + per), at, pages, setPage };
}

function Pager({ at, pages, setPage, short = false }) {
  if (pages < 2) return null;
  return (
    <div className={`hb-pager${short ? ' hb-short' : ''}`} data-hub-pager>
      <button type="button" className="hb-sb" disabled={at === 0} onClick={() => setPage(at - 1)} aria-label={T.prev}>
        ‹
      </button>
      <span aria-label={T.page(at + 1, pages)}>{short ? `${at + 1}/${pages}` : T.page(at + 1, pages)}</span>
      <button type="button" className="hb-sb" disabled={at >= pages - 1} onClick={() => setPage(at + 1)} aria-label={T.next}>
        ›
      </button>
    </div>
  );
}

/**
 * @param {string} backTo   « Moi »
 * @param {string} plainTo  the plain page
 * @param {{ id: number|string, name: string, teacherName: string, gradeName: string, joinedOn: string }[]} classrooms  empty when he works alone
 * @param {string} openLine  what his class leaves open (« Toutes les leçons te sont ouvertes. »)
 * @param {object[]} recommendations  his teacher's advice, as `visibleRecommendations` returns it
 * @param {{ key: string, title: string, body: string, accept: string, busy: boolean, classroom: object|null, onAccept: () => void }|null} consent
 *        the ONE consent still waited for (a card, never a wall)
 * @param {{ code: string, onCode: (raw: string) => void, onJoin: (event) => void, pending: boolean }} join
 * @param {string|null} error    what the server refused, in a sentence
 * @param {string|null} joined   the sentence of a class just joined
 * @param {{ classroom: object|null, busy: boolean, ask: (classroom) => void, cancel: () => void, confirm: () => void }} leave
 */
export default function HubClass({ backTo, plainTo, classrooms = [], openLine, recommendations = [], consent = null, join, error = null, joined = null, leave }) {
  const { t } = useTranslation('student');
  const scene = useMemo(() => streetBands() + streetScene(88, 13, 1120, 210, 70), []);
  const inClass = classrooms.length > 0;
  const klass = usePages(classrooms, 1);
  const advice = usePages(recommendations, PER_PAGE);
  const current = klass.shown[0] ?? null;
  const pennant = useMemo(() => (current ? pennantArt(current.name) : ''), [current]);
  const missing = 6 - join.code.length;

  // the window that asks before he leaves closes on Escape, like every window of the hub
  const asking = leave.classroom;
  const cancel = leave.cancel;
  useEffect(() => {
    if (!asking) return undefined;
    const onKey = (event) => event.key === 'Escape' && cancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [asking, cancel]);

  const sees = (title, withIntro) => (
    <div className="hb-card hb-seescard hb-pop" style={{ left: 958, top: 84, width: 368, height: 620, '--d': 300 }} data-qism-sharing>
      <h3>{title}</h3>
      {withIntro && <p className="hb-mut">{t('qism.sharing.intro')}</p>}
      <ul className="hb-sees">
        {SHARED_ITEMS.map((item) => (
          <li key={item}>{t(`qism.sharing.items.${item}`)}</li>
        ))}
        <li className="hb-no">{t('qism.sharing.email')}</li>
      </ul>
      <p className="hb-mut">{t('qism.sharing.teacherNotes')}</p>
      <p className="hb-mut">{t('qism.sharing.leave')}</p>
      <p className="hb-mut" data-qism-sharing-school-future>
        {t('qism.sharing.schoolFuture')}
      </p>
    </div>
  );

  const adviceCard = (left, width) => (
    <div className="hb-card hb-pop" style={{ left, top: 84, width, height: 392, '--d': 220 }} data-qism-recommendations>
      <div className="hb-head">
        <h3>{t('qism.recommendations.title')}</h3>
        <Pager {...advice} short />
      </div>
      <p className="hb-mut" style={{ fontSize: 15 }}>
        {T.adviceLine}
      </p>
      {recommendations.length === 0 && <p style={{ marginTop: 14 }}>{T.noAdvice}</p>}
      {advice.shown.map((r) => {
        const title = r.learningPoint?.title || r.lesson?.title || '';
        return (
          <div key={r.id} className="hb-reco" data-qism-recommendation={r.kind}>
            <span className={`hb-tg ${KIND[r.kind] ?? ''}`}>{t(`qism.recommendations.kinds.${r.kind}`)}</span>
            <div className="hb-rrow">
              <div>
                <b className={r.message ? 'hb-cut2' : 'hb-cut3'} title={title}>
                  {title}
                </b>
                {r.message && (
                  <span className="hb-cut2" title={r.message} aria-label={t('qism.recommendations.messageLabel')}>
                    « {r.message} »
                  </span>
                )}
              </div>
              {r.lessonPath && (
                <Link className="hb-sb" to={r.lessonPath} aria-label={`${t('qism.recommendations.openLesson')} : ${r.lesson?.title ?? title}`}>
                  {T.open}
                </Link>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <HubStage screen="classe" data-qism-page>
      <Scene html={scene} />
      <div className="hb-hud">
        <Link className="hb-btn" to={backTo} data-hub-back>
          {T.back}
        </Link>
        <h1 className="hb-toon">{t('qism.title')}</h1>
        <span className="hb-sp" />
        <Link className="hb-btn" to={plainTo} data-hub-list>
          {T.plain}
        </Link>
      </div>

      {inClass ? (
        <>
          <div className="hb-card hb-pop" style={{ left: 40, top: 84, width: 430, height: 392, '--d': 140 }} aria-label={t('qism.currentTitle')} data-qism-current>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <Art html={pennant} style={{ display: 'contents' }} />
              <div style={{ minWidth: 0 }}>
                <p className="hb-mut" style={{ fontSize: 15 }}>
                  {t('qism.currentTitle')}
                </p>
                <h3 className="hb-cut2" style={{ fontSize: current.name.length > 14 ? 22 : 30 }}>
                  {current.name}
                </h3>
              </div>
            </div>
            <div className="hb-kv">
              <span>{t('qism.teacherLabel')}</span>
              <b>{current.teacherName || '—'}</b>
            </div>
            <div className="hb-kv">
              <span>{t('qism.gradeLabel')}</span>
              <b>{current.gradeName}</b>
            </div>
            {current.joinedOn && (
              <div className="hb-kv">
                <span>{T.joinedOn}</span>
                <b>{current.joinedOn}</b>
              </div>
            )}
            <p className="hb-free" style={{ marginTop: 12 }}>
              {openLine}
            </p>
            <p className="hb-mut" style={{ fontSize: 14.5, marginTop: 10 }} data-qism-one-class>
              {t('qism.oneClassOnly')}
            </p>
            <div className="hb-foot">
              <button type="button" className="hb-sb hb-r" onClick={() => leave.ask(current)} data-qism-leave>
                {t('qism.leave')}
              </button>
              <Pager {...klass} />
            </div>
          </div>
          {adviceCard(494, 440)}
          {sees(T.sees, false)}
        </>
      ) : (
        <>
          <form
            className="hb-card hb-pop"
            style={{ left: 40, top: 84, width: recommendations.length ? 430 : 894, height: 392, '--d': 140 }}
            onSubmit={join.onJoin}
            noValidate
            data-tour="qism.join"
            data-qism-join
          >
            <div style={{ display: 'flex', gap: 28 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p className="hb-mut" style={{ fontSize: 15 }}>
                  {t('qism.independentTitle')}
                </p>
                <h3 style={{ fontSize: 28 }}>{t('qism.joinTitle')}</h3>
                <p style={{ marginTop: 6 }}>{t('qism.joinBody')}</p>
                <input
                  className="hb-code"
                  id="join-code"
                  name="code"
                  type="text"
                  maxLength={6}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  dir="ltr"
                  autoFocus
                  value={join.code}
                  onChange={(event) => join.onCode(event.target.value)}
                  placeholder="······"
                  aria-label={t('qism.codeLabel')}
                  aria-invalid={error ? 'true' : undefined}
                />
                {error ? (
                  <p role="alert" className="hb-err">
                    {error}
                  </p>
                ) : (
                  <p className="hb-mut" style={{ fontSize: 14.5, marginTop: 8 }} data-hub-code-hint>
                    {missing > 0 ? T.left(missing) : T.whole}
                  </p>
                )}
                <button type="submit" className="hb-btn hb-y" style={{ marginTop: 12 }} disabled={join.pending || missing > 0} data-qism-consent-join>
                  {join.pending ? t('qism.joining') : t('qism.consentJoin')}
                </button>
              </div>
              {recommendations.length === 0 && (
                <div style={{ width: 330, borderLeft: '3px dashed #c3cdf0', paddingLeft: 24 }}>
                  <h3 style={{ fontSize: 19 }}>{T.change}</h3>
                  <p className="hb-mut" style={{ marginTop: 8, fontSize: 15.5 }}>
                    {t('qism.subtitle')}
                  </p>
                  <p className="hb-mut" style={{ marginTop: 10, fontSize: 15.5 }}>
                    {T.games}
                  </p>
                </div>
              )}
            </div>
          </form>
          {recommendations.length > 0 && adviceCard(494, 440)}
          {sees(t('qism.sharing.title'), true)}
        </>
      )}

      <Zero className="hb-z-cl" wave />
      {consent ? (
        <div className="hb-card hb-consent hb-pop" style={{ left: 318, top: 500, width: 616, height: 204, '--d': 400 }} data-qism-consent-required={consent.key}>
          <h3>{consent.title}</h3>
          <p>{consent.body}</p>
          {error && inClass && (
            <p role="alert" className="hb-err">
              {error}
            </p>
          )}
          <div className="hb-foot">
            <button type="button" className="hb-sb hb-y" onClick={consent.onAccept} disabled={consent.busy} data-qism-consent-accept>
              {consent.accept}
            </button>
            {consent.classroom && (
              <button type="button" className="hb-sb hb-r" onClick={() => leave.ask(consent.classroom)} disabled={consent.busy}>
                {t('qism.leave')}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="hb-bubble hb-b-cl hb-left hb-pop" style={{ '--d': 900 }} role={joined ? 'status' : undefined} data-qism-joined={joined ? '' : undefined}>
          {joined || (error && inClass ? error : inClass ? T.zeroIn : T.zeroOut)}
        </div>
      )}

      {asking && (
        <div className="hb-veil hb-on" onClick={leave.busy ? undefined : cancel} data-qism-leave-ask>
          <div className="hb-pane hb-ask" role="alertdialog" aria-modal="true" aria-labelledby="hb-ask-title" onClick={(event) => event.stopPropagation()}>
            <h3 id="hb-ask-title">{t('qism.leaveConfirmTitle', { name: asking.name })}</h3>
            <p>{t('qism.leaveConfirmBody')}</p>
            <div className="hb-row">
              <button type="button" className="hb-sb hb-r" onClick={leave.confirm} disabled={leave.busy} data-qism-leave-confirm>
                {t('qism.leaveConfirm')}
              </button>
              <button type="button" className="hb-sb" onClick={cancel} disabled={leave.busy} autoFocus>
                {t('qism.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </HubStage>
  );
}
