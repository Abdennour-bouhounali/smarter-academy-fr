import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../../context/AuthContext';
import { isFeatureOn } from '../../../config/features';
import { MATH_LAB_TOOLS } from '../../../features/mathlab/toolRegistry';
import { puzzleGroups, sharedMode, toolDescriptionKey, toolLabelKey } from '../../../features/admin/access/accessPolicies';
import { setAccessMode } from '../../../services/admin/accessPolicyService';
import ModeSwitch, { ModeGroup, useAccessChange } from './ModeSwitch';

const SPACES = ['compass', 'test_eve', 'brevet_blanc'];

/** Les listes d'un onglet : `{ id, title, hint, rows: [{ feature, name, hint }] }`. */
function useGroups(tab, features) {
  const { t } = useTranslation(['admin', 'madar', 'mathlab']);
  const byKey = (key) => features.find((f) => f.key === key);

  if (tab === 'games') {
    const rows = features.filter((f) => f.group === 'game').map((feature) => {
      const id = feature.key.replace('game.', '');
      return { feature, name: t(`madar:games.${id}.name`), hint: t(`madar:games.${id}.skill`) };
    });
    return [{ id: 'games', title: t('access.tab.games'), rows }];
  }
  if (tab === 'lab') {
    // Les seuls outils que le collège voit : un réglage sur un outil caché ne changerait rien.
    const rows = MATH_LAB_TOOLS.map((tool) => features.find((f) => f.toolId === tool.id)).filter(Boolean)
      .map((feature) => ({ feature, name: t(`mathlab:${toolLabelKey(feature.toolId)}`), hint: t(`mathlab:${toolDescriptionKey(feature.toolId)}`) }));
    return [{ id: 'lab', title: t('access.tab.lab'), rows }];
  }
  if (tab === 'puzzles') {
    const space = byKey('thinking_lab.ladder');
    return [
      ...(space ? [{ id: 'space', single: true, rows: [{ feature: space, name: t('access.puzzle.space'), hint: t('access.puzzle.spaceHint') }] }] : []),
      ...puzzleGroups(features).map((group) => ({
        id: group.id,
        title: group.level !== null ? t('access.puzzle.level', { level: group.level }) : t(`access.puzzle.${group.id}`),
        rows: group.rows.map((feature) => ({ feature, name: feature.puzzle.number ? `${feature.puzzle.number}. ${feature.puzzle.title}` : feature.puzzle.title })),
      })),
    ];
  }
  return [{
    id: 'spaces',
    single: true,
    rows: SPACES.filter((key) => key !== 'compass' || isFeatureOn('compass')).map(byKey).filter(Boolean)
      .map((feature) => ({ feature, name: t(`access.space.${feature.key}.name`), hint: t(`access.space.${feature.key}.hint`) })),
  }];
}

/** Jeux, atelier, énigmes, autres espaces : une ligne par contenu, trois états, et le geste pour toute la liste. */
export default function AccessFeatures({ tab, features, onSaved }) {
  const { token } = useContext(AuthContext);
  const { ask, busy, feedback } = useAccessChange();
  const groups = useGroups(tab, features);

  const change = (rows, name) => (next) => ask({
    modes: rows.map((r) => r.feature.mode),
    next,
    name,
    run: async () => onSaved(await setAccessMode(token, rows.map((r) => r.feature.key), next)),
  });

  const line = (row) => (
    <li key={row.feature.key} className="flex items-center justify-between gap-4 px-4 py-2.5" data-access-row={row.feature.key}>
      <div className="min-w-0">
        <p className="font-inter text-sm font-semibold text-slate-900">{row.name}</p>
        {row.hint && <p className="font-inter text-xs text-slate-500">{row.hint}</p>}
      </div>
      <ModeSwitch value={row.feature.mode} busy={busy} onChange={change([row], row.name)} label={row.name} />
    </li>
  );

  return (
    <div className="space-y-4">
      {feedback}
      {groups.map((group) => (group.single ? (
        <ul key={group.id} className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">{group.rows.map(line)}</ul>
      ) : (
        <ModeGroup key={group.id} title={group.title} value={sharedMode(group.rows.map((r) => r.feature.mode))} busy={busy} onChange={change(group.rows, group.title)}>
          {group.rows.map(line)}
        </ModeGroup>
      )))}
    </div>
  );
}
