/**
 * A lesson's revision deck for a component (deck.js): `undefined` while it loads, the deck ready to play
 * (`prepareDeck`), or `null` when the lesson has neither a deck of its own nor a revision page.
 */
import { useEffect, useMemo, useState } from 'react';
import { loadPackPart, usePackPart } from '../../lessons/lessonPack';
import { deckFromRevision, hasOwnDeck, loadOwnDeck, prepareDeck } from './deck';

export function useDeck(lessonId) {
  const revision = usePackPart(lessonId, 'revision');
  const owns = hasOwnDeck(lessonId);
  const [own, setOwn] = useState({ id: null, deck: null });
  useEffect(() => {
    if (!owns) return undefined;
    let alive = true;
    loadOwnDeck(lessonId).then(
      (deck) => alive && setOwn({ id: lessonId, deck }),
      () => alive && setOwn({ id: lessonId, deck: null }),
    );
    return () => {
      alive = false;
    };
  }, [lessonId, owns]);
  const ownDeck = owns ? (own.id === lessonId ? own.deck : undefined) : null;
  return useMemo(() => {
    if (ownDeck === undefined) return undefined;
    if (ownDeck) return prepareDeck(ownDeck);
    if (revision === undefined) return undefined;
    return revision ? prepareDeck(deckFromRevision(revision)) : null;
  }, [ownDeck, revision]);
}

/** The same deck outside a component (the chapter's street reads several): ready to play, or null. */
export async function loadDeck(lessonId) {
  const own = await loadOwnDeck(lessonId).catch(() => null);
  if (own) return prepareDeck(own);
  const revision = await loadPackPart(lessonId, 'revision').catch(() => null);
  return revision ? prepareDeck(deckFromRevision(revision)) : null;
}
