import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, UserSearch } from 'lucide-react';
import Modal from './ui/Modal';
import { findPages } from './adminSearch';

/**
 * « Aller à… » (Ctrl + K) : n'importe quelle page du panneau en quelques lettres, et un élève par son nom. La saisie
 * garde le focus ; ↑ ↓ choisissent, Entrée ouvre, Échap ferme.
 */
export default function AdminPalette({ spaces, canSearchStudents, onClose }) {
  const { t } = useTranslation('admin');
  const navigate = useNavigate();
  const [typed, setTyped] = useState('');
  const [at, setAt] = useState(0);
  const field = useRef(null);
  const list = useRef(null);

  const pages = useMemo(
    () => spaces.flatMap((space) => space.links.map((link) => ({
      space: t(space.labelKey), title: t(link.labelKey), path: link.path, icon: space.icon,
    }))),
    [spaces, t],
  );
  const word = typed.trim();
  const rows = findPages(pages, typed);
  if (word && canSearchStudents) {
    rows.push({ space: t('spaces.people'), title: t('palette.student', { word }), path: `/admin/eleves?search=${encodeURIComponent(word)}`, icon: UserSearch });
  }

  useEffect(() => { field.current?.focus(); }, []);
  useEffect(() => { list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [at]);

  const open = (row) => {
    if (!row) return;
    onClose();
    navigate(row.path);
  };
  const onKeyDown = (event) => {
    if (event.key === 'Enter') open(rows[at]);
    const move = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!move || rows.length === 0) return;
    event.preventDefault();
    setAt((at + move + rows.length) % rows.length);
  };

  return (
    <Modal open onClose={onClose} title={t('palette.title')} closeLabel={t('common.close')}>
      <div className="flex items-center gap-2 rounded-xl border border-slate-300 px-3 focus-within:border-violet-500">
        <Search size={17} className="shrink-0 text-slate-400" />
        <input
          ref={field}
          value={typed}
          onChange={(event) => { setTyped(event.target.value); setAt(0); }}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded="true"
          aria-controls="admin-palette-list"
          aria-activedescendant={rows[at] ? `admin-palette-${at}` : undefined}
          aria-label={t('palette.title')}
          placeholder={t('palette.placeholder')}
          className="h-11 w-full bg-transparent font-inter text-sm text-slate-900 outline-none placeholder:text-slate-400"
          data-admin-palette-input
        />
      </div>
      <ul ref={list} id="admin-palette-list" role="listbox" aria-label={t('palette.title')} className="mt-3 max-h-[46vh] overflow-y-auto">
        {rows.map((row, i) => (
          <li
            key={row.path}
            id={`admin-palette-${i}`}
            role="option"
            aria-selected={i === at}
            onMouseMove={() => i !== at && setAt(i)}
            onClick={() => open(row)}
            className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 ${i === at ? 'bg-violet-50 text-violet-900' : 'text-slate-700'}`}
          >
            <row.icon size={17} className="shrink-0 text-slate-400" />
            <span className="min-w-0 flex-1 truncate font-medium">{row.title}</span>
            <span className="shrink-0 text-xs text-slate-400">{row.space}</span>
          </li>
        ))}
        {rows.length === 0 && <li className="px-3 py-6 text-center text-slate-500">{t('common.emptyTitle')}</li>}
      </ul>
    </Modal>
  );
}
