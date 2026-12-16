// Single source of truth for the visitor-facing primary navigation — consumed by Navbar and Footer so the two cannot
// drift. `labelKey` resolves through i18n's `nav` namespace (data files carry keys, never copy). `feature`: drawn only
// while that feature is on (config/features.js). The other public pages are reached from the footer
// (components/navigation/Footer.jsx); the list of every public page is features/site/publicPages.js.
import { isFeatureOn } from '../config/features';

const ALL_LINKS = [
  { labelKey: 'method', path: '/methode' },
  { labelKey: 'programme', path: '/programme' },
  // the one door of all the free content: its pages are reached from it, never from the bar; `opens`: it stays lit on them
  { labelKey: 'brevet', path: '/brevet-maths', opens: 'free' },
  { labelKey: 'parents', path: '/parents' },
  { labelKey: 'about', path: '/about' },
  { labelKey: 'books', path: '/books', feature: 'books' },
];

export const navLinks = ALL_LINKS.filter((link) => !link.feature || isFeatureOn(link.feature));
