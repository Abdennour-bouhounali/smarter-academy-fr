// SEAM (legacy lessons — docs/architecture/LEGACY_LESSONS.md): the old `features/practice/practiceCapability` and
// `PracticeEntryCard`. This tree has neither (its practice engine is reached from its own pages, and
// content/practice is empty): no legacy lesson has a practice entry, so the legacy LessonIndex shows no practice card.
export const isPracticeActive = () => false;

export default function PracticeEntryCard() {
  return null;
}
