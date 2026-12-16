# « الوصول والحدود » — Access & Limits for features

> **Status (2026-11-22).** Covers the per-tier access to Math Lab instruments, notebook and saved works, and their
> quotas. Imported from the Algerian platform (DZ dev 7f4cef1c) on 2026-11-22. True here: the whole mechanism (API
> `Domain/Access/Features/`, `useFeatureAccess`, `/admin/offres/acces`). Not true here: the interface strings are still
> Arabic (steps 1C–1E); the seed's free/premium split follows the DZ 4AM programme, not a French one (§9).

> **Authoritative** for: which subscription **tier** (free / premium) may use
> each Math Lab instrument, the notebook (كرّاسي) and saved Math Lab works;
> the quotas on **notebook copies** and **document generations**; the usage
> ledger; the admin configuration screen and its API. Established
> 2026-09-25. The code is the source of truth; this file describes it.
>
> Not in scope (see their own contracts): the tier of a **lesson or
> exercise** (`lessons.tier` — `ADMIN_PANEL_ARCHITECTURE.md` Annexe A6),
> teacher **plans and seats** (`TEACHER_CLASSROOM_ARCHITECTURE.md` §5), the
> Math Lab **file** quotas (1 MB, 3 per work, 50 per account —
> `MATH_LAB.md` §5.7, fixed technical bounds, not a commercial rule).

## 1. The rule this document exists to enforce

**No Free/Premium rule is written in code.** No component, controller or
service writes `if (plan === 'premium')`, `if (user.isPremium)`, or holds a
number such as `FREE_LIMIT = 3`. There is exactly one question, asked in one
place:

```text
FeatureAccessService::decide(user, featureKey)      apps/api/app/Domain/Access/Features/
   ↓ tier      EntitlementService::decide(user, premium)   ← the ONLY tier authority (unchanged)
   ↓ policy    feature_access_policies row                 ← what the admin configured (DB)
   ↓ quota     usage_events counted in the period          ← counted under a row lock
   = FeatureDecision {allowed, reason, tier, quota{used, limit, remaining, unlimited, period, resetsAt}}
```

The frontend **reads** `GET /me/feature-access` to draw locks and counters
(`features/access/featureAccess.js`, `hooks/useFeatureAccess.js`). It never
authorises anything: every protected action is re-checked on the server.
`featureAccess.test.js` fails if a tier comparison appears in the client
helper.

## 2. Tiers

Two, closed (`App\Domain\Access\AccessTier`): `free` and `premium`. A user's
tier is **not** stored: it is `EntitlementService::decide($user, 'premium')`:

| Tier | Who | `tierReason` |
|---|---|---|
| premium | student with a running subscription entitlement | `subscription_entitlement` |
| premium | student with an activation code | `activation_code` |
| premium | student with an admin override | `admin_override` |
| premium | **every teacher account** | `teacher_role` |
| premium | **every admin account** (since 2026-10-05: the admin is a content reviewer) | `admin_role` |
| free | everyone else | `premium_required` |

**Publication by viewer** (2026-10-07, `ContentAccess::visibleStatuses`):
`published` → everyone; `hidden` → admin and teachers flagged ambassador
« سفير »; `draft` and `archived` → admin only. Grade activation is still
checked, class visibility never applies to admin/ambassador, and no learning
write opens (`learner`). See `ADMIN_PANEL_ARCHITECTURE.md` §8 and Annexe A8.

**Teachers** are therefore premium **explicitly**, through the existing
`VIA_TEACHER_ROLE` rule, not by an accidental bypass. They receive exactly
what the premium column says, limits included if the admin sets some, and a
feature switched off globally is off for them too. Their Math Lab
(`/enseignant/atelier`) and their own notebook (`/enseignant/cahier`) go
through the same checks. Reading a **student's** notebook
(`…/students/{id}/notebook`) is never subject to the student's tier.

## 3. Features (the closed registry)

`App\Domain\Access\Features\FeatureRegistry` — keys are code, values are DB.

| Key | Group | Quota (usage type) | What is gated |
|---|---|---|---|
| `math_lab.tool.<id>` — one per id in `MathLabTools` (14 today) | `math_lab_tool` | none | opening a saved work of that instrument, changing its state, duplicating it, attaching a file to it, creating a work in it |
| `notebook` | `notebook` | `notebook_copy` | creating, editing and reviewing notes |
| `math_lab.documents` | `documents` | `document_generation` | creating a saved Math Lab work (first save or copy) |
| `thinking_lab.ladder` (2026-11-01) | `thinking_lab` | none | every `/thinking-lab/*` route of « مختبر التفكير » (`THINKING_LAB.md` §6.6). No row = open to both tiers (plan §17 n° 4, proposed); the admin's « مختبر التفكير » section closes it. The teacher's read-only preview (`/teacher/thinking-lab/*`) is behind `can:teacher` only and is not affected. |
| `thinking_lab.challenge.<id>`, `thinking_lab.lesson.<id>` (2026-12-16) | `thinking_lab_item` | none | ONE puzzle, ONE method lesson, on each of its routes. Derived from the content index; the key of the whole space is asked first. An item closed by the administrator leaves the pupil's lists; a paid one stays, marked « accès complet » |
| `game.<id>` (2026-12-16) | `game` | none | starting a run of that game (`MADAR_GAME.md`): 422 `game_closed` or `premium_required`. Derived from `MadarRun::GAMES`. It comes before the teacher's own choice and holds for the teacher's play too. Not the `free` field of a game, which means « costs no heart » |
| `compass`, `test_eve`, `brevet_blanc` (2026-12-16) | `space` | none | starting « Ma boussole »; opening « Contrôle demain »; the page « Brevet blanc » (**page only**: the paper is put together in the browser, the server has no act to refuse) |

The tool keys **derive** from `MathLabTools::ids()`: a new instrument has a
key the moment it is in the server registry. A key with **no row** in
`feature_access_policies` resolves to `FeatureRegistry::defaults()` — open to
both tiers, no limit — and the admin screen marks it « غير مضبوطة بعد ».
Same philosophy as `lessons.tier`: nothing closes because a row is missing;
closing is a decision.

What stays allowed when a feature is closed — **a closed feature never
confiscates work**: listing, renaming, starring and deleting Math Lab works;
reading, archiving and deleting notes.

**The three modes** (founder, 2026-12-16: « control their access: free / paid »). The administrator's screen speaks of a
content as `free`, `paid` or `closed`; the row says it: `closed` = `is_enabled` false (closed for EVERYBODY, subscribers
and teachers included), `paid` = premium only, `free` = both tiers. Changing the mode keeps the quotas. A lesson has two
modes, `lessons.tier`; its exercises follow it unless `practice_exercises.tier` says otherwise. While payments are closed
(`PaymentGate`), `paid` locks nobody: the choices are kept and take effect when payments open. `closed` applies at once.

### The four offers (2026-12-16)

Owner: « the teacher always has free account, redesign the offre pages so it will be only for student, groupe of students
(like school), parrinage, groupe of parrent ». One admin page, « Offres » (`/admin/offres?offre=`, `pages/admin/offers/`),
with the payment switch at its top. A teacher has no offer: his page « Ma formule » is gone (the API's teacher plans are
still there, used by no page).

| Offer | What the admin sets | Who buys, where | What it gives |
|---|---|---|---|
| Élève | a period and its prices (below) | the student `/espace/abonnement`, a parent `/parent/abonnement` | the full access of one student |
| Groupe d'élèves | open or closed; « from N students, P % off » | a school director, `/etablissement/places` | ONE code for N students |
| Groupe de parents | the same, its own lines | a parent, `/parent/groupe` | ONE code for N children |
| Parrainage | open or closed; a reduction for each family | nobody: the parent's link (`PARENT_SPACE.md`) | a reduction on the invited family's first payment, then one for the family that invited |

- The last three are closed until the admin opens them, and are not sold while payments are closed.
- **A group is paid once** and follows the student's price of the moment (its starting price included). The access ends on
  the offer's own date, or one period after the purchase. Its code is an association code (« Codes d'association » below)
  born from the payment, once (`GroupOfferService::fulfil`, `association_codes.payment_reference`).
- **A referral reward is never cash.** The referrer's is taken off his running subscription's next invoice (Stripe's
  customer balance), else kept for his next purchase (`ReferralRewardService`, `family_referrals`).
- The manual school licence (`SCHOOL_ADMIN_SPACE.md` §5bis) still exists beside the school's offer.
- Settings: `Domain/Plans/OfferSettings` (`platform_settings`, key `offers`). Tests: `OffersTest`, `offerDraft.test.js`,
  `groupQuote.test.js`.

### The price of the full access (2026-12-16)

`Domain/Plans/AccessPriceService` — the first active public pupil plan (`student-premium`, created with the first price), its period and its prices.
The period is a month, a year (both renewed by Stripe), or ONE payment until a date (`one_time` + `access_until`: « until
June 2027 », open to the end of that day in Paris, never renewed; after it nothing is sold). `GET /billing/status` carries it as `price` **while payments are
open**; the visitors' home page and `/parents` write it, and « 0 € » while payments are closed.

**Starting prices** (owner: « a price for a period like a week then the price rise to another price »): up to five, each
until its last day included, then the normal price (`plan_prices`, status `step`, `sold_until`). The change happens by
itself at midnight in Paris; the pages announce it (`until`, `next`). Whoever subscribed at a starting price keeps it at
each renewal. A starting price can also be kept for the first N students (`plan_prices.places`, owner 2026-12-17: « les 100
premiers élèves 9.99 »): the date or the last place ends it, whichever comes first. A place is a student who PAID that
amount, in any version of the plan, so correcting the offer never resets the count. A payment page already opened keeps
its price, so a few sales may pass N. A group's purchase follows the price of the moment and takes no place.


- **Who has paid keeps what he bought until his end date.** A new price publishes a new plan VERSION; a subscription
  keeps its version and its `ends_at`, and the access is read from its entitlement, never from a price. A lesson or a
  game that becomes paid, a price that changes, a plan archived, payments closed and opened again: none touches him
  (`AccessPriceTest`). Only `closed` does, and its confirmation says so.
- **Nobody pays another price than the one he read.** The amount debited is the PROVIDER's. The admin's price makes its
  own Stripe price at the first sale (`StripePaymentProvider`, found again by its lookup key, e.g.
  `student-premium-year-3500-eur`); nothing is copied by hand, and `STRIPE_PRICE_ANNUAL` only serves while no price is
  set. If Stripe's amount is not the displayed one, `CheckoutService` refuses to sell.

### A class is free; its students pay (2026-12-16)

Owner: « the teacher open a class for free , send link to join for free , the student join th class for fre , but to see
the paid lessons no he must pay ». A teacher opens classes and welcomes students without limit and without paying
(`PlanEntitlementResolver`: a teacher with no plan is limited by nothing; only a plan the administrator creates can set a
limit). Being in a class opens NO paid lesson: the student, or a parent, has their own subscription. The one exception is
a SCHOOL that bought a licence (`school_licence`): it paid for its students. Test: `ClassroomAccessIsPersonalTest`.

### Paying online (2026-12-16)

France sells **online only, by Stripe** (owner). An activation code stays a gift or an arrangement, behind « J'ai un
code ». Every locked panel leads to `/espace/abonnement`.

| Who | Page | API |
|---|---|---|
| the student | `/espace/abonnement` | `POST /billing/checkout`, `GET` and changes on `/billing/subscription`, `POST /billing/portal` |
| a parent or a director, for a group | `/parent/groupe`, `/etablissement/places` | `group-offer` (§8) |
| a linked parent, for one child | `/parent/abonnement` | `/parent/children/{id}/billing` (`checkout`, `portal`, `cancel`, `resume`) |

- **Only Stripe's signed webhook opens an access.** The return address (`?statut=succes`) only makes the page wait.
- **The subscription belongs to the student; the card belongs to the payer** (`subscriptions.payer_id`). What a parent
  pays, neither the student nor another parent can stop. What a student pays, a linked parent may manage.
- Stopping the renewal keeps the access until the paid end date; it can be resumed until then.
- A webhook that failed is processed again when Stripe resends it; a processed one never counts twice.
- Deleting an account, or withdrawing a parent's consent, stops the renewal at Stripe first. If Stripe does not answer,
  nothing is deleted.
- The admin's « Vérifier avec Stripe » (`GET /admin/payments/check`) asks Stripe whether the account can charge, the
  webhook is right and the customer portal is saved. It reads only.

Code: `Domain/Billing`, `features/billing/`. Tests: `StripeOnlinePaymentTest`, `OffersTest` (the real adapter on a fake network).
NOT run against the real Stripe yet.

## 4. What counts as one unit

| Usage type | Counts one | Does NOT count |
|---|---|---|
| `document_generation` | a **new** Math Lab work stored on the server: `POST /math-lab/documents` (the first save of a new work — autosave creates it only after the first change) or `POST /math-lab/documents/{id}/duplicate` | autosave / `PATCH`, rename, favourite, file attachments, PNG export (client-side), opening a tool, using a tool in the lesson overlay (nothing is saved there) |
| `notebook_copy` | a **new** note: `POST /practice/notes`, whatever its origin (lesson, exercise, « أضف إلى كرّاسي », Math Lab « أضف إلى كرّاستي ») | editing, reviewing, archiving, pinning, printing (client-side `window.print`) |

« Notebook copy » had no prior meaning in the code (there is no notebook
duplication or export on the server); a *new note* is the only server-side
creation the notebook has, so it is the unit. The two types are never added
together.

**Consumption, not stock.** Deleting a work or a note does **not** give the
unit back. The ledger is append-only.

## 5. The ledger and the period

`usage_events` — one immutable row per unit:
`user_id, usage_type, feature_key, context (the Math Lab tool id for a work),
subject_id (created object, no FK), tier (at the time), created_at`.

"Used this period" is **counted**, never a stored counter:
`created_at ≥ period start`. The period is per feature
(`feature_access_policies.quota_period`):

| Period | Window | Reset |
|---|---|---|
| `month` (default) | calendar month in the app timezone (`config('app.timezone')`, UTC today) | the 1st of the next month, `resetsAt` in every quota payload |
| `lifetime` | everything ever consumed | never (`resetsAt: null`) |

Changing the period loses nothing (it only moves the window). Nothing resets
on the client: there is no counter in `localStorage`.

## 6. Atomicity — two simultaneous requests cannot exceed a quota

`FeatureAccessService::consume($user, $key, $create, $context)`:

```text
DB::transaction
  SELECT … FROM users WHERE id = ? FOR UPDATE      ← same lock discipline as MathLabFileService
  decide()  → recount usage_events INSIDE the lock
  refuse (FeatureAccessDenied) if not allowed or nothing remains
  $create() → the note / the document
  INSERT usage_events
commit
```

The check, the creation and the ledger row succeed or fail together: a
refusal creates nothing, a failed creation consumes nothing.
`FeatureQuotaConcurrencyTest` forks 4 processes on separate MySQL
connections that race for the last unit (with a 300 ms sleep inside the
critical section): exactly one wins. Removing the `lockForUpdate` line makes
it fail (verified). It is skipped on SQLite / without `pcntl`.

## 7. Refusals

`FeatureAccessDenied` → **403**, rendered by the exception itself, never
logged as an error (it is a normal answer):

```json
{ "success": false, "code": "premium_required", "message": "premium_required",
  "access": { "feature": "math_lab.tool.logic", "allowed": false, "reason": "premium_required", "tier": "free", "quota": null } }
```

`code` ∈ `feature_disabled` (switched off for everyone) · `premium_required`
(closed to free, open to premium) · `not_available` (closed to this tier
otherwise) · `quota_exceeded` (allowed, period consumed — `access.quota`
carries used / limit / remaining / resetsAt). It deliberately does **not**
extend `DomainException`, which the Math Lab and notebook controllers turn
into 404/422.

## 8. API

| Verb | Route | Who | Returns |
|---|---|---|---|
| GET | `/me/feature-access` | any verified user | `{tier, tierReason, features: {key: {group, toolId, enabled, allowed, reason, quota}}}` |
| GET | `/admin/access-policies` | `can:admin` | `{tiers, features: [{key, group, toolId, usageType, hasQuota, enabled, free{allowed, unlimited, limit}, premium{…}, period, configured, updatedAt}]}` |
| PUT | `/admin/access-policies/{key}` | `can:admin` | validated replacement of one row (below); logs `access_policy.updated` with before/after in `admin_activity_logs` |
| POST | `/admin/access-policies/mode` | `can:admin` | `{keys[], mode: free\|paid\|closed}` — all or nothing, at most 100 keys; logs only the rows that change; `{features}` |
| GET | `/admin/access-lessons?grade=` | `can:admin` | the published lessons of a grade by chapter, with their tier and the count of their exercises per tier |
| PATCH | `/admin/content/lesson/{id}/exercises-tier` | `can:admin` | `{tier: free\|premium\|null}` for the whole bank; `null` = like the lesson |
| GET | `/admin/offers` | `can:admin` | the four offers, their figures, `paymentsOpen` |
| PUT | `/admin/offers/student` | `can:admin` | `{name?, amountCents, interval: month\|year\|one_time, accessUntil?, steps: [{amountCents, until}]}`, 1 to 1 000 euros |
| PUT | `/admin/offers/school`, `/admin/offers/parents` | `can:admin` | `{open, tiers: [{min, percent}]}` |
| PUT | `/admin/offers/referral` | `can:admin` | `{open, friendCents, referrerCents}` |
| GET / POST | `/parent/group-offer`, `/school/group-offer` (`/checkout`) | a parent / a director | the offer and the codes already bought / `{seats}` → Stripe's address |
| GET | `/admin/access-usage` | `can:admin` | this month, per tier: `document_generation` / `notebook_copy` totals and distinct users; works created per tool per tier |
| GET | `/admin/users/{id}/feature-usage` | `can:admin` | one student/teacher: tier + reason, used / limit / remaining per quota, locked tools, works per tool (all time); 404 for an admin account |

`PUT` body — `unlimited` is **explicit**, never a huge number:

```json
{ "enabled": true,
  "free":    { "allowed": true, "unlimited": false, "limit": 50 },
  "premium": { "allowed": true, "unlimited": true },
  "period":  "month" }
```

Refused with 422: unknown key, a missing tier, `allowed` not boolean, a
quota feature without `unlimited`, a limit that is not an integer in
0…1 000 000 (strings too), a limit on a feature without quota, an unknown
period. In the DB `NULL` means unlimited (the project convention of
`EntitlementKeys`); the API and the UI speak `unlimited: true`.

Every change takes effect on the **next request** of every user: the
service memoises the policies for one request only (flushed on
`RequestHandled`, `AppServiceProvider`), there is no other cache, no deploy,
no frontend rebuild.

## 9. Initial values (seed data, not rules)

Inserted **once** by the migration `2026_09_30_000001_…` (the deploy does not
run seeders). Edit them in the admin screen, not in code.

| Feature | Free | Premium |
|---|---|---|
| Instruments anchored in the DZ 4AM programme (the split was never redone for France): whiteboard, functionGrapher, geometry3d, probabilityStats, algebra, vectors, trigonometry, transformations, numberLab, measurement | ✔ | ✔ |
| Beyond-programme instruments: sequences, conics, analysis, logic | ✘ | ✔ |
| Notebook | ✔, **50 new notes / month** | ✔, unlimited |
| Saved Math Lab works | ✔, **10 new works / month** | ✔, unlimited |

No Free/Premium classification of the Math Lab existed before; this one
follows the « beyond the programme stays one click away » split of
`MATH_LAB.md`. **Pending owner confirmation** — for France too (plan §7).

## 10. Frontend

| Surface | Behaviour |
|---|---|
| `useFeatureAccess()` (`hooks/`) | one module-level store, one fetch per token, `refreshFeatureAccess()` after each creation, `reportRefusal()` applies a 403 body without a second call. No provider above the router (bundle rule 1). Until the summary arrives **nothing is closed** — the server decides. |
| Math Lab home, « جديد » menu, lesson-overlay picker | a tool switched off globally is hidden; a tool closed to the tier stays **visible with a lock badge** (« وصول كامل »); the works counter (`QuotaMeter`) sits under « أعمالي » |
| Tool page (`MathLabToolPage` → `ToolGate`) and overlay (`ToolHost`) | closed → `FeatureLockedPanel` (reason, Arabic explanation, « تفعيل الوصول الكامل » for students), the tool is not mounted |
| Saving a new work | a 403 stops the autosave loop (`saveState: 'blocked'`, no retry storm) and shows the panel with used / limit / reset date as the shell's banner |
| « أعمالي » duplicate | a refused copy shows the panel, not a generic error |
| Notebook window | new-note counter while the limit is finite; a refused save shows the panel; the text stays in the window and in the local draft |
| « Mon cahier » | counter of new notes in the header |
| A page closed to him (`components/access/FeatureGate.jsx`, a parent route of `App.jsx`) | games, puzzles, « Ma boussole », « Contrôle demain », « Brevet blanc »: `FeatureLockedPanel … page` says why, with a way back; the page is not mounted |
| Admin `/admin/offres/acces` (« Gratuit ou payant », under Offres; `?onglet=`) | Leçons (by chapter; the lesson, its exercises), Jeux, Atelier (the collège's tools only), Énigmes, Autres espaces: Gratuit / Payant / Fermé per line, per list; Limites (the notebook and works editors, this month's usage). **Confirmation** before « Fermé », always, and before « Payant » when it takes something away now (`confirmFor`); for a limit, `isRestrictive`. A banner says when payments are closed |
| Student / teacher detail pages | `FeatureUsagePanel`: tier + reason, used / limit / remaining, locked tools, works per tool |

Strings: student-facing in `access.json` (`feature.*`, eager — the panel is
shared by the Math Lab and the notebook), admin in `admin.json` (`access.*`,
`nav.accessLimits`), one Math Lab status in `mathlab.json`
(`shell.saveBlocked`). Tool names in admin come from `mathlab`
`tools.<id>.name` (the convention is pinned by `accessPolicies.test.js`)
instead of importing the tool registry and its engines.

**Honest limit.** Every Math Lab instrument runs entirely in the browser;
its code is in the bundle. A determined user can render a closed instrument
locally (the lesson overlay saves nothing). What the server **can** protect
— and does — is everything that touches it: creating, opening, changing,
copying a work of that instrument and attaching files to it.

## 11. How to…

**Add a Math Lab instrument.** Follow `MATH_LAB.md` §3.2. Its feature key
exists automatically (derived from `MathLabTools`) and is **open to both
tiers** until the admin decides otherwise. To ship it closed, add a migration
that inserts its `feature_access_policies` row — never a condition in code.

**Add a new gated feature.** (1) A constant and an entry in
`FeatureRegistry::all()` (with a usage type if it has a quota — add the type
to `USAGE_TYPES` and define precisely what one unit is, in §4 of this file).
(2) At the server choke point: `ensure()` for access, `consume()` around the
creation for a quota. (3) Optionally a migration inserting its initial row.
(4) In the client, read it with `featureState(summary, key)`. (5) Tests in
`FeatureAccessTest`. The admin screen lists it without change for quota
features and tools; a new *group* needs its tab or its line in `pages/admin/access/AccessFeatures.jsx`.

**Give one account an exception.** Not here: rows are per tier. Grant the
account premium (admin override / activation code) — `ADMIN_PANEL_ARCHITECTURE.md` A6.

## 12. Tests that own this document

- `apps/api/tests/Feature/FeatureAccessTest.php` — initial rows cover every
  tool; the 4-case tool matrix; direct-API refusal (create, open, change
  state, duplicate, attach) while list / rename / delete stay allowed;
  global switch closes teachers too; teacher = premium (`teacher_role`);
  notebook and document quotas per tier (below / at the limit); edits and
  autosave do not count, copies do, deletion does not refund; the two
  resources are separate; monthly reset and lifetime; the summary payload;
  admin-only endpoints; admin changes (tool free → premium, a limit)
  applied at the next request and logged; invalid values refused; the
  admin list covers the registry; usage reports.
- `apps/api/tests/Feature/PlatformAccessTest.php` — games, puzzles, compass, test eve: paid and closed refused by the
  server; the modes; the lessons by chapter. `AccessPriceTest.php` — the price, and who has paid keeps his access.
- `apps/api/tests/Feature/FeatureQuotaConcurrencyTest.php` — the real race (§6).
- `apps/web/src/features/access/featureAccess.test.js`,
  `apps/web/src/features/admin/access/accessPolicies.test.js`.
- `apps/web/e2e/access-limits.mjs` — browser: locks, panel, direct API,
  counters, mobile overflow, admin round-trip with confirmation
  (`QA_ADMIN_TOKEN` for the admin part).
- Suites that test something else call `openAllFeatures()`
  (`tests/Support/FeatureAccessFixtures.php`) instead of depending on the
  seed values.

**E2E note.** The QA student `qa-eleve@smarter.dz` is on the free tier, so
the Math Lab e2e scripts of the premium-only instruments (`mathlab-logic`,
`mathlab-sequences`, `mathlab-conics`, `mathlab-analysis`) meet the lock
with the initial values: give the QA account premium (admin override) or
open those tools in the admin screen before running them.

## Codes d'association (2026-12-13, not validated by the owner)

An association code (`association_codes`, `App\Domain\Access\Association`) is ONE code shared by a homework-help
association, or bought by a school or a parent for a group (« The four offers » above; `buyer_id`, `audience`): a name, N seats, a deadline to enter it, an access offered until a date (default 2027-06-29). The admin
creates it, follows it, stops it and prints its A5 slip (`/admin/codes-association`). The parent enters it in « Compte ›
J'ai un code » (`/parent/code-association`, `POST /parent/association-codes/redeem`) for ONE linked child; a student may
enter it on his card page (`/activation-codes/redeem` tries an association code when the card is unknown). Each entry
takes one seat and writes an ordinary `entitlements` row (type `activation_code`, source `association_code`, reason =
the association's name), even while payments are closed, so the child is covered the day they open. A child already
covered takes no second seat. Stopping a code closes new entries, never an access given. Reasons: `invalid` (unknown,
malformed or stopped), `full`, `expired`, `guardian_pending` (under 15 without the parent's agreement). The code is kept
hashed AND encrypted, so the slip can be printed again. Walk: `apps/web/e2e/association-code.mjs`.
