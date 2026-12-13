/**
 * Partager depuis le téléphone du parent : la feuille de partage du système quand elle existe (Web Share API), sinon
 * copier (le message) ou télécharger (la carte). Rien ne part sans son geste ; la plateforme ne publie rien.
 */

/** @returns {'shared'|'copied'|'cancelled'|'failed'} */
export async function shareText(text) {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ text });
      return 'shared';
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelled';
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'failed';
  }
}

/** @returns {'shared'|'downloaded'|'cancelled'} */
export async function shareImage(blob, fileName, text) {
  const file = typeof File === 'function' ? new File([blob], fileName, { type: 'image/png' }) : null;
  if (file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text });
      return 'shared';
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return 'downloaded';
}
