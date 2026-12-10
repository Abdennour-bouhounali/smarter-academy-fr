import { useCallback, useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { createParentLink, fetchMyParentLink, revokeParentLink } from '../../services/familyService';

/**
 * The student's « lien parent » (PARENT_SPACE.md §2), for whoever draws it — the plain card of the profile
 * (ParentLinkCard) and the game screen « Mon compte » (features/hub/HubAccount): ONE state, one set of gestures.
 *
 * `link` is `undefined` while the answer is on its way, `null` when he has none, else
 * `{ url, openCount, lastOpenedAt, pinSet, createdBy }`. `create` is also « Nouveau lien »: the server replaces the old one.
 * `share` opens the system's share sheet (no outgoing link in the student's space) and falls back on copying.
 */
export function useParentLink() {
  const { token } = useContext(AuthContext);
  const [link, setLink] = useState(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(() => {
    fetchMyParentLink(token)
      .then((d) => setLink(d.link))
      .catch((e) => setError(e.message));
  }, [token]);
  useEffect(load, [load]);

  const run = async (fn) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // no clipboard: the address itself is shown, to be copied by hand
      setError(link.url);
    }
  };

  const share = async ({ title, text }) => {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title, text, url: link.url });
    } catch {
      /* he closed the sheet */
    }
    return undefined;
  };

  return {
    link,
    busy,
    error,
    copied,
    create: () => run(() => createParentLink(token)),
    revoke: () => run(() => revokeParentLink(token)),
    copy,
    share,
  };
}
