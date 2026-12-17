/**
 * TWO SHORT STOPS, IN THE PORT (founder, 2026-12-17; docs/architecture/STUDENT_HUB.md §0bis): a page closed to this
 * account (FeatureGate.jsx) and « an ordinary screen is needed » (RequireLargeScreen.jsx). A student's only, and loaded
 * when he meets one: both gates are in the first download, the port's sheets and letters are not.
 */
import { Link } from 'react-router-dom';
import { useHubScreen } from './HubStage';
import { DocSea, portDoc } from './PortDoc';
import { useHat } from './useHat';
import { ZeroArt } from './PortStage';

/** `plain`: what a narrow window keeps. `children`: the closed feature, said by the panel every space shares. */
export function PortGate({ feature, back, label, plain, children }) {
  const [hat] = useHat();
  if (!useHubScreen()) return plain;
  return (
    <div className={portDoc('gate')} data-feature-gate={feature}>
      <div>
        <ZeroArt pose="point" hat={hat} className="pd-zero" />
        {children}
        <p className="pd-ways">
          <Link to={back} className="pt-link">
            {label}
          </Link>
        </p>
      </div>
      <DocSea />
    </div>
  );
}

/** On a phone: what to do, and the way back. */
export function PortLargeScreen({ title, body, back }) {
  const [hat] = useHat();
  return (
    <div className={portDoc('phone')}>
      <div role="alert" className="pd-card">
        <ZeroArt pose="hello" hat={hat} className="pd-zero" />
        <h1>{title}</h1>
        <p>{body}</p>
        <Link to="/espace" className="pt-key pt-main">
          {back}
        </Link>
      </div>
      <DocSea />
    </div>
  );
}
