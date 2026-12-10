// Alone in its file: the lesson's loading screen (the ENTRY bundle) sizes its title by the same rule as the hub.
/**
 * The size (px) of a title that must hold in `width` px: on one line while it stays big enough, else on two.
 * A letter of this face is about 0.6 em wide in bold, spacing included.
 */
export function titleSize(text, { max = 68, min = 30, width = 400 } = {}) {
  const length = String(text ?? '').length || 1;
  const oneLine = width / (length * 0.6);
  if (oneLine >= max) return max;
  const floor = max * 0.62;
  if (oneLine >= floor) return Math.floor(oneLine);
  return Math.max(min, Math.min(Math.floor(floor), Math.floor((2 * width) / (length * 0.6))));
}
