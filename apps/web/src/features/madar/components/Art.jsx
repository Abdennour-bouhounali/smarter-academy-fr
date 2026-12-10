import { useMemo } from 'react';
import { zeroBust, zeroHead } from '../art/zero.js';

/** Un dessin SVG fait en code (`art/*.js`), posé dans la page. `html` vient de NOTRE code, jamais d'une donnée. */
export default function Art({ html, className = '', style, ...rest }) {
  const inner = useMemo(() => ({ __html: html }), [html]);
  return <span className={`inline-block leading-none [&>svg]:block [&>svg]:h-full [&>svg]:w-full ${className}`} style={style} aria-hidden="true" dangerouslySetInnerHTML={inner} {...rest} />;
}

/** Zéro à côté d'une carte : `pose` = hello | cheer | sad | think. */
export function Zero({ pose = 'hello', size = 110, className = '' }) {
  return <Art html={zeroBust(pose)} className={`mg-zero shrink-0 ${className}`} style={{ width: size, height: size * 1.0625 }} />;
}

/** La tête de Zéro (une pastille). */
export function ZeroFace({ mood = 'happy', size = 40, className = '' }) {
  return <Art html={zeroHead(mood)} className={`mg-zero shrink-0 ${className}`} style={{ width: size, height: size }} />;
}
