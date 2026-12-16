import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import '../i18n';
import PersonNameFields from '../components/auth/PersonNameFields';

/**
 * The public copy and the registration in French (FRANCE_REBUILD_PLAN.md §4quater): what a French family reads must be
 * true of this product today — the 3e whole, nothing sold — and carry no trace of the Algerian product. The numbers it
 * gives are counted again here, in the catalogue and in the exercise banks.
 */
const json = (ns) => JSON.parse(readFileSync(new URL(`../i18n/locales/fr/${ns}.json`, import.meta.url), 'utf8'));
const marketing = json('marketing');
const auth = json('auth');
const access = json('access');
const parents = json('parents');
const curriculum = (file) =>
  JSON.parse(readFileSync(new URL(`../../../../packages/core/curriculum/fr/${file}_3e_2026_2027.json`, import.meta.url), 'utf8'))[file];
const open3e = curriculum('lessons').filter((l) => l.status === 'available');
/** The exercises of one lesson, counted in its bank. */
const bankOf = (code) =>
  readdirSync(new URL(`../../../../content/practice/3e/${code}/`, import.meta.url), { recursive: true }).filter((f) =>
    /ex-[^/]+\.json$/.test(f),
  ).length;

const values = (node) => (typeof node === 'string' ? [node] : Object.values(node).flatMap(values));

describe('the public copy', () => {
  const all = [marketing, auth, access, parents].flatMap(values);

  it('holds no Arabic and no Algerian reference', () => {
    for (const s of all) {
      expect(s).not.toMatch(/[\u0600-\u06FF]/);
      expect(s, s).not.toMatch(/\bBEM\b|dinar|\bDA\b|DZD|wilaya|Alg[ée]ri/i);
    }
  });

  it('claims nothing the product does not do today', () => {
    for (const s of [...values(marketing), ...values(parents)]) {
      expect(s, s).not.toMatch(/Terminale|\b10\sexercices|2007|35\s?€|manuel|livre scolaire/i);
    }
    // The 3e is whole since 2026-12-15: no sentence says that its lessons are still to come.
    for (const s of [...values(marketing), ...values(auth)]) {
      expect(s, s).not.toMatch(/aucune n’est encore ouverte|en préparation|première leçon de 3e est ouverte/);
    }
    // A phone opens no lesson (RequireLargeScreen): the FAQ says so.
    expect(marketing.faq.items.device.a).toMatch(/ne s’ouvrent pas/);
  });

  it('follows the French typography', () => {
    for (const s of all) {
      expect(s, s).not.toContain("'");
      expect(s, s).not.toMatch(/ [:;!?]/); // a no-break space (U+00A0 / U+202F), never a plain one
      expect(s, s).not.toMatch(/\d(?:ème|eme)\b/);
    }
  });
});

describe('the numbers the site gives', () => {
  const plain = (s) => s.replace(/[\u00a0\u202f]/g, ' ');
  const banks = open3e.map((l) => bankOf(l.code));

  it('« 50 exercices par leçon »: every open lesson has at least that many', () => {
    const [bank] = marketing.method.around.items;
    expect(bank.t).toBe('exercices par leçon');
    expect(Math.min(...banks)).toBe(Number(bank.n));
  });

  it('« 2 350 exercices » is the sum of the banks', () => {
    const total = banks.reduce((a, b) => a + b, 0);
    expect(plain(marketing.home.free.lead)).toContain(`${String(total).replace(/(\d)(\d{3})$/, '$1 $2')} exercices`);
  });

  it('« 13 chapitres » is the number of chapters that have an open lesson', () => {
    const chapters = new Set(open3e.map((l) => l.unitId)).size;
    expect(plain(parents.trust.programme.text)).toContain(`dans ${chapters} chapitres`);
    expect(plain(parents.mail.brevet_other)).toContain(`sur ${chapters}.`);
  });

  it('every number written in a title or a description of a search result is one of those', () => {
    const known = new Set([open3e.length, new Set(open3e.map((l) => l.unitId)).size, 3, 2027]);
    for (const s of values(marketing.seo)) {
      for (const [n] of s.matchAll(/\d+/g)) expect(known.has(Number(n)) || /avant 15/.test(plain(s)), `${n} — ${s}`).toBe(true);
    }
  });
});

describe('the name fields follow the server', () => {
  it('know the three codes of utils/personName.js, and no other', () => {
    expect(Object.keys(auth.name.errors)).toEqual(['required', 'tooLong', 'invalid']);
    expect(auth.name.errors.invalid).toBe('Utilisez des lettres, des espaces, des traits d’union ou des apostrophes.');
  });

  it('render in French, left to right, and say which field is wrong', () => {
    const html = renderToStaticMarkup(
      <PersonNameFields value={{ firstName: 'Léa', lastName: '' }} onChange={() => {}} errors={{ lastName: 'invalid' }} />,
    );
    expect(html).toContain('Prénom');
    expect(html).toContain('Utilisez des lettres, des espaces, des traits d’union ou des apostrophes.');
    expect(html).not.toContain('dir="rtl"');
    expect(html).not.toContain('lang="ar"');
    expect(html).not.toMatch(/[\u0600-\u06FF]/);
  });
});
