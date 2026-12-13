import { Link } from 'react-router-dom';

/**
 * La PORTE du parent (docs/reports/mockups/espace-parent.html ; PARENT_SPACE.md §2quater) : la coquille des pages par
 * lesquelles un parent arrive — son lien d'entrée, l'accord, l'accès de son enfant. Téléphone d'abord. Un ciel clair,
 * une question dans le titre, et UN bouton : un parent n'a pas le temps de choisir. Sur un ordinateur portable
 * (propriétaire, 2026-12-13), à partir de `lg` : une carte au centre de l'écran, sur le ciel, le bouton juste sous la
 * question au lieu d'être collé en bas.
 */
const DOOR_SKY = 'linear-gradient(170deg, #E6E1FB 0%, #F3E6F4 55%, #FDEADD 100%)';

export default function ParentDoor({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-[#F5F4FB] font-inter text-[#0B1B3F] lg:flex lg:items-center lg:justify-center lg:px-6 lg:py-10">
      <div className="pointer-events-none fixed inset-0 hidden lg:block" style={{ background: DOOR_SKY, opacity: 0.55 }} aria-hidden="true" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col bg-[#FAFAFE] sm:my-0 sm:shadow-xl lg:min-h-0 lg:max-w-lg lg:overflow-hidden lg:rounded-3xl lg:shadow-2xl lg:shadow-indigo-200/50">
        <header className="px-5 pb-7 pt-5 lg:px-8 lg:pb-8 lg:pt-7" style={{ background: DOOR_SKY }}>
          <Link to="/" className="inline-flex items-center gap-2" aria-label="Smarter Academy">
            <img src="/brand/mark-color.svg" width="200" height="200" decoding="async" alt="" className="h-6 w-6" />
            <span className="font-space text-sm font-bold text-[#0B2A6F]">Smarter <span className="font-medium text-nav-accent">Academy</span></span>
          </Link>
          <h1 className="mt-5 text-balance font-space text-[22px] font-bold leading-tight lg:text-[26px]">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>}
        </header>
        <main className="flex flex-1 flex-col gap-3.5 px-4 pb-6 pt-4 lg:px-8 lg:pb-8 lg:pt-6">{children}</main>
      </div>
    </div>
  );
}

export function DoorCard({ eyebrow, children }) {
  return (
    <section className="rounded-2xl border border-[#E1E4F2] bg-white p-3.5">
      {eyebrow && <p className="mb-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-slate-500">{eyebrow}</p>}
      {children}
    </section>
  );
}

/** Une liste de phrases courtes, chacune précédée d'une coche (ou d'une croix pour « jamais »). */
export function DoorList({ items, never = false }) {
  return (
    <ul className="grid gap-1.5 text-[13.5px]">
      {items.map((item) => (
        <li key={item} className="grid grid-cols-[18px_1fr] gap-1.5">
          <span aria-hidden="true" className={`font-extrabold ${never ? 'text-slate-400' : 'text-emerald-700'}`}>{never ? '✕' : '✓'}</span>
          {item}
        </li>
      ))}
    </ul>
  );
}

/** LE bouton de l'écran. Toujours en bas (sur un portable : juste sous la question), toujours seul. */
export function DoorButton({ children, busy = false, ...props }) {
  return (
    <button
      type="submit"
      disabled={busy || props.disabled}
      {...props}
      className="mt-auto min-h-[50px] w-full rounded-xl lg:mt-3 bg-nav-accent px-4 font-space text-[15px] font-bold text-white transition hover:bg-[#3350c4] focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:opacity-60"
    >
      {children}
    </button>
  );
}

export function DoorError({ children }) {
  return children ? <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{children}</p> : null;
}

export const doorInputClass =
  'mt-1.5 block h-12 w-full rounded-xl border-[1.5px] border-[#C9CEE4] bg-white px-3.5 text-[15px] text-[#0B1B3F] placeholder-slate-400 focus:border-nav-accent focus:outline-none focus:ring-4 focus:ring-indigo-100';
