import { useState, useContext, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { storedParrain } from '../features/family/share/referralService';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../context/AuthContext';
import { register as registerRequest, registrationStatus } from '../services/authService';
import Waitlist from '../components/auth/Waitlist';
import { postAuthPath, readPendingClassJoin } from '../features/classJoin/pendingClassJoin';
import ClassJoinNotice from '../components/auth/ClassJoinNotice';
import AgeConfirmCheckbox from '../components/auth/AgeConfirmCheckbox';
import GoogleButton from '../components/auth/GoogleButton';
import PersonNameFields from '../components/auth/PersonNameFields';
import AuthShell, { AuthDivider, AuthSubmit } from '../components/auth/AuthShell';
import PasswordInput from '../components/auth/PasswordInput';
import { nameError, normalizeName, personNameErrors } from '../utils/personName';

// Le formulaire du 2026-12-14 (propriétaire) — miroirs des règles du serveur (AuthController::register).
const GRADES = ['6e', '5e', '4e', '3e'];
const USERNAME = /^[A-Za-z0-9._-]{3,50}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const { t } = useTranslation('auth');
  const [names, setNames] = useState({ firstName: '', lastName: '' });
  const [nameErrors, setNameErrors] = useState({});
  const [username, setUsername] = useState('');
  const [grade, setGrade] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  // « J'ai 15 ans ou plus, ou un parent est d'accord » : remplace la date de naissance et l'adresse du parent.
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();
  // Venu du LIEN d'une classe, après le bouton d'accord qui crée le compte : le compte
  // est un compte élève, et l'intention part avec l'inscription pour que le
  // serveur rejoigne à la vérification, même dans un autre navigateur.
  const [pendingJoin] = useState(() => readPendingClassJoin());
  // Le TYPE de compte se choisit ici : élève (défaut), enseignant (`?type=enseignant`) ou parent (`?type=parent`,
  // propriétaire 2026-12-13 : « add the parent in the form like others »). Un seul formulaire, une seule vérification
  // d'adresse ; le serveur tient la liste blanche. Le parent crée ensuite, dans son espace, le compte de ses enfants
  // (PARENT_SPACE.md §2quater) ; le lien envoyé par courriel (/parent/entrer) reste une seconde porte.
  const [registration, setRegistration] = useState(null);
  useEffect(() => {
    let alive = true;
    registrationStatus().then((s) => alive && setRegistration(s));
    return () => {
      alive = false;
    };
  }, []);
  const [searchParams, setSearchParams] = useSearchParams();
  const typeParam = searchParams.get('type');
  const accountType = typeParam === 'enseignant' ? 'teacher' : typeParam === 'parent' ? 'parent' : 'student';
  const isTeacher = accountType === 'teacher';
  const isStudent = accountType === 'student';
  const isParent = accountType === 'parent';
  const switchType = (next) => {
    const params = new URLSearchParams(searchParams);
    if (next === 'teacher') params.set('type', 'enseignant');
    else if (next === 'parent') params.set('type', 'parent');
    else params.delete('type');
    setSearchParams(params, { replace: true });
  };

  // Déjà connecté : on ne montre pas un formulaire d'inscription à quelqu'un
  // qui a un compte.
  //
  // L'élève dont l'adresse n'est pas encore prouvée est renvoyé vers l'écran
  // de vérification, et NON vers /espace : le serveur y refuserait tout, et
  // il verrait un espace vide sans comprendre pourquoi. Sans ce cas, cette
  // redirection entrerait aussi en conflit avec celle qui suit une
  // inscription réussie — l'une annulant l'autre.
  useEffect(() => {
    if (!user) return;

    if (user.role === 'admin') {
      navigate('/admin');
    } else if (user.role === 'book_manager') {
      navigate('/admin/livres/commandes');
    } else if (user.role === 'student') {
      navigate(postAuthPath(user, user.emailVerified === false ? '/verification-email' : '/espace'));
    } else if (user.role === 'teacher') {
      navigate(user.emailVerified === false ? '/verification-email' : '/enseignant');
    } else if (user.role === 'parent') {
      navigate(user.emailVerified === false ? '/verification-email' : '/parent');
    } else {
      navigate('/');
    }
  }, [user, navigate]);

  // A field's error leaves as soon as the field is changed.
  const edit = (setter, key) => (value) => {
    setter(value);
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const passwordLongEnough = password.length >= 8;
  const passwordMixed = /\p{L}/u.test(password) && /\d/.test(password);
  const passwordsMatch = confirmation.length > 0 && confirmation === password;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Contrôle côté navigateur : il dit QUEL champ corriger avant l'aller-retour, rien de plus. Le serveur applique
    // les mêmes règles et fait foi (AuthController::register).
    const errors = {};
    if (isTeacher) {
      const names_ = personNameErrors(names);
      setNameErrors(names_);
      if (Object.keys(names_).length > 0) return;
    } else {
      const first = normalizeName(names.firstName);
      if (first && nameError(first)) errors.firstName = t(`name.errors.${nameError(first)}`);
      if (!USERNAME.test(username.trim())) errors.username = t('register.usernameInvalid');
    }
    if (isStudent && !grade) errors.grade = t('register.gradeRequired');
    const mail = email.trim();
    if ((!isStudent || mail) && !EMAIL.test(mail)) errors.email = t('register.emailInvalid');
    if (!passwordLongEnough || !passwordMixed) errors.password = t('passwordHint');
    if (!passwordsMatch) errors.confirmation = t('register.confirmationMismatch');
    if (isStudent && !ageConfirmed) errors.ageConfirmed = t('register.ageRequired');
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      const data = await registerRequest({
        firstName: normalizeName(names.firstName),
        lastName: normalizeName(names.lastName),
        username: username.trim(),
        email: mail,
        password,
        // Les CGU : une ligne sous le bouton le dit, créer le compte vaut accord (propriétaire, 2026-12-14).
        acceptLegal: true,
        accountType,
        grade,
        ageConfirmed,
        ...(pendingJoin && isStudent ? { classJoinLink: pendingJoin.token, classJoinConsent: true } : {}),
        // a parent who came by another family's link (/parents?parrain=CODE): the code travels with her sign-up
        ...(isParent && storedParrain() ? { parrain: storedParrain() } : {}),
      });
      login(data.user, data.token);
      // Un élève inscrit avec un identifiant entre tout de suite (`emailVerified` vrai) : l'effet ci-dessus le mène
      // à son espace. L'enseignant et le parent prouvent d'abord leur adresse.
      //
      // `verificationEmailSent: false` : le compte est créé mais le serveur de courriel a refusé le premier envoi.
      if (data.user?.emailVerified !== false) return;
      navigate(
        data.verificationEmailSent === false ? '/verification-email?statut=envoi-echoue' : '/verification-email',
      );
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // REGISTRATIONS CLOSED (owner, 2026-11-20): the platform is under test — this page shows the waiting list instead of
  // the form. A student who comes from the link of his teacher's class still signs up (the server checks the link).
  if (registration && !registration.open && !(registration.classLinks && pendingJoin)) return <Waitlist />;

  const heading = {
    student: t('registerHeading'),
    teacher: t('registerTeacherHeading'),
    parent: t('registerParentHeading'),
  };
  const subtitle = {
    student: t('registerSubtitle'),
    teacher: t('registerTeacherSubtitle'),
    parent: t('registerParentSubtitle'),
  };

  // THE SQUARE: one piece per answer that is right. The parent has four of them, and one piece is in from the start.
  const named = USERNAME.test(username.trim());
  const mailed = EMAIL.test(email.trim());
  const strong = passwordLongEnough && passwordMixed;
  const answers = {
    student: [grade, named, strong, strong && passwordsMatch, ageConfirmed],
    parent: [true, named, mailed, strong, strong && passwordsMatch],
    teacher: [
      nameError(names.firstName) === null,
      nameError(names.lastName) === null,
      mailed,
      strong,
      strong && passwordsMatch,
    ],
  }[accountType];
  const filled = answers.filter(Boolean).length;
  const who = isStudent ? 'student' : 'other';
  const say = t(
    filled === 5 ? `shell.full.${who}` : filled > (isParent ? 1 : 0) ? 'shell.piece' : `shell.hello.${who}`,
  );

  const typeButton = (type, label) => (
    <button type="button" onClick={() => switchType(type)} aria-pressed={accountType === type}>
      {label}
    </button>
  );

  return (
    <AuthShell
      filled={registration ? filled : 0}
      say={registration ? say : ''}
      title={heading[accountType]}
      subtitle={subtitle[accountType]}
      footer={
        <>
          {t('alreadyHaveAccount')}{' '}
          <Link to="/login" className="lnk">
            {t('loginLink')}
          </Link>
        </>
      }
    >
      {registration === null ? (
        <p className="lead" aria-busy="true" />
      ) : (
        <>
          {/* Trois portes, un formulaire : la bascule dit QUI s'inscrit. */}
          {isStudent && <p className="phone-note">{t('register.phoneNote')}</p>}
          <p className="field" id="register-type">
            {t(isStudent ? 'register.iAm' : 'register.iAmFormal')}
          </p>
          <div className="seg" role="group" aria-labelledby="register-type">
            {typeButton('student', t('register.typeStudent'))}
            {typeButton('parent', t('register.typeParent'))}
            {typeButton('teacher', t('register.typeTeacher'))}
          </div>

          {/* Google, pour l'élève COMME pour l'enseignant : le type de compte
          choisi ici part avec la navigation et revient sur l'écran de
          consentement, où il peut encore être confirmé. */}
          {pendingJoin && accountType === 'student' && (
            <ClassJoinNotice text={t('classJoinPendingRegister', { name: pendingJoin.classroomName || '—' })} />
          )}
          <GoogleButton label={t('continueWithGoogleRegister')} accountType={accountType} />
          <AuthDivider />

          <form onSubmit={handleSubmit} noValidate>
            {errorMsg && (
              <div role="alert" className="fb">
                {errorMsg}
              </div>
            )}

            {isStudent && (
              <fieldset>
                <legend>{t('register.gradeLabel')}</legend>
                <div className="seg" role="radiogroup" aria-label={t('register.gradeLabel')}>
                  {GRADES.map((g) => (
                    <button
                      key={g}
                      type="button"
                      role="radio"
                      aria-checked={grade === g}
                      onClick={() => {
                        setGrade(g);
                        setFieldErrors((prev) => ({ ...prev, grade: undefined }));
                      }}
                    >
                      {g}
                    </button>
                  ))}
                </div>
                <FieldError text={fieldErrors.grade} />
              </fieldset>
            )}

            {isTeacher ? (
              <PersonNameFields
                idPrefix="register"
                value={names}
                onChange={(next) => {
                  setNames(next);
                  setNameErrors({});
                }}
                errors={nameErrors}
                disabled={loading}
                autoFocus
                hint={null}
              />
            ) : (
              <>
                <div>
                  <label htmlFor="register-first-name">
                    {t('name.firstLabel')} <span>{t('register.optional')}</span>
                  </label>
                  <input
                    id="register-first-name"
                    name="firstName"
                    type="text"
                    autoComplete="given-name"
                    maxLength={50}
                    value={names.firstName}
                    onChange={(e) => edit(setNames, 'firstName')({ ...names, firstName: e.target.value })}
                    className="inp"
                  />
                  <FieldError text={fieldErrors.firstName} />
                </div>

                <div>
                  <label htmlFor="register-username">{t('register.usernameLabel')}</label>
                  <input
                    id="register-username"
                    name="username"
                    type="text"
                    required
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    maxLength={50}
                    value={username}
                    onChange={(e) => edit(setUsername, 'username')(e.target.value)}
                    className="inp"
                  />
                  <p className="hint">{isStudent ? t('register.usernameHint') : t('register.usernameInvalid')}</p>
                  <FieldError text={fieldErrors.username} />
                </div>
              </>
            )}

            <div>
              <label htmlFor="email">
                {isTeacher ? t('emailLabel') : t('register.emailShort')}
                {isStudent && <span> {t('register.recommended')}</span>}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required={!isStudent}
                autoComplete="email"
                value={email}
                onChange={(e) => edit(setEmail, 'email')(e.target.value)}
                className="inp"
              />
              {!isTeacher && (
                <p className="hint">{t(isStudent ? 'register.emailHintStudent' : 'register.emailHintParent')}</p>
              )}
              <FieldError text={fieldErrors.email} />
            </div>

            <PasswordField
              id="password"
              label={t('passwordLabel')}
              value={password}
              onChange={edit(setPassword, 'password')}
            />
            <div>
              <Rule ok={passwordLongEnough} text={t('register.ruleLength')} />
              <Rule ok={passwordMixed} text={t('register.ruleMixed')} />
              <FieldError text={fieldErrors.password} />
            </div>

            <PasswordField
              id="password-confirmation"
              label={t('register.confirmationLabel')}
              value={confirmation}
              onChange={edit(setConfirmation, 'confirmation')}
            />
            <div>
              <Rule ok={passwordsMatch} text={t('register.ruleMatch')} />
              <FieldError text={fieldErrors.confirmation} />
            </div>

            {isStudent && (
              <AgeConfirmCheckbox
                checked={ageConfirmed}
                onChange={(next) => {
                  setAgeConfirmed(next);
                  if (next) setFieldErrors((prev) => ({ ...prev, ageConfirmed: undefined }));
                }}
                error={fieldErrors.ageConfirmed}
                disabled={loading}
              />
            )}

            <div>
              <AuthSubmit loading={loading}>{loading ? t('registerButtonLoading') : t('registerButton')}</AuthSubmit>
              {/* Les CGU : une ligne sous le bouton, plus de case (propriétaire, 2026-12-14). */}
              <p className="hint">
                En créant {isStudent ? 'ton' : 'votre'} compte, {isStudent ? 'tu acceptes' : 'vous acceptez'} les{' '}
                <Link to="/cgu" target="_blank" rel="noopener noreferrer">
                  Conditions générales d’utilisation
                </Link>{' '}
                et la{' '}
                <Link to="/confidentialite" target="_blank" rel="noopener noreferrer">
                  Politique de confidentialité
                </Link>
                .
              </p>
            </div>
          </form>
        </>
      )}
    </AuthShell>
  );
}

function FieldError({ text }) {
  if (!text) return null;
  return (
    <p role="alert" className="hint err">
      {text}
    </p>
  );
}

/** A rule of the password, ticked while the person types. */
function Rule({ ok, text }) {
  return <p className={ok ? 'rule-line ok' : 'rule-line'}>{text}</p>;
}

function PasswordField({ id, label, value, onChange }) {
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <PasswordInput id={id} name={id} minLength={8} autoComplete="new-password" value={value} onChange={onChange} />
    </div>
  );
}
