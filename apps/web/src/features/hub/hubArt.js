/**
 * THE HUB'S DRAWINGS (owner, 2026-12-09; the validated mockup: docs/reports/mockups/accueil-jeu.html) — Zéro on his
 * cargo bike, the lesson's street at its first hour, the island of a class, the garland of a chapter, the depot's door.
 * PURE: every function returns an SVG string drawn in code (never an image), in the colours of the lesson's title screen
 * (kit2d/city.js › EVENING[0]). Classes are prefixed `hb-` like hub.css, which animates them.
 */
import { zb, zHead } from './zeroBike';

export { zb };

const INK = '#3b6cf6';
const CREAM = '#ffffff';

/* ---------- petits dessins ---------- */
const star=(on=true)=>`<svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6z" fill="${on?'#ffd25e':'#dfe6ff'}" stroke="${INK}" stroke-width="${on?2:1.6}" stroke-linejoin="round" ${on?'':'opacity=".7"'}/></svg>`;
export const pip={
  done:()=>star(true),
  now:()=>`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M12 3a9 9 0 0 1 0 18z" fill="#e86fa3"/><circle cx="12" cy="12" r="9" fill="none" stroke="${INK}" stroke-width="2.5"/></svg>`,
  todo:()=>`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#fff" stroke="${INK}" stroke-width="2.5"/></svg>`,
  soon:()=>`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#8a93b2" stroke-width="2.5" stroke-dasharray="4 3.5"/></svg>`,
  brevet:()=>`<svg viewBox="0 0 24 24"><path d="M6 22V3" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M6 4h14l-4 5 4 5H6z" fill="#19a3a8" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/></svg>`,
  brevetsoon:()=>`<svg viewBox="0 0 24 24" opacity=".5"><path d="M6 22V3" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M6 4h14l-4 5 4 5H6z" fill="#ddd" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/></svg>`
};
export function rng(seed){return()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296}
export function skyline(w,base,minH,maxH,seed,fill,win){
  const r=rng(seed);let x=0,b='',ws='';
  while(x<w){let bw=44+(r()*58|0);if(x+bw>w-30)bw=w-x;const bh=minH+(r()*(maxH-minH)|0),all=fill;fill=Array.isArray(all)?all[(r()*all.length)|0]:all;
    b+=`<rect x="${x}" y="${base-bh}" width="${bw+.6}" height="${bh}" fill="${fill}"/>`;
    if(r()<.3)b+=`<rect x="${x+bw*.3}" y="${base-bh-14}" width="${bw*.3}" height="14" fill="${fill}"/>`;
    if(r()<.25)b+=`<rect x="${x+bw*.7}" y="${base-bh-26}" width="3" height="26" fill="${fill}"/>`;
    if(win)for(let wy=base-bh+14;wy<base-18;wy+=24)for(let wx=x+10;wx<x+bw-14;wx+=19)if(r()<.5)
      ws+=`<rect x="${wx}" y="${wy}" width="9" height="12" rx="1.5" fill="${win}" opacity="${(.5+r()*.5).toFixed(2)}"/>`;
    x+=bw;fill=all}
  return b+ws}
export const cloud=(x,y,s,o=1,c='#fff')=>`<g transform="translate(${x},${y}) scale(${s})" opacity="${o}" fill="${c}"><ellipse rx="62" ry="22"/><circle cx="-26" cy="-12" r="23"/><circle cx="10" cy="-24" r="30"/><circle cx="40" cy="-8" r="19"/></g>`;

/* ---------- décors : la ville de la leçon à sa première heure (fin d'après-midi) ---------- */
const SHOP=['#fbe1d8','#dfeee6','#dde5fb','#fbeed2','#ecdff5'],AWN=['#3b6cf6','#19a3a8','#7a6ff0'];
function shopRow(seed,base,w=1366){const r=rng(seed);let x=0,o='',k=0;
  while(x<w){const sw=Math.min(w-x,130+Math.round(r()*90)),h=96+Math.round(r()*46),c=SHOP[k%5],aw=AWN[k%3];
    o+=`<rect x="${x}" y="${base-h}" width="${sw-10}" height="${h}" fill="${c}"/><rect x="${x-4}" y="${base-h-8}" width="${sw-2}" height="10" rx="3" fill="#c3c9ea"/>`;
    for(let wx=x+14;wx<x+sw-40;wx+=38)o+=`<rect x="${wx}" y="${base-h+14}" width="22" height="22" rx="3" fill="${r()<.4?'#ffe9a8':'#c9d3f2'}"/>`;
    if(k%2===0){let st='';for(let ax=0;ax<sw-10;ax+=20)st+=`<rect x="${x+ax}" y="${base-62}" width="${Math.min(10,sw-10-ax)}" height="16" fill="${aw}"/>`;
      o+=`<rect x="${x}" y="${base-62}" width="${sw-10}" height="16" fill="#fff"/>${st}<rect x="${x+12}" y="${base-40}" width="${Math.max(10,sw-74)}" height="30" rx="3" fill="#fff3c4"/><rect x="${x+sw-50}" y="${base-44}" width="26" height="44" rx="3" fill="#9aa3c8"/>`}
    else o+=`<rect x="${x+sw/2-22}" y="${base-48}" width="34" height="48" rx="17" fill="#9aa3c8"/>`;
    if(k%3===1)o+=`<rect x="${x+sw-9}" y="${base-52}" width="6" height="52" fill="#c9a58a"/><circle cx="${x+sw-6}" cy="${base-70}" r="26" fill="#bfe3cc"/><circle cx="${x+sw+8}" cy="${base-56}" r="17" fill="#cdebd7"/>`;
    x+=sw;k++}
  return o}
export function lessonPoster(w=560,h=266,seed=7){const b=h*.8;
  return `<rect width="${w}" height="${h}" fill="url(#hb-g-dusk)"/><circle cx="${w*.72}" cy="${h*.4}" r="${h*.36}" fill="#fff3c4" opacity=".45"/><circle cx="${w*.72}" cy="${h*.4}" r="${h*.21}" fill="#fff3c4"/>
  <g opacity=".75">${skyline(w,b,h*.25,h*.62,seed,'#c3cdf0','#fff7d6')}</g>${skyline(w,b,h*.14,h*.42,seed+3,'#dfe3f5','#ffe9a8')}
  <g transform="translate(0,${b}) scale(.5) translate(0,-600)">${shopRow(seed+24,600,w*2)}</g>
  <rect y="${b}" width="${w}" height="${h*.05}" fill="#eceff8"/><rect y="${b+h*.05}" width="${w}" height="${h}" fill="#c9cfe0"/><rect y="${b+h*.04}" width="${w}" height="3" fill="#9aa3c0"/>
  ${[.1,.36,.62,.9].map(f=>`<g transform="translate(${w*f},${b})"><rect x="-2" y="-58" width="4" height="58" fill="#8e98cf"/><circle cx="0" cy="-62" r="20" fill="#fff3c4" opacity=".45"/><circle class="hb-bulb" cx="0" cy="-62" r="7" fill="#fff7d6"/></g>`).join('')}`}
export function streetScene(seedA,seedB,sunX,sunY,sunR){
  let lamps='';for(let x=90;x<1366;x+=250)lamps+=`<g transform="translate(${x},628)"><rect x="-3" y="-128" width="6" height="128" fill="#8e98cf"/><path d="M0-128q0-18 26-18" fill="none" stroke="#8e98cf" stroke-width="6"/><circle cx="28" cy="-140" r="26" fill="#fff3c4" opacity=".45"/><circle class="hb-bulb" cx="28" cy="-142" r="9" fill="#fff7d6"/></g>`;
  return `<rect width="1366" height="732" fill="url(#hb-g-dusk)"/>
  <circle cx="${sunX}" cy="${sunY}" r="${sunR*1.55}" fill="#fff3c4" opacity=".4"/><circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="#fff3c4"/>
  ${cloud(240,130,1.3,.95)}${cloud(1080,96,1.6,.95)}${cloud(700,210,1,.9)}
  <g opacity=".75">${skyline(1366,628,130,320,seedA,'#c3cdf0','#fff7d6')}</g>${skyline(1366,628,70,200,seedB,'#dfe3f5','#ffe9a8')}
  ${shopRow(seedB+40,628)}${lamps}
  <rect y="628" width="1366" height="14" fill="#eceff8"/><rect y="642" width="1366" height="90" fill="url(#hb-g-eveRoad)"/><rect y="639" width="1366" height="5" fill="#9aa3c0"/>
  <path d="M0 694H1366" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray="46 40"/>`}

/* icônes des lieux de la carte et des niveaux (viewBox 100) */
const I={
 gears:`<rect width="100" height="100" fill="#cdeeee"/><circle cx="50" cy="120" r="60" fill="#a9e0e1"/>
  <g class="hb-hov"><circle cx="40" cy="57" r="25" fill="none" stroke="#ffd25e" stroke-width="10" stroke-dasharray="8.5 7.2"/><circle cx="40" cy="57" r="21" fill="#ffd25e" stroke="${INK}" stroke-width="3"/><circle cx="40" cy="57" r="7" fill="${CREAM}" stroke="${INK}" stroke-width="3"/></g>
  <g class="hb-hov"><circle cx="72" cy="33" r="15" fill="none" stroke="#e86fa3" stroke-width="8" stroke-dasharray="6 5.78"/><circle cx="72" cy="33" r="12" fill="#e86fa3" stroke="${INK}" stroke-width="3"/><circle cx="72" cy="33" r="4" fill="${CREAM}" stroke="${INK}" stroke-width="2.5"/></g>`,
 shop:`<rect width="100" height="100" fill="#fbd9e6"/><rect y="84" width="100" height="16" fill="#f5b8cd"/>
  <rect x="20" y="38" width="60" height="48" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>
  <path d="M14 40L22 22H78L86 40Z" fill="#e86fa3" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M36 22L32 40H44L45 22ZM55 22L56 40H68L64 22Z" fill="${CREAM}"/>
  <rect x="26" y="48" width="28" height="24" rx="3" fill="#dcecff" stroke="${INK}" stroke-width="3"/><rect x="31" y="60" width="18" height="9" fill="#ffd25e" stroke="${INK}" stroke-width="2"/><rect x="34" y="54" width="12" height="6" fill="#ff8fb1" stroke="${INK}" stroke-width="2"/><circle cx="40" cy="52" r="2.4" fill="#e86fa3"/>
  <rect x="60" y="50" width="14" height="36" rx="2" fill="#19a3a8" stroke="${INK}" stroke-width="3"/>`,
 flask:`<rect width="100" height="100" fill="#dff5e6"/><circle cx="50" cy="118" r="56" fill="#b9f2c9"/>
  <path d="M44 18H56V42L75 76Q80 87 68 87H32Q20 87 25 76L44 42Z" fill="${CREAM}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M35 62H65L72 76Q75 83 67 83H33Q25 83 28 76Z" fill="#e86fa3"/><path d="M40 18H60" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <circle cx="46" cy="52" r="3.5" fill="#e86fa3"/><circle cx="54" cy="42" r="2.5" fill="#e86fa3"/><circle cx="58" cy="70" r="3" fill="${CREAM}" opacity=".8"/>`,
 scale:`<rect width="100" height="100" fill="#fde3cd"/><circle cx="50" cy="122" r="60" fill="#f9c9a0"/>
  <path d="M36 86H64L58 78H42Z" fill="${INK}"/><rect x="47.5" y="26" width="5" height="54" fill="${INK}"/>
  <path d="M20 36L80 30" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="32" r="5.5" fill="#ffd25e" stroke="${INK}" stroke-width="3"/>
  <path d="M20 36L11 58M20 36L29 58M80 30L71 52M80 30L89 52" stroke="${INK}" stroke-width="2.4"/>
  <path d="M8 58H32Q20 72 8 58Z" fill="${CREAM}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M68 52H92Q80 66 68 52Z" fill="${CREAM}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <rect x="13" y="44" width="14" height="13" rx="2" fill="#19a3a8" stroke="${INK}" stroke-width="2.5"/><circle cx="76" cy="46" r="5" fill="#ffd25e" stroke="${INK}" stroke-width="2.5"/><circle cx="85" cy="47" r="4" fill="#ffd25e" stroke="${INK}" stroke-width="2.5"/>`,
 truck:`<rect width="100" height="100" fill="#dcecff"/><rect y="78" width="100" height="22" fill="#b9d6fb"/>
  <rect x="14" y="36" width="54" height="38" rx="5" fill="#e8893a" stroke="${INK}" stroke-width="3"/>
  <path d="M68 46H80Q88 46 88 56V74H68Z" fill="#ffd25e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="73" y="51" width="10" height="10" rx="2" fill="#dcecff" stroke="${INK}" stroke-width="2.4"/>
  <rect x="22" y="46" width="34" height="15" rx="2" fill="${CREAM}" stroke="${INK}" stroke-width="2.6"/>
  <path d="M17 46L22 34H56L61 46Z" fill="${CREAM}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M29 34L27 46H36L36 34ZM43 34L44 46H53L50 34Z" fill="#19a3a8"/>
  <circle cx="31" cy="76" r="8" fill="${INK}"/><circle cx="31" cy="76" r="3" fill="${CREAM}"/><circle cx="73" cy="76" r="8" fill="${INK}"/><circle cx="73" cy="76" r="3" fill="${CREAM}"/>`,
 pyramid:`<rect width="100" height="100" fill="#dcecff"/><circle cx="76" cy="26" r="11" fill="#fff3c4"/><rect y="78" width="100" height="22" fill="#f6dca8"/>
  <path d="M10 80L2 92H38L46 80Z" fill="rgba(59,108,246,.22)"/>
  <path d="M12 80L46 28L80 80Z" fill="#ffd25e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M46 28L62 80H80Z" fill="#f2b84b"/>
  <path d="M12 80L46 28L80 80Z" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M62 80L78 56L94 80Z" fill="#ffe08a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
 trees:`<rect width="100" height="100" fill="#fff1c9"/><rect y="84" width="100" height="16" fill="#b9f2c9"/>
  <rect x="21" y="30" width="8" height="58" fill="#c9a58a" stroke="${INK}" stroke-width="2.5"/><circle cx="25" cy="24" r="17" fill="#6fcf97" stroke="${INK}" stroke-width="3"/>
  <rect x="71" y="46" width="8" height="42" fill="#c9a58a" stroke="${INK}" stroke-width="2.5"/><circle cx="75" cy="40" r="15" fill="#57cf8b" stroke="${INK}" stroke-width="3"/>
  <path d="M29 46L72 64" stroke="${INK}" stroke-width="2.6"/><rect x="15" y="46" width="20" height="5" rx="1" fill="#ffd25e" stroke="${INK}" stroke-width="2"/><rect x="65" y="64" width="20" height="5" rx="1" fill="#ffd25e" stroke="${INK}" stroke-width="2"/>
  <path d="M48 54V64" stroke="${INK}" stroke-width="2.4"/><circle cx="48" cy="68" r="5.5" fill="#e86fa3" stroke="${INK}" stroke-width="2.4"/>`,
 city:`<rect width="100" height="100" fill="url(#hb-g-dusk)"/><circle cx="66" cy="66" r="20" fill="#fff3c4"/>
  <rect x="6" y="52" width="16" height="48" fill="#c3cdf0"/><rect x="76" y="46" width="20" height="54" fill="#c3cdf0"/>
  <rect x="16" y="62" width="20" height="38" fill="#dfe3f5"/><rect x="58" y="68" width="22" height="32" fill="#dfe3f5"/><rect x="80" y="76" width="20" height="24" fill="#dfe3f5"/><rect x="0" y="74" width="18" height="26" fill="#dfe3f5"/>
  <path d="M42 100L45 26H53L56 100Z" fill="${CREAM}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="36" y="18" width="26" height="11" rx="5.5" fill="#e86fa3" stroke="${INK}" stroke-width="3"/><path d="M49 18V8" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  <g fill="#ffe9a8"><rect x="21" y="68" width="4" height="6"/><rect x="29" y="78" width="4" height="6"/><rect x="63" y="74" width="4" height="6"/><rect x="71" y="84" width="4" height="6"/><rect x="85" y="82" width="4" height="6"/><rect x="5" y="80" width="4" height="6"/></g>`,
 orchard:`<rect width="100" height="100" fill="#dff5e6"/><rect y="80" width="100" height="20" fill="#b9f2c9"/>
  <rect x="38" y="52" width="10" height="34" fill="#c9a58a" stroke="${INK}" stroke-width="2.5"/><circle cx="43" cy="40" r="26" fill="#6fcf97" stroke="${INK}" stroke-width="3"/>
  <g fill="#e8893a" stroke="${INK}" stroke-width="2"><circle cx="30" cy="34" r="5"/><circle cx="48" cy="26" r="5"/><circle cx="56" cy="44" r="5"/><circle cx="38" cy="50" r="5"/></g>
  <path d="M64 72H90L86 88H68Z" fill="#ffd25e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="72" cy="70" r="5" fill="#e8893a" stroke="${INK}" stroke-width="2"/><circle cx="82" cy="69" r="5" fill="#e8893a" stroke="${INK}" stroke-width="2"/>`,
 pool:`<rect width="100" height="100" fill="#cdeeee"/>
  <rect x="14" y="34" width="72" height="48" rx="10" fill="${CREAM}" stroke="${INK}" stroke-width="3"/><rect x="21" y="41" width="58" height="34" rx="6" fill="#7ec8ff" stroke="${INK}" stroke-width="2.5"/>
  <path d="M40 43V73M60 43V73" stroke="#fff" stroke-width="2.5" stroke-dasharray="5 4"/><path d="M26 52q4-4 8 0M66 64q4-4 8 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
  <rect x="6" y="52" width="24" height="7" rx="2" fill="#e86fa3" stroke="${INK}" stroke-width="2.5"/>
  <circle cx="50" cy="58" r="8" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="50" cy="58" r="8" fill="none" stroke="#e86fa3" stroke-width="4" stroke-dasharray="6.3 6.3"/><circle cx="50" cy="58" r="3.4" fill="#7ec8ff" stroke="${INK}" stroke-width="2"/>`,
 wheel:`<rect width="100" height="100" fill="#fde3cd"/><rect y="86" width="100" height="14" fill="#f9c9a0"/>
  <path d="M50 46L34 90M50 46L66 90" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <circle cx="50" cy="46" r="29" fill="none" stroke="${INK}" stroke-width="3.5"/><path d="M50 17V75M21 46H79M29.5 25.5L70.5 66.5M70.5 25.5L29.5 66.5" stroke="${INK}" stroke-width="2"/>
  <g stroke="${INK}" stroke-width="2.4"><circle cx="50" cy="17" r="6" fill="#e86fa3"/><circle cx="79" cy="46" r="6" fill="#ffd25e"/><circle cx="50" cy="75" r="6" fill="#19a3a8"/><circle cx="21" cy="46" r="6" fill="#ff8fb1"/></g><circle cx="50" cy="46" r="5" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>`,
 cubes:`<rect width="100" height="100" fill="#dcecff"/><rect y="84" width="100" height="16" fill="#b9d6fb"/>
  <g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M30 44L52 34L74 44L52 54Z" fill="${CREAM}"/><path d="M30 44V70L52 80V54Z" fill="#19a3a8"/><path d="M74 44V70L52 80V54Z" fill="#e86fa3"/>
  <path d="M41 23L52 18L63 23L52 28Z" fill="${CREAM}"/><path d="M41 23V36L52 41V28Z" fill="#ffd25e"/><path d="M63 23V36L52 41V28Z" fill="#ff8fb1"/></g>`,
 party:`<rect width="100" height="100" fill="#fbd9e6"/><circle cx="50" cy="130" r="62" fill="#f5b8cd"/>
  <path d="M4 22Q50 44 96 22" fill="none" stroke="${INK}" stroke-width="2.6"/>
  <g stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"><path d="M14 27L26 31L17 42Z" fill="#ffd25e"/><path d="M34 34L46 36L39 48Z" fill="#19a3a8"/><path d="M55 36L67 34L62 47Z" fill="${CREAM}"/><path d="M75 31L87 27L84 41Z" fill="#e86fa3"/></g>
  <path d="M38 70L50 92M54 62L50 92M66 72L50 92" stroke="${INK}" stroke-width="2"/>
  <g stroke="${INK}" stroke-width="2.6"><ellipse cx="36" cy="62" rx="10" ry="12" fill="#ffd25e"/><ellipse cx="54" cy="54" rx="10" ry="12" fill="#19a3a8"/><ellipse cx="68" cy="64" rx="10" ry="12" fill="${CREAM}"/></g>`,
 express:`<rect width="100" height="100" fill="url(#hb-g-dusk)"/><circle cx="70" cy="60" r="20" fill="#fff3c4"/>
  <rect x="0" y="48" width="18" height="40" fill="#dfe3f5"/><rect x="18" y="58" width="16" height="30" fill="#dfe3f5"/><rect x="78" y="44" width="22" height="44" fill="#dfe3f5"/>
  <g fill="#ffe9a8"><rect x="5" y="54" width="4" height="6"/><rect x="23" y="64" width="4" height="6"/><rect x="84" y="52" width="4" height="6"/><rect x="92" y="64" width="4" height="6"/></g>
  <rect y="84" width="100" height="16" fill="#c9cfe0"/>ZB`,
 tower:`<rect width="100" height="100" fill="#dcecff"/>${cloud(22,30,.26)}${cloud(82,52,.22)}<rect y="88" width="100" height="12" fill="#b9f2c9"/>
  <path d="M41 92L46 34H54L59 92Z" fill="${CREAM}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <rect x="45.5" y="58" width="9" height="12" rx="2" fill="#ffd25e" stroke="${INK}" stroke-width="2.4"/>
  <rect x="32" y="20" width="36" height="16" rx="8" fill="#e86fa3" stroke="${INK}" stroke-width="3"/><rect x="38" y="25" width="24" height="6" rx="3" fill="#dcecff" stroke="${INK}" stroke-width="2"/>
  <path d="M50 20V8" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="7" r="3" fill="#ffd25e" stroke="${INK}" stroke-width="2"/>`,
 posters:`<rect width="100" height="100" fill="#fff1c9"/><path d="M0 84H100V100H0Z" fill="#f6dca8"/>
  <rect x="14" y="26" width="32" height="44" rx="2" fill="${CREAM}" stroke="${INK}" stroke-width="3" transform="rotate(-5 30 48)"/><circle cx="29" cy="42" r="8" fill="#19a3a8" transform="rotate(-5 30 48)"/><path d="M20 58h20M20 64h14" stroke="${INK}" stroke-width="3" stroke-linecap="round" transform="rotate(-5 30 48)"/>
  <rect x="50" y="18" width="38" height="54" rx="2" fill="#e86fa3" stroke="${INK}" stroke-width="3" transform="rotate(4 69 45)"/>
  <path d="M58 60L68 42L74 50L82 30" fill="none" stroke="${CREAM}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" transform="rotate(4 69 45)"/><path d="M75 29h8v8" fill="none" stroke="${CREAM}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" transform="rotate(4 69 45)"/>`,
 brevet:`<rect width="100" height="100" fill="#cdeeee"/><circle cx="50" cy="128" r="60" fill="#a9e0e1"/>
  <path d="M28 90V16" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <path d="M28 18H80L70 36L80 54H28Z" fill="${CREAM}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <g fill="${INK}"><rect x="30" y="20" width="11" height="11"/><rect x="52" y="20" width="11" height="11"/><rect x="41" y="31" width="11" height="11"/><rect x="63" y="31" width="9" height="11"/><rect x="30" y="42" width="11" height="10"/><rect x="52" y="42" width="11" height="10"/></g>`,
};
I.express = I.express.replace('ZB', zb('', 'x="12" y="34" width="76" height="62"'));
/** The picture of a place or a level (viewBox 100); an unknown name is a mistake of the caller: it throws. */
export const ico = (k) => {
  if (!I[k]) throw new Error(`hubArt: no picture « ${k} »`);
  return `<svg viewBox="0 0 100 100">${I[k]}</svg>`;
};

/* ---------- the home: hills, the village far away, the road Zéro arrives by ---------- */
export function homeScene() {
  let rays = '';
  for (let a = 0; a < 360; a += 30) rays += `<path d="M1185 150l-11-104h22z" fill="#ffe9a8" opacity=".5" transform="rotate(${a} 1185 150)"/>`;
  let fl = '';
  const r = rng(5);
  for (let k = 0; k < 14; k++) {
    const x = 650 + r() * 200;
    const y = 548 + r() * 46;
    const c = ['#fff', '#ffd25e', '#ff8fb1'][k % 3];
    fl += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="4.5" fill="${c}" stroke="${INK}" stroke-width="1.4"/>`;
  }
  const tree = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-4" y="-6" width="8" height="26" fill="#c9a58a"/><circle cy="-22" r="24" fill="#6fcf97"/><circle cx="-8" cy="-28" r="9" fill="#8fdcb0"/></g>`;
  return `
  <defs><linearGradient id="hb-g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd9ff"/><stop offset=".5" stop-color="#ffe3d3"/><stop offset=".72" stop-color="#fff1e0"/></linearGradient>
  <linearGradient id="hb-g-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3e7f6"/><stop offset="1" stop-color="#c9cfe0"/></linearGradient></defs>
  <rect width="1366" height="732" fill="url(#hb-g-sky)"/>
  <g><g class="hb-sunrays">${rays}</g><circle cx="1185" cy="150" r="96" fill="#fff3c4" opacity=".55"/><circle cx="1185" cy="150" r="64" fill="#fff3c4" stroke="#fff" stroke-width="7"/></g>
  <g><g class="hb-drift">${cloud(760, 120, 1.25)}${cloud(1010, 250, 0.8, 0.9)}</g><g class="hb-drift hb-b">${cloud(380, 86, 0.9, 0.92)}${cloud(1280, 300, 0.7, 0.85)}</g></g>
  <path d="M0 440Q170 350 360 410T720 392T1060 404T1366 372V732H0Z" fill="#d8f0e1"/>
  <g transform="translate(662,400)"><rect x="0" y="-36" width="22" height="40" fill="#fbe1d8"/><rect x="24" y="-56" width="20" height="60" fill="#fbeed2"/><rect x="46" y="-30" width="26" height="34" fill="#ecdff5"/><rect x="76" y="-92" width="9" height="96" fill="#c3cdf0"/><rect x="66" y="-102" width="29" height="12" rx="6" fill="#c3cdf0"/><rect x="90" y="-48" width="22" height="52" fill="#dfeee6"/><rect x="114" y="-32" width="24" height="36" fill="#dde5fb"/>
    <g fill="#ffe9a8"><rect x="5" y="-28" width="4" height="6"/><rect x="29" y="-46" width="4" height="6"/><rect x="36" y="-32" width="4" height="6"/><rect x="52" y="-22" width="4" height="6"/><rect x="95" y="-38" width="4" height="6"/><rect x="120" y="-24" width="4" height="6"/></g></g>
  <g><path d="M0 486Q220 410 470 462T900 446T1366 436V732H0Z" fill="#c4e9d2"/>${tree(690, 470, 0.8)}${tree(1310, 440, 1)}${tree(40, 470, 1.1)}${tree(826, 452, 0.6)}</g>
  <path d="M0 560Q300 492 640 534T1366 506V732H0Z" fill="#addfc0"/>
  <path d="M0 640Q340 590 700 640T1366 610V732H0Z" fill="#9ad5b0" opacity=".6"/>
  <path d="M748 732C790 650 900 610 872 556C850 512 764 484 728 452L744 450C800 476 960 500 1044 552C1136 606 1290 606 1366 646V732Z" fill="url(#hb-g-road)"/>
  <path d="M1040 732C1040 668 1010 610 962 566C910 520 790 482 738 452" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="30 26" opacity=".85"/>
  ${fl}`;
}

/* ---------- the map of a class: an island, a road that passes by every chapter ---------- */
const ISLAND = 'M40 130C16 60 150 44 330 66C560 32 850 42 1010 62C1090 66 1120 126 1196 146C1290 160 1340 196 1342 246C1352 330 1338 420 1296 474C1226 506 1140 486 1108 526C1086 586 1104 700 1024 716C760 742 300 738 90 718C8 702 20 562 30 442C10 322 52 204 40 130Z';
/** A smooth road (Catmull-Rom) through `pts`. */
function roadPath(pts) {
  let d = `M${pts[0]}`;
  for (let k = 0; k < pts.length - 1; k++) {
    const p0 = pts[Math.max(k - 1, 0)];
    const p1 = pts[k];
    const p2 = pts[k + 1];
    const p3 = pts[Math.min(k + 2, pts.length - 1)];
    d += `C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
export function mapScene(road, trees = []) {
  let waves = '';
  const r = rng(11);
  for (let k = 0; k < 16; k++) {
    const x = 1090 + r() * 260;
    const y = 500 + r() * 220;
    waves += `<path class="hb-wave" style="animation-delay:-${(r() * 5).toFixed(1)}s" d="M${x | 0} ${y | 0}q9-9 18 0t18 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
  }
  const tree = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-3" y="-4" width="6" height="16" fill="#c9a58a"/><circle cy="-14" r="15" fill="#6fcf97"/><circle cx="-5" cy="-18" r="6" fill="#8fdcb0"/></g>`;
  const d = roadPath(road);
  return `<defs><linearGradient id="hb-g-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3d1fd"/><stop offset="1" stop-color="#aebdf3"/></linearGradient></defs>
  <rect width="1366" height="732" fill="url(#hb-g-sea)"/>${waves}
  <path d="${ISLAND}" fill="#8796dc" opacity=".45" transform="translate(0,16)"/>
  <path d="${ISLAND}" fill="#fff1e0"/><path d="${ISLAND}" fill="#cfeedb" transform="translate(20.5,11) scale(.97)"/>
  <g fill="#def5e7"><ellipse cx="300" cy="300" rx="190" ry="70"/><ellipse cx="900" cy="250" rx="220" ry="60"/><ellipse cx="620" cy="500" rx="260" ry="60"/><ellipse cx="1130" cy="420" rx="130" ry="50"/></g>
  ${trees.map((a) => tree(...a)).join('')}
  <path d="${d}" fill="none" stroke="#aab3d6" stroke-width="34" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#e6e9f7" stroke-width="26" stroke-linecap="round"/>
  <path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="14 14" opacity=".9"/>
  <g class="hb-drift">${cloud(1240, 560, 1.1)}${cloud(1320, 590, 0.9, 0.95)}${cloud(1180, 596, 0.7, 0.9)}</g>`;
}
/** The ring of progress around a place (`frac` 0…1). */
export function placeRing(frac) {
  const circ = 2 * Math.PI * 60;
  return `<svg class="hb-ring" viewBox="0 0 132 132"><circle cx="66" cy="66" r="60" fill="none" stroke="${CREAM}" stroke-width="8"/><circle cx="66" cy="66" r="60" fill="none" stroke="#ffd25e" stroke-width="8" stroke-linecap="round" stroke-dasharray="${circ * frac} ${circ}" transform="rotate(-90 66 66)"/><circle cx="66" cy="66" r="64.5" fill="none" stroke="${INK}" stroke-width="2"/></svg>`;
}
export const fogSvg = () => `<svg class="hb-fog" viewBox="-80 -50 160 80">${cloud(-20, 10, 0.9, 0.96)}${cloud(34, -4, 0.6, 0.94)}</svg>`;
export const boatSign = () => `<svg viewBox="0 0 60 60"><path d="M30 40V6L50 34Z" fill="#ffffff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M26 40V14L12 34Z" fill="#ffd25e" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M6 40H54L46 54H14Z" fill="#e86fa3" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/></svg>`;

/* ---------- the other classes: four islands on one sea ---------- */
const BLOB = 'M30 118C18 78 72 48 132 56C192 38 272 68 278 112C286 152 222 170 150 168C88 172 38 158 30 118Z';
const palm = (x, y, k = 1) => `<g transform="translate(${x},${y}) scale(${k})"><path d="M0 0q7-24 2-46" stroke="#c9a58a" stroke-width="7" fill="none" stroke-linecap="round"/><g stroke="#6fcf97" stroke-width="7" fill="none" stroke-linecap="round"><path d="M2-46q-22-10-34 6"/><path d="M2-46q22-12 36 4"/><path d="M2-46q-10-22-28-20"/><path d="M2-46q12-22 30-18"/></g></g>`;
const pine = (x, y, k = 1) => `<g transform="translate(${x},${y}) scale(${k})"><rect x="-3" y="0" width="6" height="10" fill="#c9a58a"/><path d="M0-36L17 2H-17Z" fill="#4fbf85" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/></g>`;
const bush = (x, y, k = 1) => `<g transform="translate(${x},${y}) scale(${k})"><rect x="-3" y="-4" width="6" height="16" fill="#c9a58a"/><circle cy="-14" r="15" fill="#6fcf97" stroke="${INK}" stroke-width="2.5"/></g>`;
const ISLE_LOOKS = [
  { grass: '#dff2d3', deco: palm(96, 120) + palm(132, 104, 0.8) + `<path d="M206 130V94" stroke="${INK}" stroke-width="3.5"/><path d="M180 98Q206 64 232 98Z" fill="#e86fa3" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M197 98Q206 76 215 98Z" fill="${CREAM}"/>` },
  { grass: '#cfeecf', deco: bush(92, 124) + bush(214, 122, 0.9) + `<path d="M134 132L141 82H159L166 132Z" fill="${CREAM}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M136 84L150 66L164 84Z" fill="#e86fa3" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><g class="hb-mill"><path d="M150 80V44M150 80H186M150 80V116M150 80H114" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><g fill="#ffd25e" stroke="${INK}" stroke-width="2.5"><rect x="151" y="46" width="12" height="24"/><rect x="160" y="81" width="24" height="12"/><rect x="137" y="90" width="12" height="24"/><rect x="116" y="67" width="24" height="12"/></g></g><circle cx="150" cy="80" r="5" fill="${INK}"/>` },
  { grass: '#c5ead3', deco: `<path d="M94 134L150 50L206 134Z" fill="#c3cdf0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M150 50L133 76L145 72L152 82L160 70L168 77Z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` + pine(84, 128) + pine(222, 128) + pine(110, 142, 0.8) },
  { grass: '#cfeedb', deco: bush(84, 126) + bush(224, 124, 0.9) + `<rect x="104" y="96" width="24" height="38" fill="#ff8fb1" stroke="${INK}" stroke-width="3"/><rect x="174" y="88" width="28" height="46" fill="#ffd25e" stroke="${INK}" stroke-width="3"/><g fill="${INK}"><rect x="110" y="104" width="5" height="7"/><rect x="118" y="116" width="5" height="7"/><rect x="180" y="96" width="5" height="7"/><rect x="190" y="110" width="5" height="7"/></g><path d="M143 134L147 60H157L161 134Z" fill="${CREAM}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="134" y="48" width="36" height="14" rx="7" fill="#e86fa3" stroke="${INK}" stroke-width="3"/>` },
];
/** The island of the `k`-th class (four looks, then they repeat). */
export function isleSvg(k) {
  const o = ISLE_LOOKS[k % ISLE_LOOKS.length];
  return `<svg viewBox="0 0 300 190"><ellipse cx="154" cy="168" rx="140" ry="20" fill="#8796dc" opacity=".45"/><path d="${BLOB}" fill="#e9d3b4" transform="translate(0,12)"/><path d="${BLOB}" fill="#fff1e0"/><path d="${BLOB}" fill="${o.grass}" transform="translate(21,13) scale(.86)"/>${o.deco}</svg>`;
}
/** The sea, and the dotted route that joins the islands at `pts`. */
export function islesScene(pts) {
  let waves = '';
  const r = rng(23);
  for (let k = 0; k < 46; k++) {
    const x = 20 + r() * 1320;
    const y = 200 + r() * 510;
    waves += `<path class="hb-wave" style="animation-delay:-${(r() * 5).toFixed(1)}s" d="M${x | 0} ${y | 0}q9-9 18 0t18 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>`;
  }
  return `<defs><linearGradient id="hb-g-sea2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3d1fd"/><stop offset="1" stop-color="#aebdf3"/></linearGradient></defs>
  <rect width="1366" height="732" fill="url(#hb-g-sea2)"/>${waves}
  <path d="${roadPath(pts)}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="3 18" stroke-linecap="round" opacity=".9"/>
  <g class="hb-drift">${cloud(1010, 160, 1, 0.9)}${cloud(250, 300, 0.8, 0.85)}</g><g class="hb-drift hb-b">${cloud(660, 250, 0.7, 0.85)}${cloud(1250, 640, 0.9, 0.8)}</g>`;
}
/** Zéro's sail boat, moored at his own island. */
export const zeroBoat = () => `<svg viewBox="0 0 120 130" style="overflow:visible;display:block"><path d="M62 96V14" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <path d="M66 18L104 86H66Z" fill="${CREAM}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M62 14L44 20L62 27Z" fill="#ffd25e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <g transform="translate(36,74) scale(.6)">${zHead(0, 0, 6)}</g>
  <path d="M8 92H112L96 120H24Z" fill="#e86fa3" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M14 102H106" stroke="${CREAM}" stroke-width="4"/>
  <path d="M-6 124q9-8 18 0t18 0t18 0t18 0t18 0t18 0t18 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`;

/* ---------- a chapter: its lessons hang from a garland over the lesson's street ---------- */
/**
 * The garland's wire through the hooks `hooks` ([x, y] of each level's cord), and its bulbs — lit up to `litX`.
 * The wire is a chain of quadratic sags; the bulbs are placed every 40 px ALONG it (sampled, no DOM needed).
 */
export function garland(hooks, litX) {
  const A = [[-30, hooks[0][1] - 40], ...hooks, [1400, hooks[hooks.length - 1][1] - 30]];
  let d = `M${A[0]}`;
  const pts = [];
  for (let k = 1; k < A.length; k++) {
    const a = A[k - 1];
    const b = A[k];
    const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 44];
    d += `Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`;
    for (let t = 0; t <= 1; t += 0.01) {
      const u = 1 - t;
      pts.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
    }
  }
  const cols = ['#ffd25e', '#19a3a8', '#e86fa3', '#7a6ff0'];
  let bl = '';
  let run = 16;
  let n = 0;
  for (let k = 1; k < pts.length; k++) {
    run += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    if (run < 40) continue;
    run = 0;
    const [x, y] = pts[k];
    const on = x <= litX + 4;
    bl += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + 8).toFixed(1)}" stroke="${INK}" stroke-width="3"/>` +
      (on ? `<circle cx="${x.toFixed(1)}" cy="${(y + 15).toFixed(1)}" r="17" fill="${cols[n % 4]}" opacity=".35"/>` : '') +
      `<circle ${on ? 'class="hb-bulb"' : ''} style="animation-delay:-${(n % 5) * 0.3}s" cx="${x.toFixed(1)}" cy="${(y + 15).toFixed(1)}" r="8" fill="${on ? cols[n % 4] : '#fff'}" stroke="${INK}" stroke-width="2.5"/>`;
    n += 1;
  }
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4"/>${bl}`;
}

/** The gradients the street scenes share — once per page (HubStage renders it). */
export const hubDefs = () => `<linearGradient id="hb-g-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd9ff"/><stop offset=".62" stop-color="#ffe3d3"/><stop offset="1" stop-color="#fff1e0"/></linearGradient><linearGradient id="hb-g-eveRoad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9cfe0"/><stop offset="1" stop-color="#b3bad0"/></linearGradient><linearGradient id="hb-g-cone" x1="0" x2="1"><stop offset="0" stop-color="#fff3c4" stop-opacity=".8"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>`;

/* ---------- what a scene draws past the stage (HubStage centres a 1366 × 732 stage in a taller or wider box) ---------- */
/** Bands above and below in the scene's edge colours, the sides in `side` (a colour or a gradient), then `extra`. */
const bands = (top, bottom, side = top, extra = '') =>
  `<rect x="-700" y="0" width="2766" height="732" fill="${side}"/><rect x="-700" y="-600" width="2766" height="600.5" fill="${top}"/><rect x="-700" y="731.5" width="2766" height="600" fill="${bottom}"/>${extra}`;
/** The street's pavement and road, carried to the sides. */
export const streetBands = () =>
  bands('#cfd9ff', '#b3bad0', 'url(#hb-g-dusk)', `<rect x="-700" y="628" width="2766" height="14" fill="#eceff8"/><rect x="-700" y="642" width="2766" height="90" fill="url(#hb-g-eveRoad)"/><rect x="-700" y="639" width="2766" height="5" fill="#9aa3c0"/>`);
/** The home's meadow under the stage, and its road that goes on. */
export const homeBands = () =>
  bands('#cfd9ff', '#a1d9b7', '#cfd9ff', `<rect x="-700" y="560" width="2766" height="172" fill="#addfc0"/><path d="M748 731H1366V1340H700Z" fill="#c9cfe0"/><path d="M1040 732V1340" stroke="#fff" stroke-width="7" stroke-dasharray="30 26" opacity=".85"/>`);
export const seaBands = (id = 'hb-g-sea') => bands('#c3d1fd', '#aebdf3', `url(#${id})`);
