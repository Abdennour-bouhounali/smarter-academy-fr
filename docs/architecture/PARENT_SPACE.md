# « Espace parent » — the parent link, real study time, closed garden

> Authoritative contract since 2026-10-22 (phase 1 of the « safe device » plan).
> The problem it answers: parents and teachers are afraid to hand a child an
> internet-connected laptop. The child can open other sites while « studying »,
> and nobody can tell real work from an open tab.
>
> **Status (2026-11-22).** Imported from the Algerian platform (DZ dev 7f4cef1c) on 2026-11-22. True here: the parent
> link, its code and QR, study time, the week report, the device guide, the closed-garden test — all in the code. The
> interface is French and left to right since 2026-11-22, and the e-mails are French. The day and the week of the report
> (Monday → Sunday, `FamilyClock`) are counted in the school time zone `config('app.school_timezone')`, `Europe/Paris` by
> default (`SCHOOL_TIMEZONE`); the weekly e-mail leaves on Sundays at 18:00 in that zone (`routes/console.php`; Mondays at 08:00 until 2026-12-13); the
> domain written in the code is `smarter-academy.fr` (`DeviceGuide.jsx`). Routes are French (`/p/:token`, `/parent`,
> `/protection`). **Old addresses**: the API mails checked on 2026-11-22 (`ParentLinkRevokedNotification`,
> `ParentWeeklyReportNotification`, `ParentAccessLinkService::url`) write the French paths (`/parent`,
> `/parent/enfants/{id}`, `/p/{token}`, API commit `a72f5528`); the old transliterated paths (`/wali…`, `/w/…`) are not routed
> any more (no real user ever received one). No walk has checked these pages in French. Whether minors' parent links
> go live in France waits for the owner and a lawyer (plan §7, 4).

A web page cannot lock a device: it cannot see or block another tab. The
platform therefore answers in three layers, and claims nothing more:

| Layer | What it does | Where |
|---|---|---|
| **Prove the work** | measures REAL study time on the platform's own pages and shows a parent what was done, through a private link with no account | §2 link, §3 time, §4 report |
| **Lock the device** | explains how to restrict the device itself with the OS's own free tools | §6 guide `/protection` |
| **Closed garden** | nothing inside the student space leads off the platform | §7 |

Phase 2 (study sessions with a goal, a teacher's live « on task » view, a
kiosk shortcut) and phase 3 (Android lock-task app, offline mode) are
**Planned**, not built.

## 1. How a parent sees the work — no account (owner, 2026-10-23)

Many parents are not at ease with accounts. Two accounts (the child's
and the parent's) plus a code to type was too much at the start. So **the
parent has no account**. They read through the « lien parent », a private link,
which reaches them in one of two ways:

| Way | Who makes it | How the parent opens it |
|---|---|---|
| The child's link | the student, in « Profil » › « Parent » (§2) | the child sends it (system share sheet, copy), or the parent scans the QR on the child's screen |
| The « carte parent » | the teacher, « Élèves » › « Cartes pour les parents (QR) » (§2bis) | the parent scans the printed QR, for example at the parents' meeting |

Both lead to the same link of that child, and to the same page `/p/:token`.

Since 2026-12-13 the parent ALSO has an account again, entered by an emailed link with no password, because a child
under 15 needs her agreement (§2quater). The link below stays as a second reader.

## 2. The « lien parent » — the private link

```text
student  /espace/profil › « Parent »
         reads « Ce que ton parent verra » / « Ce qu’il ne verra jamais »
         taps « J’accepte et je crée mon lien parent »  → POST /student/parent-link {consent:true}
         gets <FRONTEND_URL>/p/<32 chars> + its QR (shown on screen)
parent   opens /p/<token> from a message or the camera → the report, no login
```

**Storage.** `parent_access_links`:

- The token is found by `token_hash` (sha256) and kept encrypted
  (`token_encrypted`, Laravel `encrypted` cast). The student and the teacher can
  show the SAME link or QR again without replacing it.
- One live link per student. `POST` again (« Nouveau lien ») revokes the previous
  one (`revoked_by = system`).
- `DELETE /student/parent-link` revokes it (`revoked_by = student`).
- Nothing is deleted.
- `consent_version` / `consented_at` record the student's gesture.
  `created_by` is `student` or `teacher`.

**The parent's page** — `pages/parent/ParentLinkPage.jsx`, public, outside
every shell, phone-first. The API is public and rate-limited by named limiters:
`parent-link` (60/min/IP) and `parent-link-pin` (10/min/IP/token). Two
anonymous `throttle:n,1` would share one key.

| Endpoint | Gives |
|---|---|
| `GET /parent-link/{token}` | `{child: {firstName, lastName, grade}, pinSet, unlocked}`, and counts an opening (at most once per 10 min) |
| `GET /parent-link/{token}/report?week=n` | the week report (§4) |
| `GET /parent-link/{token}/progress` | « La progression en détail » (§4bis) |
| `POST /parent-link/{token}/pin {pin}` | sets the parent's 4-digit code, once (409 `pin_already_set`), and returns a pass |
| `POST /parent-link/{token}/unlock {pin}` | returns a pass. A wrong code gives 422 `pin_wrong`; 5 wrong codes lock it for 15 min (429 `pin_locked`) |

How each response behaves:

- An unknown token gives **404 `link_invalid`**. A revoked one gives
  **410 `link_revoked`**. The page turns each into a sentence that says what
  to do: ask the child for a new link, or the teacher for the card.
- Every response is `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow`.
- No response carries an email.

**The optional code.** On the first opening, the parent can « Protégez ce lien par un code »:

- From then on, a browser without a valid pass sees « Saisissez votre code ». A request
  without the pass gets **401 `pin_required`**.
- The pass is an encrypted `{link, pin fingerprint, expiry 30 days}`. The browser
  keeps it in `localStorage` (`sa.parent-pass.<token prefix>`), wrapped in
  try/catch.
- A forgotten code is fixed by a **new link**, which drops the code and every
  pass.

**What the student sees.** `features/family/ParentLinkCard.jsx`, lazy in the
profile (its state and its four gestures are the hook `features/family/useParentLink.js`, which the game screen
« Mon compte » draws too — `features/hub/HubAccount`, STUDENT_HUB.md §1bis; the same sentences, the same handles):

- before the link: the disclosure, then the consent button;
- after:
  - the QR (to scan from the laptop screen with the parent's phone);
  - the URL;
  - « Partager le lien » (`navigator.share`, falling back to copy);
  - « Copier le lien »;
  - « Ouvert N fois » — « Dernière fois : … »;
  - whether a code is set;
  - « Créé par ton professeur pour la carte parent. » when the link came from the teacher;
  - « Nouveau lien » and « Supprimer le lien ».

There is **no WhatsApp link in the student space** (closed garden, §7). Sharing
goes through the phone's own share sheet.

`ParentAccessLinkTest` locks all of this: consent, an identical report and
progress for parent and student, replacement and revocation (410), unknown
token (404), PIN set / unlock / pass / lock / unlock after 15 min, no email,
and the headers.

## 2bis. « Cartes parent » — the teacher's QR cards

In a class's « Élèves » tab (button « Cartes pour les parents (QR) »), the teacher selects students and calls
`POST /teacher/classrooms/{id}/students/parent-cards {studentIds}` (`manage`,
throttle 10/min, `no-store`). The dialog is
`features/teacher/members/ParentCardsDialog.jsx`, lazy.

The server (`Domain/Classroom/ParentCards`):

- accepts only active members (`ClassroomAccess::activeStudentIds`, otherwise
  422 `not_member`);
- **reuses each student's existing link** (`ensure`): printing never breaks a
  link the child already sent;
- creates one (`created_by = teacher`) for a student who has none;
- answers `{id, firstName, lastName, url}` and never an email;
- logs `teacher.parent_cards_issued`.

Each card shows the class, the child's name, « Suivez le travail de votre enfant », three steps
(open the camera, tap the link, keep it, optionally protect it) and the QR,
printed from a `[data-parent-cards-print]` portal (`parentCards.css`).

**The QR.** `features/family/QrCode.jsx` draws the
[`qrcode-generator`](https://www.npmjs.com/package/qrcode-generator) 1.4.4
matrix as a React SVG: error correction M, Byte mode, a 4-module quiet zone.
It is a lazy chunk, never in the entry. `QrCode.test.js` checks the finder
patterns and determinism. A generated link was also decoded back with OpenCV
during development.

**Consent.** A student who joined the class already accepted that their
teacher reads their work; the card passes that reading on to the child's
guardian. The student sees the link in their profile (« Créé par ton professeur pour la carte parent. ») and
can renew or revoke it, as with their own.

## 2ter. The parent account (kept, not offered)

`users.role = 'parent'`, the `/api/v1/parent/*` routes (`can:parent`), the
`/parent` space and the code link (`parent_links`, `parent_link_codes`) remain
for later and for accounts that already exist. From 2026-10-23 to 2026-12-13 `parent`
was not in `User::SELF_REGISTERABLE_ROLES`; **since 2026-12-13 it is again** (§2quater, « The register form »).
The student profile no longer issues codes (`ParentsCard.jsx` was removed).

What still works for an existing parent account:

- `/parent` lists the linked children (« Mes enfants »); `/parent/enfants/:studentId` opens the same report and progress
  (`/parent/children/{id}/report|progress`, through
  `ParentLinkService::activeLink`, 404 otherwise);
- the Sunday report by e-mail (§5);
- the code-linking API (6 children / 4 parents; reasons `invalid_code`,
  `expired_code`, `already_linked`…; a student unlinking emails the parent).

`ParentSpaceTest` keeps it tested.

## 2quater. The parent's agreement, her account, the child's code (owner, 2026-12-13)

> **Status.** The API below is built and tested (`ParentalConsentTest`, 25 tests). The web pages are built
> (2026-12-13) and walked once on a real local API at 390×844 and 1366×768 (`apps/web/e2e/parent-consent.mjs`; not
> seen by the owner): `/parent/entrer` (the e-mail, no password), `/entrer/:token` (the link), `/accord/:token` (the
> consent page: one « J’autorise », one « Je refuse »; a closed link offers the way into the parent's space),
> `/parent/enfant` (first name, class, birth date, then the access code shown once), `/parent/enfants/:id/compte` (new
> code, data, withdraw, delete — one line each), `/code` (the child's door); since 2026-12-14 the sign-up forms
> (`Register.jsx`, `AuthGoogle.jsx`) no longer ask a birth date or a parent's address — a box replaces them (« The age »
> below); a waiting child sees `features/family/GuardianWaiting.jsx` on his profile and a note on `/verification-email`. The
> parent's home (`ParentHome.jsx`) is still the old page with one more button: « Aujourd'hui / Chapitres / Compte » of
> the mockup is phase 5, `Planned`. A child created by a parent has no last name: the existing name step asks it at
> his first entry. Registration is still closed by the admin switch, and **the privacy page still says
> that no parental consent is collected** (`pages/legal/Confidentialite.jsx` §6 bis): it must be rewritten and read by a
> lawyer before registration opens (FRANCE_REBUILD_PLAN §7, point 4). Plan:
> `docs/reports/PARENT_ACCOUNT_AND_REPORT_PLAN.md`; screens: `docs/reports/mockups/espace-parent.html`.

In France a child under 15 does not consent alone (`family.consent_age`). Until 2026-12-13 the child authorised the
parent (§2); now the parent authorises the child. §1 and §2ter are superseded where they say the parent has no account.

**The age (owner, 2026-12-14, replacing the birth date of 2026-12-13).** A student's sign-up asks NO birth date and NO
parent's address: one box, « J’ai 15 ans ou plus, ou un parent est d’accord pour que je crée ce compte »
(`components/auth/AgeConfirmCheckbox.jsx`), required for the student role at both doors (`ageConfirmed` on
`POST /auth/register` and `POST /auth/google/complete`); the server keeps the moment it was ticked
(`users.age_declared_at`). `StudentSignupConsent` and `BirthGuardianFields.jsx` are deleted.
`Domain/Family/Minority::needsGuardian` still counts the age of a child a parent creates (entrance A).

**Two entrances.**

| | Who starts | What happens |
|---|---|---|
| A | the parent | She enters by an emailed link (below), then `POST /parent/children {firstName, grade, birthDate, consent}` creates the child's account. That gesture is her agreement. The answer carries the child's **access code**, the only place it exists in clear |
| B | the child | **No longer started by the sign-up since 2026-12-14** (the box above replaced it); the machinery stays for an account already waiting, and its tests build that account directly. Before: under 15 his sign-up had to carry `guardianEmail` (never his own), else 422 and no account. The account is born with `users.consent_status = pending`; `ParentalConsentService::request` writes a `parental_consents` row and emails the parent. At 15 or over the account is free; a `guardianEmail` is then only an **invitation** (`kind = invitation`) |

**The parent's answer** — public routes carried by the email's 40-character token (kept as a sha256 only), limiter
`parent-link`, `no-store`, `noindex`, never an address in a response:

| Endpoint | Gives |
|---|---|
| `GET /parental-consent/{token}` | `{request: {kind, child: {firstName, grade}, expiresAt}}`; 404 `request_invalid`, 410 `request_closed` |
| `POST /parental-consent/{token}/grant` | creates her account if she has none (role `parent`, address proved by the email, no password, legal consent recorded), the `parent_links` row, sets the child to `granted`, and returns her session token. 409 `guardian_email_in_use` when the address belongs to a student or a teacher |
| `POST /parental-consent/{token}/refuse` | closes the request; **deletes the account of a child under 15** (`UserDeletionService::erase`). Refusing an invitation deletes nothing |

**Her silence.** `smarter:family:consent-sweep` (daily 04:40): a reminder on day 3 (`family.consent_reminder_days`) that
carries a NEW token, and on day 7 (`family.consent_wait_days`) the request expires and the waiting child's account is
deleted. A waiting account is an ordinary free account until then; nothing else is restricted yet (`Planned`: no paid
access before the agreement, when the Pass exists).

The waiting child reads where things stand at `GET /student/guardian` (the address only as `c•••@domain`) and asks
again or corrects the address with `POST /student/guardian {guardianEmail}`.

**The parent's sign-in link — no password.** `POST /auth/sign-in-link {email, accept_legal}` then
`POST /auth/sign-in-link/consume {token}` (`SignInLinkService`, table `sign_in_links`). The account is born when the
link is OPENED, never when it is asked for. Single use, `family.sign_in_link_minutes` (30). For parents only: an
address that belongs to a student or a teacher gets the same answer and no email. With registrations closed, an unknown
address gets 403 `registration_closed`; a known parent still enters. This link is now the SECOND door of a parent.

**The register form — the first door (owner, 2026-12-13: « add the parent in the form like others, then inside the
account they could create their childs »).** `parent` is in `User::SELF_REGISTERABLE_ROLES`. `/register?type=parent`
is the tab « Parent » of the one form (`pages/Register.jsx`). Since 2026-12-14 (« The register form of 2026-12-14 »
below): first name (optional), identifiant, address (required), password and its confirmation. `POST /auth/register
{accountType: 'parent'}` creates her account with its address NOT proved, like a teacher's; `/verification-email`
sends her, once proved, to `/parent`, whose « Aujourd'hui » offers « Créer l'accès de mon enfant » (`/parent/enfant`,
entrance A above). The Google door offers the same third choice (`pages/AuthGoogle.jsx`, `?accountType=parent`). The
brand panel and the tone of the form are the parent's (`AuthShell` tone and copy `parent`). Test:
`ParentSpaceTest::test_a_parent_signs_up_with_the_form_then_creates_the_childs_account`.

**The child's access code.** A child created by a parent has no address and no password: an identifier shaped like an
address with no mailbox (`StudentCredentials::uniqueLogin("p<parentId>")`, so no email ever leaves for him) and a code
of eight characters written `K7M2-P9QX` (`Domain/Family/AccessCode`; sha256 in `users.access_code_hash`). He enters with
`POST /auth/access-code {code}` (limiter `access-code`, 10 per minute per IP; an unknown code and a closed account
answer the same 401). `POST /parent/children/{id}/access-code` issues a new one, which replaces the old.

**The parent's rights** (the parent whose `consent` row is `granted` — `ParentalConsentService::guardianConsent`; a
parent who was only invited gets 403 `not_guardian`):

| Endpoint | Does |
|---|---|
| `GET /parent/children/{id}/data` | the child's data to download: account, progress (§4bis), study time, her agreements. Never his private answers, notes or answer photos |
| `POST /parent/children/{id}/withdraw-consent` | the account closes (`disabled`, tokens revoked), the link is revoked, the data stays |
| `DELETE /parent/children/{id}/account {confirmFirstName}` | the complete deletion; the first name is retyped |
| `DELETE /parent/children/{id}` (unlink) | refused for the consenting parent (409 `guardian_must_withdraw`): it would leave a child under 15 with nobody |

`UserPresenter` now carries `consentStatus` and `entersByCode`; a child of `GET /parent/children` carries
`entersByCode` and `guardian`.

Files: migration `2026_12_13_000001_create_parental_consent`, models `ParentalConsent`, `SignInLink`,
`Domain/Family/{Minority,AccessCode,StudentSignupConsent,ParentalConsentService,ChildAccountService,SignInLinkService}`,
controllers `Family/{ParentalConsentController,SignInLinkController}` and the new methods of `Family/ParentController`
and `AuthController::accessCode`, notifications `ParentalConsentRequestNotification`, `SignInLinkNotification`, command
`SweepParentalConsents`.

## 3. Real study time

**Client** (`features/studyTime/`):

- `studyClock.js` is pure and tested.
- `StudyTimeTracker.jsx` is a null component mounted ONCE under the router in
  `App.jsx`, for verified student accounts only.

Each elapsed slice goes to exactly one state:

| state | condition | bound |
|---|---|---|
| `active` | page visible, window focused, an input (pointer, key, wheel, scroll, touch) in the last 90 s | — |
| `idle` | page visible, no input | counted up to 10 min in a row, then nothing |
| `away` | page hidden or window blurred | counted up to 30 min in a row; each switch into `away` is one **leave** |

One step never covers more than 90 s, so a sleeping laptop or a frozen tab
cannot inflate the counts.

The **surface** comes from the URL (`surfaceFor`):

| surface | URLs |
|---|---|
| `lesson` | `/courses/<level>/<grade>/<chapter>/<lesson>…` |
| `practice` | `/espace/pratique`, `/espace/corrections` |
| `challenge` | `/espace/defi`, `/espace/diagnostic` (both closed while the daily challenge and the diagnostic are off) |
| `lab` | `/espace/atelier`, `/espace/cahier` |
| `game` | `/espace/jeux` |
| `other` | the rest of `/espace` and `/courses` |
| `null` (not counted) | public pages, books |

« Study » = `lesson + practice + challenge + lab`. Games are shown apart.

**Transport.** Every 60 s, and when the page hides or closes, the tracker sends
`POST /student/study-time {segments:[{surface, active, idle, away, leaves}], places, device}`
(seconds) with `fetch keepalive` (it survives tab close). A failed send is put
back into the clock — except a 401/403 (revoked or expired token): those seconds
are dropped and the tracker stops sending. On logout, `AuthContext` first awaits
`flushStudyTimeNow()` (the mounted tracker registers its flush in
`studyTimeService`; bounded to 2 s), THEN clears the session and revokes the
token, so the last beat never leaves with a dead token. Throttle 30/min,
`learner` only.

**Server** (`Domain/Family/StudyTimeService`):

- It does not trust a beat. A beat covers at most the time elapsed since the
  previous one, plus 15 s (cache key `study-time:last:{id}`), and never more
  than 180 s. An over-claim is scaled down.
- Rows go into `study_time_days (user_id, day, surface)`: local day (`FamilyClock`, the school time zone, `Europe/Paris` by default),
  counters capped at 16 h. `day` is a plain `Y-m-d` string (no date cast).

- The same beat carries `places` (which lesson, which stage, which game) and the kind of screen, for the admin's space
  « Usage »: `USAGE_TRACKING.md`. A parent's report does not use them; her data download holds them.

**What it never is.** The platform does not see, log or infer other sites.
`away` means only « not on this page ». That sentence is shown to the parent
(`report.howAway`) and to the student (`student.never2`).

## 4. The week report — one shape, two readers

`ParentReportService::week($student, $weeksBack)`:

- The week runs Monday → Sunday in the school time zone (`FamilyClock`, `config('app.school_timezone')`, `Europe/Paris` by default), up to 8 weeks back (`family.report_weeks_back`).
- It returns:
  - `time`: 7 `days` with study / game / other / idle / away / leaves, plus
    `bySurface`, the totals and `activeDays` (≥ 1 study minute);
  - `practice`: `question_attempts` submitted in the week, abandoned ones
    excluded — answered, correct (+ equivalent), partial;
  - `lessons`: `student_lesson_progress` touched in the week — worked, completed
    this week, 12 titles;
  - `mastered`: Mastery V2 transitions into `mastered` in the week, distinct
    savoir-faire, 20 titles;
  - `lastSeenAt`.
- It never includes an email, a notebook note or an answer photo.

Who reads it:

- the parent through the « lien parent »: `GET /parent-link/{token}/report?week=n`,
  page `/p/:token`;
- an existing parent account: `GET /parent/children/{id}/report?week=n`;
- **the student: `GET /student/parents/report?week=n`, page
  `/espace/profil/parent` « Ce que voit ton parent »**.

All of them use the same service and the same component
(`features/family/WeekReport.jsx`). `ParentAccessLinkTest` and `ParentSpaceTest`
assert that the responses are identical. Transparency is that page, not a
promise.

`/parent` lists the children with `glance()`: today's and this week's study
time, and the last time seen.

The week report names a learning-point state with the platform's single label
set (`FRENCH_LANGUAGE_CONTRACT.md`): « Savoir-faire devenus « maîtrisés » cette
semaine » (`family.report.masteredTitle`).

## 4bis. Detailed progress « La progression en détail » (2026-10-23)

The link page `/p/:token`, the parent account's child page and « Ce que voit ton parent »
have two tabs (`features/family/ReportTabs.jsx`):

- « La semaine »: the week report (§4);
- « La progression en détail »: the whole year (`?tab=progress`, so a link can open it).

**Server.** `ParentProgressService::forStudent($student)` serves both readers:
`GET /parent-link/{token}/progress` (the link), `GET /parent/children/{id}/progress`
(an existing parent account, through `activeLink`, 404 otherwise) and
`GET /student/parents/progress`. Since 2026-10-26 it has a fourth reader, the
school director of a student who consented to the school
(`GET /school/students/{id}/progress`, `ProgressDetail audience="school"` —
`SCHOOL_ADMIN_SPACE.md` §6); the WEEK report (study time) is NOT shown to the
school. It recomputes nothing:

- totals and the timeline come from `StudentDossier` (the dossier the teacher
  reads, without a class scope);
- savoir-faire states come from Mastery V2 (`student_learning_point_progress`).

It returns:

- `summary`:
  - lessons of the child's grade completed out of the published ones, as a
    percentage;
  - lessons started;
  - answers and success rate (`OutcomeStats`, already 0–100);
  - `masteryCounts`.
- `needsSupport`: up to 12 savoir-faire in `gap` (« En difficulté »), then `reinforce` (« À consolider »), lowest
  confidence first. This is the parent's first question: « where does my child
  need help? ».
- `lessons`: every lesson the child touched (progress, practice or mastery),
  in unit order. Each one carries:
  - status (`completed` / `in_progress` / `not_started`);
  - modules done out of the active published ones;
  - practice: sessions, correct out of answered, best completed level;
  - the best final test;
  - every non-retired savoir-faire of the lesson with its state (`unassessed` when
    no row).
- `timeline`: the 20 latest events of `StudentDossier::timeline`, with
  timestamps in ISO and **without** the server's `detail` field. The client
  composes the sentence from `family.progress.event.*`.

**Client.** `features/family/ProgressDetail.jsx`, one column first: the year
bar, three figures, the state distribution, « Ce qui demande de l’aide », one
collapsible card per lesson, and the timeline.

- State labels come from `stateLabel()` (`student:mastery.*`, the single set).
- Titles go through `MathLabel`: a title such as `a = b × q` is isolated.

`ParentSpaceTest` asserts that the parent and the student get identical
payloads, the lesson's savoir-faire in order, and no `detail` and no email in the
timeline.

## 4ter. Brevet readiness « La préparation au brevet » — one state per chapter (2026-12-13)

> **Status.** The API is built and tested (`BrevetReadinessTest`, 6 tests). The parent's three places read it since
> 2026-12-13 (below), walked once on a real local API with seeded look data (`apps/web/e2e/parent-consent.mjs`); not
> seen by the owner. The Sunday email is built (§5). The
> week's plan of three sessions is served by the API since 2026-12-13 (§4quater) and « Aujourd'hui » shows its line. Not
> validated by the owner: the thresholds and the exam date.

**The parent's space is THREE places** (`components/layout/ParentLayout.jsx`: one reading column, three tabs at the
bottom, phone first — on a laptop, from `lg`, a top bar across the screen holds the three tabs on its right, the bottom
bar is gone and each page lays its cards out on the width (owner, 2026-12-13: « some parent could use their laptop »;
« Aujourd'hui » in two columns, the chapter lists in two columns, the short pages a centred column); the linked children are read once and given to the pages by the `<Outlet>` context; with several
children a select at the top chooses the one followed, kept on the device):

| Place | Route | File | What it shows |
|---|---|---|---|
| « Aujourd'hui » | `/parent` | `pages/parent/ParentToday.jsx` | ONE sentence (no work / n days / « avance bien » from 3 days), the week, the road (one stone per chapter), the ONE next point. **No button.** Without a child: one button « Créer l'accès de mon enfant » |
| « Chapitres » | `/parent/chapitres`, `/parent/chapitres/:unitCode` | `ParentChapters.jsx`, `ParentChapter.jsx` | grouped by what needs attention (à travailler, presque, prêts, pas assez de travail); « pas encore vus en classe » and « bientôt » are folded; a chapter says what the child can do and what is left, three lines each then « et n autres points » |
| « Compte » | `/parent/compte` | `ParentAccount.jsx` | one line per thing: the child (code, data, withdraw, delete), the weekly email switch, add a child, the subscription (`/parent/abonnement`, `features/billing/ParentSubscription.jsx`: pay online for a child, manage the card and the renewal — ACCESS_AND_LIMITS.md « Paying online »), « Payer à plusieurs » while payments are open (`/parent/groupe`, `ParentGroup.jsx`), link by code (`/parent/lier`, `ParentLinkChild.jsx`), the device guide, sign out |

The week tables (`/parent/enfants/:id`) stay behind a quiet link. No red and no « faible » anywhere
(`features/family/readiness.js`, held by its test). `GET …/readiness/{unitCode}` (parent and child) gives one chapter:
`known`, `missing` (gaps first), `notMeasured`.

`Domain/Family/BrevetReadinessService::forStudent(User)` reads the mastery the server has ALREADY computed
(`student_learning_point_progress`) and rolls it up per unit of the student's grade, in class order. It judges no answer
and writes nothing. Three doors return the same object, so the child reads what the parent reads:
`GET /parent/children/{id}/readiness`, `GET /student/parents/readiness`, `GET /parent-link/{token}/readiness`.

| State | Shown as | Rule (`config/family.php › readiness`) |
|---|---|---|
| `ready` | « prêt » | no gap, and at least 80 % of the chapter's learning points `mastered` |
| `almost` | « presque » | score ≥ 0.5 (mastered = 1, reinforce = 0.5, over ALL points) and at most 25 % of gaps |
| `to_work` | « à travailler » | measured enough, and neither of the two above |
| `not_measured` | « pas assez de travail pour mesurer » | fewer than half of the points measured — never guessed, never « faible », even on a gap |
| `not_seen` | « pas encore vu » | nothing measured AND the chapter comes after the class's position |
| `coming` | « bientôt » | no lesson of the chapter is on the platform yet |

- Only lessons `available` and visible to students count; retired learning points are left out.
- **The class's position** is, since 2026-12-13, the SET of chapters his class has seen (« Ta classe »,
  `compass_profiles.seen_units`, YEAR_COMPASS.md §5): a chapter outside the set is « after the class ». When the set is
  `null` (« Je ne sais plus ») or was never given, the older tap « Où en est ta classe ? » (a lesson) counts: the chapters
  after that lesson's. Without either nothing is « pas encore vu ». `classPosition.unitCode` is the last chapter of the
  set (or the pointer's). A chapter ahead of the class in which he DID work is judged, not hidden.
- `next` is ONE chapter: the lowest « à travailler », else the lowest « presque », with at most three weak points, gaps first.
- `exam` is the countdown to `config('family.brevet_date')` (`BREVET_DATE`), counted in days of the school timezone.
  **The default `2027-06-28` is provisional**: the 2027 session's date is not published; set it each year.
- Shape: `{ grade, exam{date,daysLeft}, classPosition{unitCode}|null, summary{ready,almost,to_work,not_seen,not_measured,coming,total}, units[{code,title,state,points{total,mastered,reinforce,gap,notMeasured},weakPoints[{code,title,status}],measuredAt}], next, measuredAt }`.

## 4quater. His plan and « Voir le détail » (API and screens 2026-12-13; the private link's screens since 2026-12-13 late)

Screens: `ParentToday.jsx` shows ONE line « Cette semaine : n séance(s) sur 3 » with three dots and the next day;
`ParentChapters.jsx` has one quiet link « Voir le détail » → `/parent/questions` (`ParentQuestions.jsx`): each question asked
and its result (réussi / à revoir / pas sûr), newest first, never what he wrote. Walk: `apps/web/e2e/study-plan.mjs` (doubled server).

The compass ends in a plan of three sessions a week (YEAR_COMPASS.md §10). The parent reads it, and the detail behind the
compass, through the same doors and the same authorisation as the readiness (an active link, 404 otherwise):

| Route | Returns |
|---|---|
| `GET /parent/children/{id}/plan`, `GET /parent-link/{token}/plan` | `plan: { minutes, weekdays, test, week{ from, to, done, total: 3, sessions[] }, now{ state, unit, nextOn } }` (`StudyPlanService::forParent`) |
| `GET /parent/children/{id}/compass`, `GET /parent-link/{token}/compass` | `checks: [{ uuid, kind: check\|point, finishedAt, answers: [{ unit, lesson, content, result: ok\|retry\|unsure }] }]` — the last 5 finished sessions (`CompassService::detail`) |

The child reads the same detail at `GET /compass/detail` (and his own plan at `GET /plan`). The detail holds the question as he
received it (the public reference, never the key) and its result; NEVER what he typed nor the right answer. Held by
`StudyPlanTest` and `CompassFlowTest`.

**One reader's view, three doors (2026-12-13).** `/p/<token>` and the student's « Ce que voit ton parent »
(`pages/student/ParentView.jsx`) mount `features/family/ParentReaderView.jsx`: the account's « Aujourd'hui »
(`TodayView`), the chapters by state (`ChapterGroups`), « Voir le détail » (`QuestionsList`, `?vue=detail`), the week's
figures and progress (`?vue=semaine`). No chapter page on the link (the API has no
`/parent-link/{token}/readiness/{unit}`). A parent page names a LESSON and a count; the net's statements stay behind
« Voir le détail ». Walk: `apps/web/e2e/parent-link-pages.mjs`.

**Since the starting point (2026-12-13).** At the top of « Chapitres », once the first full « Ma boussole » is done and a
chapter has moved: « Depuis le point de départ (date) : N prêt(s) → M prêt(s) », then the chapters that moved, one per
line (`features/compass/progress/ParentProgress.jsx`, readiness key `progress`, YEAR_COMPASS.md §2). A chapter that went
down is amber, always listed, and says it is part of his plan. No score, no ranking.

## 4quinquies. The first page, the invitation, the card, the association's code (2026-12-13; none validated by the owner)

- **`/parents`** (`pages/ParentsLanding.jsx`, public, lazy, namespace `parents`): the page written for a parent on her
  phone. The line « Chaque dimanche, vous savez où il en est. »; ONE button to `/register?type=parent` (the form is the
  first door since `5921ffd4`) or, while `GET /registration` says closed, an honest sentence and `/contact`; the Sunday
  e-mail drawn in the order of `ParentWeeklyReportNotification` / `WeekHeadline`, marked « Exemple » (a test compares it
  with the PHP). In the visitors' look since 2026-12-16 (VISITOR_SITE.md): she slides over the school year and the e-mail
  changes; four steps; the founder from `config/founder.js` (his name and photo, given by the owner); two promises; « Aujourd’hui,
  rien n’est payant. » and « 0 € », the only amount; four questions. `?parrain=<code>` is kept in
  `sessionStorage['sa:parrain']`. The home links to it. Walk: `apps/web/e2e/parents-landing.mjs`.
- **Inviting a family.** Each parent has ONE code (8 characters without 0/O/1/I, `ReferralService`); her link is
  `/parents?parrain=CODE`. The code travels with her sign-up — the form and Google (`AuthController::register`,
  `GoogleAuthController`, field `parrain`) or the e-mailed link (`sign_in_links.referral_code`) — and the arrival is
  recorded once (`family_referrals`) only when the account is BORN there; never herself, an unknown code is ignored and
  blocks nothing. `GET /parent/referral` → `{ code, url, count, reward }`: nothing about the families. The two
  reductions are the admin's (« Offres › Parrainage », ACCESS_AND_LIMITS.md « The four offers »); while it is closed no amount is shown. « Compte › Inviter une famille »: the
  link, a ready message, ONE button « Partager ».
- **The result card** (`/parent/carte`, opened by a quiet line at the bottom of « Chapitres », only when a chapter is
  ready or almost): an SVG 1080×1350 with the first name ALONE, « Avant → Aujourd'hui » when the count went up, else
  « n sur 13 », the line of chapters without amber, the date, her link. « Envoyer la carte » makes the PNG in the browser
  and shares or downloads it. The platform publishes nothing; the card has no public address. Walk:
  `apps/web/e2e/parent-share.mjs`.
- **An association's code**: « Compte › J'ai un code » (`/parent/code-association`), ACCESS_AND_LIMITS.md « Codes
  d'association ».
- **The legal pages** (`/confidentialite`, `/cgu`, versions 2026-12-16 and 2026-12-13 in `config/legal.php`) describe what the code
  does: the agreement before 15, the 7 days then the deletion, what a parent sees (never the typed answer), the link,
  the e-mails and how to stop them, study time. What the code does not say is a visible mark « À COMPLÉTER »
  (`LegalTodo`); NO lawyer has read them. A change of substance changes the date in `config/legal.php` AND in the page
  (`legalConsentContract.test.js`); nothing asks existing accounts again. Walk: `apps/web/e2e/legal-pages.mjs`.
- **Not verified in production**: that the scheduler runs (`php artisan schedule:run` — without it no Sunday e-mail, no
  day-3 reminder, no 7-day deletion), and that `.env` does not pin an older `LEGAL_*_VERSION`.

## 5. The Sunday report « Le rapport du dimanche » (parent accounts only; owner, 2026-12-13)

A link has no email address, so a parent who reads through the « lien parent » gets
no email: the link always shows the current week. A weekly WhatsApp message to
a phone number the parent gives is **Planned**; it needs a WhatsApp Business
provider.

`smarter:family:weekly-reports` (`routes/console.php`) runs **Sundays at 18:00** in the school time zone
(`config('app.school_timezone')`, `Europe/Paris` by default; it ran Mondays at 08:00 until 2026-12-13). It sends one
`ParentWeeklyReportNotification` (mail) per active link whose `weekly_email` is on (the switch of « Compte ») and whose
parent is active and verified.

- **Which week.** Run on a Sunday it reports the week that ENDS (Monday → that Sunday); run on another day (a missed
  send caught up on Monday) the week before. Idempotent through `parent_links.last_weekly_report_week`.
- **The first sentence is ONE calculation** (2026-12-13, after a real week read « 0 séance sur 3 » then « 6 jours, 2 h 34 »):
  `WeekHeadline::forReport` gives the subject, the first line and « Une chose à lui dire »; `week()` serves it as
  `headline`, the title of « Aujourd'hui » too. Cases: no plan, or no session planned yet this week (« Lina : 3 jours de
  travail cette semaine », plus a line when the plan has just started); all sessions done; some done (plus « et a
  travaillé n jours en tout »); none done but work (« n jours de travail cette semaine, hors de ses séances »); nothing.
  Sessions count only from the plan's start, the first finished check (`ParentReportService::planWeek`;
  `sessions: { done, total }`, the detail in `planWeek: { startedOn, items }`). A done session with `reason === 'test'`
  (« Contrôle demain », YEAR_COMPASS.md §10) adds « <prénom> a révisé son contrôle de <chapitre>. »
  (`ParentReportService::testRevision`, its only reader). « Ce qui est acquis » names lessons with a count
  (`mastered.lessons`, « Trouver le PGCD — 2 points sur 4 »), never a point's statement. Held by
  `ParentWeeklyEmailCasesTest`, which also locks Sunday 18:00 Europe/Paris and the signature.
- **Seven things, in this order**, written for a parent who has no time:
  1. ONE sentence (no work / « a travaillé n jours » / « avance bien » from 3 days);
  2. the work: days out of 7 and real study time;
  3. what was mastered this week, three lines at most;
  4. the brevet: « n chapitres prêts sur 13 », or « pas encore assez de travail pour mesurer » (§4ter);
  5. the ONE next point (`readiness.next`);
  6. « Une chose à lui dire » — one kind sentence to say to the child, never a reproach;
  7. the signature: `config('family.report_signature')` (`FAMILY_REPORT_SIGNATURE`), else « L’équipe {brand} ».
- **Left out on purpose**: the time spent away from the page (it starts the fight at home; it stays on the detail
  page), game time, the count of answers.
- Its button opens `/parent` (« Aujourd'hui »). A parent whose session is over lands on `/parent/entrer`
  (`ProtectedRoute`): she has no password.
- Held by `FrenchMailTest::test_le_resume_de_la_semaine` (subject, order of the seven things, nothing guessed) and
  `ParentSpaceTest` (Sunday's week, no second send on Monday). Not received in a real mailbox; not read by the owner.

WhatsApp delivery is **Not yet implemented**: it needs a WhatsApp Business API
provider, which is an owner decision.

## 6. The device guide « Réserver l’appareil aux devoirs »

- Public at `/protection` (`pages/Protection.jsx`, in the list of VISITOR_SITE.md §2; footer link). It ends on
  how to get the « lien parent » (from the child's profile or the teacher's card);
  there is no account to create.
- Linked from the bottom of `/p/:token`.
- Inside the parent space at `/parent/protection`.
- Component: `features/family/DeviceGuide.jsx`. Text: `family.json › guide.*`.

It covers:

- Windows: Microsoft Family Safety, « allowed websites only ».
- Android: Family Link « approved sites only », or app pinning.
- iPad / iPhone: Screen Time « Allowed Websites Only », or Guided Access.
- The home router: Cloudflare for Families DNS `1.1.1.3` / `1.0.0.3`.
- Habits.

`ALLOWED_HOSTS` lists what a restricted browser must allow:

- `smarter-academy.fr` (site + API);
- `fonts.googleapis.com` and `fonts.gstatic.com` (fonts);
- `accounts.google.com` (Google sign-in only).

**Adding a third-party domain to the student space means updating this list.**
The guide has no outgoing links: addresses are selectable text.

## 7. The closed garden

The student space contains no link off the platform: no embedded video, no
social network, no ad, no `window.open`.

- `pages/studentClosedGarden.test.js` scans:
  - `lessons/`, `pages/student`, `components/student`;
  - the student `features/*`;
  - `StudentLayout` and `CourseLayout`.
- It fails on any external URL or `window.open`. The allowed exceptions are
  resources, never links: SVG/XML namespaces and the `VITE_API_URL` fallback.
- The whiteboard (Excalidraw) was the one open door:
  - `validateEmbeddable={() => false}` (no YouTube / Vimeo / Figma embeds);
  - `onLinkOpen` cancels any link on a shape that leaves the platform;
  - the external « browse libraries » button was already hidden by CSS.

## 8. Files

| Side | Files |
|---|---|
| Link | migration `2026_10_23_000001_create_parent_access_links`, model `ParentAccessLink`, `Domain/Family/ParentAccessLinkService`, `Domain/Classroom/ParentCards`, `Http/Controllers/Family/ParentLinkController`, rate limiters `parent-link` / `parent-link-pin`; web `pages/parent/ParentLinkPage.jsx` (route `/p/:token`; the old `/p/:token` redirects to it), `features/family/ParentLinkCard.jsx`, `features/family/QrCode.jsx`, `features/teacher/members/ParentCardsDialog.jsx` + `parentCards.css`; dependency `qrcode-generator@1.4.4` |
| API | `config/family.php`, migration `2026_10_22_000005_create_family_tables`, models `ParentLink`, `ParentLinkCode`, `StudyTimeDay`, `Domain/Family/*` (`FamilyClock`, `FamilyException`, `ParentLinkService`, `ParentReportService`, `StudyTimeService`), `Http/Controllers/Family/*`, notifications `ParentLinkRevokedNotification`, `ParentWeeklyReportNotification`, command `SendParentWeeklyReports` |
| Web | `features/studyTime/*`, `features/family/*` (`readiness.js`: states, colours, the day's sentence), `services/familyService.js`, `services/studyTimeService.js`, `components/layout/ParentLayout.jsx`, `pages/parent/*`, `pages/student/ParentView.jsx`, i18n namespace `family` (on demand) |
| Progress | `Domain/Family/ParentProgressService.php`, `features/family/ProgressDetail.jsx`, `features/family/ReportTabs.jsx` |
| Tests | `tests/Feature/ParentAccessLinkTest.php`, `tests/Feature/ParentSpaceTest.php`, `features/family/QrCode.test.js`, `features/studyTime/studyClock.test.js`, `features/family/format.test.js`, `pages/studentClosedGarden.test.js` |

Entry-bundle cost: +1.6 KB gzip (326.5 → 328.1 KB, budget 330). That is the
tracker, the lazy route stubs, the eager keys `common.apiErrors.family`,
`marketing.footer.deviceGuide` and `teacher.students.parentCards.open`.
Everything else is lazy, including the QR library (`BUNDLE_BOUNDARIES.md`).

**Screens — phone-first (owner, 2026-10-23).** Parents arrive from WhatsApp, a
QR or the Sunday report, on a phone. So these pages are designed for the phone
first and tested at 390×844 AND 1366×768, an exception to the tablet/laptop
rule like `/books` and the game space:

- the link page `/p/:token`;
- `/parent/*`;
- the public guide `/protection`.

On a laptop (`lg`, owner 2026-12-13) `/parent/*` is laid out for the screen, not a phone column in its middle (see the
three places above), and the parent's doors (`features/family/ParentDoor.jsx`: `/parent/entrer`, `/entrer/:token`,
`/accord/:token`, `/parent/enfant`, `/parent/enfants/:id/compte`) are a card centred on the sky, the button right under
the question.

Tip: a browser window rarely shrinks to 390 px, but a same-origin `<iframe>`
390 px wide gives the page a true phone viewport.

« Gardez ce lien » tells the parent to keep the WhatsApp message or **bookmark**
the page, never to add it to the home screen. The PWA manifest's
`start_url: "/"` would install the homepage and lose the token.

What that means in practice:

- the bar keeps the mark, the two links and a logout icon (the name and long
  labels appear from `sm` / `md`);
- touch targets are at least 44 px;
- the tabs show short labels (`tabs.*Short`) under `sm`;
- the day chart shows short day names (`daysShort`) and minutes under the
  columns, with the duration above the bars from `sm`;
- no horizontal scroll at 390 px (measured: `scrollWidth = clientWidth`).

**The register form of 2026-12-14 (owner: « update the register so it will be like this … facultatif, grade selection »).**
One form, « Je suis » Élève / Parent / Professeur (`pages/Register.jsx`):

| Field | Élève | Parent | Professeur |
|---|---|---|---|
| Ma classe (6e, 5e, 4e, 3e) | required | — | — |
| Prénom | optional | optional | required, with the Nom |
| Identifiant (3–50: letters, digits, `.` `-` `_`; stored lower-case, unique) | required | required | — |
| E-mail | « recommandé » (optional) | required | required |
| Mot de passe + confirmation | 8+, a letter and a digit | same | same |
| The age box | required | — | — |

The CGU are one line under the button (« En créant ton compte, tu acceptes… »); the client sends `accept_legal: true`
and the server still requires it. A student without an address gets an internal login with no mailbox
(`StudentCredentials::uniqueLogin('u')`, `User::hasSchoolLogin`); `UserPresenter` sends `email: null` for him. **A student
born with an identifiant does not wait for his address** (`User::emailGateOpen`, read by `email.verified` and by the
account's `emailVerified`); if he gave one, the confirmation link is still sent. A student coming from a class link joins
at once. Login takes the identifiant or the address in the same field (`POST /auth/login {email}` — no « @ » means an
identifiant). Tests: `AuthenticationFlowTest`, `EmailVerificationTest`, `ClassroomJoinLinkTest`, `ParentalConsentTest`.

