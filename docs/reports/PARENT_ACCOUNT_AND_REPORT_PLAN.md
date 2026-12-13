# Parent account, diagnostic and weekly report — the plan

> **Status (2026-12-13): `Planned`. Nothing here is built.** Written after the owner's questions of 2026-12-13 on the
> France buying decision map (`Marketing FR/launch-plan/carte-decision-achat-france.html`). The screens are drawn in
> `docs/reports/mockups/espace-parent.html`; coding starts when he validates them.
> What exists today is described in `docs/architecture/PARENT_SPACE.md` — that document stays the authority on the
> current code and is corrected phase by phase.

## Why

The parent decides and pays. She buys **proof that her child is getting ready for the brevet**. Today:

- only the child has an account, which he creates alone, with no age asked;
- the parent reads through a link the child makes — the child authorises the parent, where French law needs the
  parent to authorise a child under 15;
- the report shows activity (time, answers), not readiness for the brevet;
- progress is measured only when the child answers evidence questions — a child who avoids them leaves the report empty.

## The parent's psychology — rules every screen obeys

1. **She has no time.** The answer is in the email itself. Opening the page is optional.
2. **One question per screen, one button per screen.** Never two primary actions side by side.
3. **Words before numbers.** A verdict sentence first (« Lina avance bien »), figures under it.
4. **No password.** She enters with a link sent to her email. Nothing to remember.
5. **Never an alarm.** No red, no ranking against other children. A weak chapter is amber and comes with what is planned for it.
6. **Never a surveillance tone.** Time spent off the page is not in the email.
7. **She is told what to do, in one line** (« Demandez-lui de vous montrer… »), never given a menu of options.
8. **Honest when we do not know.** « Pas assez de travail cette semaine pour mesurer » is a valid report.
9. **The child sees exactly what she sees** (rule kept from PARENT_SPACE.md §4).

## Phase 1 — Accounts and consent

| Piece | What is built |
|---|---|
| Age | Birth date asked at the child's sign-up (`users.birth_date` exists). Under 15 → the account needs a parent. |
| Parent sign-up | `parent` returns to `User::SELF_REGISTERABLE_ROLES`. Email only, then a sign-in link by email (signed, short-lived, single use). No password is required; Google stays possible. |
| Entrance A — parent first | The parent adds the child: first name, class, birth date. The child's login is created (a name and a code the parent hands over; no email needed for the child). |
| Entrance B — child first | The child signs up. Under 15: he gives a parent's email, the account is `pending_consent`. The parent's email opens one page: what is collected, what she will see, one button « J'autorise ». That gesture creates her account and the link. 15 or over: the account works at once; a parent is invited, and needed only to pay. |
| Consent record | New table `parental_consents`: child, parent, text version, date, how it was given, withdrawal date. Nothing deleted. |
| Waiting account | Free part only. Reminder to the parent on day 3. Deleted on day 7 without consent. |
| Parent's rights | On her account page: see, download and delete the child's data; withdraw consent (the account closes). |
| The private link `/p/…` | Kept as a second reader (the other parent, a tutor), now created from the parent's account or by a child of 15 or over. |
| Legal text | `Confidentialite.jsx` §6 bis says today that no parental consent exists: rewritten. **A lawyer reads it before registration opens** (FRANCE_REBUILD_PLAN §7, point 4). |

Reused: `parent_links`, `ParentLinkService`, the `/parent` routes, `ParentSpaceTest`.

## Phase 2 — The 3e diagnostic

- A new `TroisiemeDiagnosticProvider` on the existing engine (`Domain/Diagnostic`): one skill per chapter (13), plus the 4e bases each chapter needs.
- Questions come from the built lesson banks (`content/practice/3e`). **Checked 2026-12-13: the banks are fixed items** (2,150 exercises: 43 lessons × 5 levels × 10, each question tagged with its learning point; nothing generates numbers). So the second diagnostic draws OTHER items of the same learning point and level and never one the child has already seen: different numbers, same skill, no generator to write.
- It opens by asking « Où en est ta classe ? »: a chapter not yet taught is « pas encore vu », never weak.
- Played as the parcel run of kit2d — no clock, easy first — in two sittings of about 10 minutes. Offered after the child's first win, never before it.
- Result per chapter: `prêt` / `presque` / `à travailler` / `pas encore vu`.
- The diagnostic writes evidence into the same mastery tracking, so readiness is never empty on day one.
- **The second diagnostic**: same skills, same difficulty, other numbers. It gives the before and after.
- `features.diagnostic` turns on for 3e only; the dead 6e provider stays off.

## Phase 3 — Evidence that does not depend on the child's good will

- **The weekly plan**: three sessions of 15 minutes, built by the platform from the diagnostic and the class's chapter — a piece of lesson, then bank questions on a weak chapter, as the parcel run. The child does « ma séance », not « des exercices ».
- **« Le point de la semaine »**: five questions, about five minutes, open from Friday. Fresh evidence every week.
- **The « not measured » state**: a chapter with too little recent evidence is shown as such, never guessed.
- « Contrôle demain » (the map's February item) uses the same session builder — `Planned`, after this plan.

## Phase 4 — Readiness

`BrevetReadinessService`: one state per chapter from the learning-point states of Mastery V2 (seeded by the
diagnostic), plus `not_seen` (the class's progression) and `not_measured`. One shape for the parent's page, the email
and the child's own « Ce que voit ton parent ».

## Phase 5 — The parent's pages (phone first, 390×844 and 1366×768)

Three places, no more: **« Aujourd'hui »**, **« Chapitres »**, **« Compte »**.

- « Aujourd'hui »: the verdict sentence, the three sessions of the week, readiness (n chapters of 13), the next step, the days to the brevet. At most one button.
- « Chapitres »: the 13 chapters with their state; one opens to what is mastered and what is next.
- « Compte »: the child, the Pass, a second reader, consent and data, the emails.
- They replace `ParentHome` and `ParentChildReport`; the detail tables stay behind « Voir le détail ».

## Phase 6 — The Sunday email

- Sunday 18:00 (school time zone), for the week Monday → Sunday. Replaces the Monday 08:00 mail.
- In order: verdict sentence · the three sessions · what was mastered, in plain words · the next weak point and next week's plan · readiness · one thing to say to the child · the teacher's signature · one button.
- A quiet-week version, and a first-week version after the diagnostic.
- Off the email: time away from the page (kept on the detail page).

## Phase 7 — The Pass

One payment, made from the parent's account, opening the child's access until the brevet; no renewal. The billing code
is built around subscriptions — **to check before estimating**. Price and refund rule wait for the owner (39 € and 14
days are proposals, not decisions). Payments stay closed behind the admin switch until he opens them.

## Order and checks

1 → 2 → 4 → 5 → 6 → 3 → 7. The report ships before the sale opens; the weekly plan follows as soon as the report shows.

Each phase: its API tests (`php8.4 artisan test`), its web tests, a walk of the parent pages at both sizes, the
documents it makes false corrected in the same task (`PARENT_SPACE.md`, `DIAGNOSTIC_6E.md`, `PROGRESS_MODEL.md`,
`FRANCE_REBUILD_PLAN.md` §9). Work on `dev`; `main` is not touched without his word.

## Decided by default — for the owner to confirm

| # | Default | Other choice |
|---|---|---|
| 1 | A waiting account lasts 7 days | shorter, or no play at all before consent |
| 2 | The parent signs in by an emailed link, no password | a password too |
| 3 | The email leaves Sunday at 18:00 | Monday 08:00 as today |
| 4 | « Le point de la semaine » is offered, and its absence is said in the report | required before the report |
| 5 | Time away from the page leaves the email | kept in it |
| 6 | The Algerian platform is not changed by this plan (French law) | mirrored later |

## Not in this plan

The WhatsApp weekly message, the result card and the referral link, the association code, « Contrôle demain », the
teacher's side.
