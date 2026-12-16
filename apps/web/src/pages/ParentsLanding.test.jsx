import { beforeAll, describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import i18n from '../i18n';
import { ParentsLandingView, PARRAIN_KEY } from './ParentsLanding';
import { founder as FOUNDER } from '../config/founder';

/**
 * /parents — the parents' first page: one line, ONE button to the parent's door, the Sunday e-mail as it really is
 * (marked « Exemple »), the teacher without an invented name, no amount while payments are closed, no dead end while
 * registration is closed.
 */
const EMPTY = { name: '', role: '', photo: '' };
const render = (props) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <ParentsLandingView registrationOpen paymentsOpen={false} founder={EMPTY} {...props} />
    </MemoryRouter>,
  );
const text = (html) => html.replace(/<span data-price-cents[^>]*>([^<]*)<\/span>/g, '$1').replace(/<[^>]+>/g, ' ').replace(/[ \t\r\n]+/g, ' '); // no-break spaces kept: they are checked
const NBSP = ' ';

beforeAll(() => i18n.loadNamespaces('parents'));

describe('the parents’ first page', () => {
  it('registration open: the one line, then the button to the parent’s door, twice at most and never to /contact', () => {
    const html = render({ registrationOpen: true });
    expect(text(html)).toContain('Chaque dimanche, vous savez où il en est.');
    expect(html).toContain('brevet 2027');
    expect(html).toContain('data-parents-registration="open"');
    expect(html).not.toContain('data-parents-registration="closed"');
    expect(html.match(/href="\/register\?type=parent"/g)).toHaveLength(2); // the hero and the price: one per screen
    expect(html).toContain('Commencer pour mon enfant');
    expect(text(html)).toContain('Gratuit pour commencer, sans carte bancaire.');
    expect(html).not.toContain('href="/contact"');
    expect(html.indexOf('<h1')).toBeLessThan(html.indexOf('href="/register?type=parent"'));
  });

  it('registration closed: says so honestly and offers the contact page, never the door that would refuse', () => {
    const html = render({ registrationOpen: false });
    expect(html).toContain('data-parents-registration="closed"');
    expect(html).not.toContain('href="/register?type=parent"');
    expect(html).toContain('href="/contact"');
    expect(text(html)).toContain('Les inscriptions ne sont pas encore ouvertes.');
  });

  it('while the server has not answered: no button and no « closed » on a guess', () => {
    const html = render({ registrationOpen: null });
    expect(html).not.toContain('href="/register?type=parent"');
    expect(html).not.toContain('data-parents-registration');
    expect(html).toContain('aria-busy="true"');
  });

  it('payments closed: nothing is paid today, and the only amount is 0 €', () => {
    const t = text(render({ paymentsOpen: false }));
    expect(t).toContain('Gratuit pour commencer');
    expect(t).toContain('Aujourd’hui, rien n’est payant.');
    expect(t.match(/\d[\d\s]*€|\bEUR\b/g) ?? t.match(/0&nbsp;€/g)).toHaveLength(1);
    expect(t).toMatch(/(^|[^\d])0(&nbsp;|\s)€/);
  });

  it('payments open: the price the administrator set, with its period, and no 0 €', () => {
    const t = text(render({ paymentsOpen: true, price: { amountCents: 490, interval: 'month', currency: 'EUR', intervalCount: 1 } }));
    expect(t).toContain(`4,90${NBSP}€`);
    expect(t).toContain('par mois');
    expect(t.match(/€/g)).toHaveLength(1);
  });

  it('payments open, no price set: no amount on this page', () => {
    const html = render({ paymentsOpen: true });
    expect(text(html)).toContain('Gratuit pour commencer');
    expect(html).not.toMatch(/€|\bEUR\b/);
  });

  it('shows the Sunday e-mail in the real e-mail’s order, marked as an example', () => {
    const t = text(render({}));
    const order = [
      `Inès${NBSP}: 3${NBSP}séances sur${NBSP}3 cette semaine`,
      'Exemple',
      'Bonjour,',
      `Inès a fait toutes ses séances cette semaine (3${NBSP}sur${NBSP}3).`,
      'Semaine du lundi',
      `Son travail${NBSP}:`,
      `Ce qui est acquis cette semaine${NBSP}:`,
      `Brevet${NBSP}: 4${NBSP}chapitres prêts sur${NBSP}13.`,
      `Le prochain point${NBSP}:`,
      `Une chose à lui dire${NBSP}:`,
      'Ouvrir mon espace',
      'Pour ne plus recevoir ce courriel',
    ];
    let at = -1;
    for (const sentence of order) {
      const next = t.indexOf(sentence, at + 1);
      expect(next, sentence).toBeGreaterThan(at);
      at = next;
    }
    expect(t).toContain('Le prénom et les chiffres sont inventés.');
  });

  it('follows the real e-mail’s sentences (apps/api › ParentWeeklyReportNotification, WeekHeadline)', () => {
    // the PHP source writes its no-break spaces `\u{00A0}` or plain: both read as a space here
    // the e-mail's body, and its subject / sentence / thing to say (apps/api › Domain/Family/WeekHeadline)
    const php = ['Notifications/ParentWeeklyReportNotification.php', 'Domain/Family/WeekHeadline.php']
      .map((file) => readFileSync(new URL(`../../../api/app/${file}`, import.meta.url), 'utf8'))
      .join('\n')
      .replaceAll('\\u{00A0}', ' ')
      .replace(/[\u00a0\u202f]/g, ' ');
    for (const label of [
      'Son travail :',
      'de vrai travail.',
      'Ce qui est acquis cette semaine :',
      'Brevet :',
      "self::count($ready, 'chapitre prêt', 'chapitres prêts')).' sur '.$summary['total']",
      'Le prochain point :',
      'Une chose à lui dire :',
      'Ouvrir mon espace',
      'Pour ne plus recevoir ce courriel',
      // the sample is the case `all`: its subject, its sentence and the thing to say
      'self::sessionsSubject($first, $done, $total)',
      "' a fait '.($total === 1 ? 'sa séance' : 'toutes ses séances')",
      'Tu as fait toutes tes séances',
      ' cette semaine. Bravo, continue comme ça.',
      ' sur {$total} cette semaine',
    ]) {
      expect(php, label).toContain(label);
    }
  });

  it('the four steps, the two promises and the four questions', () => {
    const t = text(render({}));
    for (const s of [
      'Vous créez les comptes',
      'Ma boussole',
      `10${NBSP}minutes`,
      'Il suit son plan',
      'Vous recevez le courriel du dimanche',
    ])
      expect(t).toContain(s);
    for (const s of [
      'Le programme officiel',
      'jamais contre le professeur',
      'Vous voyez ses progrès, pas ses copies',
      `Avant 15${NBSP}ans, son compte attend votre accord`,
    ])
      expect(t).toContain(s);
    for (const s of [
      'Combien de temps par semaine',
      'De quoi a-t-il besoin',
      'Et s’il ne fait rien',
      'Comment arrêter',
    ])
      expect(t).toContain(s);
  });

  it('headings in order: one h1, then h2 for each block', () => {
    const html = render({});
    const levels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
    expect(levels.filter((l) => l === 1)).toHaveLength(1);
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i += 1) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
  });

  it('who is behind: what the owner gave; without a name, a sentence with no name and no face', () => {
    expect(FOUNDER.name).toBe('Abdennour Bouhounali'); // given by the owner, 2026-12-16
    expect(FOUNDER.photo).toBeTruthy();
    const empty = render({ founder: EMPTY });
    expect(empty).toContain('data-founder="anonymous"');
    expect(text(empty)).toContain('Smarter Academy est faite par un professeur de mathématiques.');
    expect(empty).not.toContain('<img');

    const named = render({
      founder: { name: 'Camille Exemple', role: 'Professeur de mathématiques.', photo: '/founder/photo.jpg' },
    });
    expect(named).toContain('data-founder="named"');
    expect(named).toContain('src="/founder/photo.jpg"');
    expect(named).toContain('alt="Camille Exemple, fondateur de Smarter Academy"');
    expect(text(named)).toMatch(/Camille Exemple\s+Professeur de mathématiques\./);
  });

  it('keeps the referral code under the key the sign-up reads', () => {
    expect(PARRAIN_KEY).toBe('sa:parrain');
  });

  it('speaks French, left to right, with no raw key', () => {
    const html = render({});
    expect(html).not.toMatch(/[\u0600-\u06FF]/);
    expect(html).not.toContain('dir="rtl"');
    expect(html).not.toMatch(/\b(?:hero|mail|steps|founder|trust|price|faq|closed|meta)\.[a-zA-Z]+\b/);
  });
});
