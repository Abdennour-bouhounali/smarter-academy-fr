import { useWorkspaceLayout as useThisTreeWorkspaceLayout } from '../../../context/WorkspaceLayoutContext';

/**
 * SEAM (legacy lessons — docs/architecture/LEGACY_LESSONS.md): the old `context/WorkspaceLayoutContext`.
 *
 * The old knowledge map (`common/knowledge/KnowledgeMap.jsx`) could be DRAGGED wider in its column mode: it read
 * `setPriorWidth` and `priorWidthBounds` from the shell. This tree's shell gives the column a FIXED width for the screen
 * (`maCarteWidth`, `columnWidthFor`) and has neither, so the old map crashed reading `priorWidthBounds.min`. The adapter
 * gives it bounds equal to the fixed width and a no-op setter: the drag handle does nothing, everything else is the
 * shell's own state.
 */
export function useWorkspaceLayout() {
  const layout = useThisTreeWorkspaceLayout();
  const width = layout.maCarteWidth;
  return {
    ...layout,
    setPriorWidth: layout.setPriorWidth ?? (() => {}),
    priorWidthBounds: layout.priorWidthBounds ?? { min: width, max: width },
  };
}
