/**
 * THE OPENING SCREEN (owner, 2026-12-15: « instead of a loading message, deliver the first impression of the
 * platform — messages, values »). Writes it between the `boot-splash` markers of apps/web/index.html: static HTML and
 * CSS, drawn before any JavaScript arrives. It says the platform's message (« Les maths, ça se vit. », brand book §3)
 * and SHOWS it: a square is cut, a piece moved, a rectangle built, the rule found — a² − b² = (a + b)(a − b).
 * Zéro is the hub's own drawing (features/hub/zeroBike.js), so run this again when he is redrawn:
 *   node scripts/brand/build-boot-splash.mjs
 * its inline exit (written below, after #root) lifts the screen above the app and lets it go when the first page is ready. A copy that never leaves
 * is written to docs/reports/mockups/ouverture.html; in the app, `?ouverture` in the address keeps it until a click.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { zb } from '../../apps/web/src/features/hub/zeroBike.js';

const FILE = new URL('../../apps/web/index.html', import.meta.url);
const INK = '#16203d';
const BLUE = '#3b6cf6';

const mark = `<svg class="sb-mark" viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="sb-mr" gradientUnits="userSpaceOnUse" x1="40" y1="170" x2="160" y2="40"><stop offset="0" stop-color="#0b2a6f"/><stop offset="1" stop-color="#3b5bdb"/></linearGradient><linearGradient id="sb-mt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs><path d="M159.96,101.91 A60,60 0 1 1 102.09,44.04" fill="none" stroke="url(#sb-mr)" stroke-width="22" stroke-linecap="round"/><polygon points="116.98,72.57 146.43,89.57 146.43,55.57 116.98,38.57" fill="#0b2a6f"/><polygon points="175.87,72.57 146.43,89.57 146.43,55.57 175.87,38.57" fill="#4f46e5"/><polygon points="146.43,21.57 175.87,38.57 146.43,55.57 116.98,38.57" fill="url(#sb-mt)"/></svg>`;

// a = 120, b = 40: the square a², its corner b² cut away, the strip lifted, turned and set beside → (a + b) by (a − b)
const spark = (x, y, k) => `<path class="sb-sp sb-sp${k}" d="M${x} ${y - 9}l2.6 6.4 6.4 2.6-6.4 2.6-2.6 6.4-2.6-6.4-6.4-2.6 6.4-2.6z" fill="#ffd25e" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
const figure = `<svg class="sb-fig" viewBox="-44 -40 250 196" aria-hidden="true"><g class="sb-all" stroke-linejoin="round" stroke-width="3.5">
  <ellipse class="sb-sh" cx="80" cy="134" rx="92" ry="7" fill="rgba(22,32,61,.12)" stroke="none"/>
  <rect class="sb-p1" x="0" y="40" width="120" height="80" fill="#c9d6ff" stroke="${BLUE}"/>
  <rect class="sb-p2" x="0" y="0" width="80" height="40" fill="#ffe08a" stroke="${INK}"/>
  <rect class="sb-p3" x="80" y="0" width="40" height="40" fill="#f7b3cf" stroke="${INK}"/>
  <path class="sb-cut sb-cut1" pathLength="1" d="M80 -8V40H128" fill="none" stroke="#e0407f" stroke-width="3" stroke-dasharray="1" stroke-linecap="round"/>
  <path class="sb-cut sb-cut2" pathLength="1" d="M-8 40H88" fill="none" stroke="#e0407f" stroke-width="3" stroke-dasharray="1" stroke-linecap="round"/>
  <rect class="sb-built" pathLength="1" x="0" y="40" width="160" height="80" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="1"/>
  ${spark(-6, 34, 1)}${spark(168, 30, 2)}${spark(176, 122, 3)}${spark(82, 22, 4)}
  <g class="sb-l0" stroke="none" fill="${INK}"><text x="60" y="142" text-anchor="middle">a</text><text x="-14" y="66" text-anchor="middle">a</text><text x="100" y="-12" text-anchor="middle">b</text></g>
  <g class="sb-l1" stroke="none" fill="${INK}"><text x="80" y="146" text-anchor="middle">a + b</text><text x="-8" y="86" text-anchor="end">a − b</text></g>
</g></svg>`;

const zero = zb('sb-zero', 'aria-hidden="true"', true).replace(/\n\s*/g, '');
const cloud = (c) => `<svg class="sb-cloud ${c}" viewBox="-92 -58 190 86" aria-hidden="true"><g fill="#fff"><ellipse rx="62" ry="22"/><circle cx="-26" cy="-12" r="23"/><circle cx="10" cy="-24" r="30"/><circle cx="40" cy="-8" r="19"/></g></svg>`;
const tree = (c) => `<svg class="sb-tree ${c}" viewBox="-26 -50 52 72" aria-hidden="true"><rect x="-4" y="-6" width="8" height="26" fill="#c9a58a"/><circle cy="-22" r="24" fill="#6fcf97"/><circle cx="-8" cy="-28" r="9" fill="#8fdcb0"/></svg>`;
let rays = '';
for (let a = 0; a < 360; a += 30) rays += `<path d="M0 -70l-9 -62h18z" fill="#ffe9a8" opacity=".55" transform="rotate(${a})"/>`;
const sun = `<svg class="sb-sun" viewBox="-140 -140 280 280" aria-hidden="true"><g class="sb-rays">${rays}</g><circle r="92" fill="#fff3c4" opacity=".55"/><circle r="62" fill="#fff3c4" stroke="#fff" stroke-width="7"/></svg>`;
const hills = `<svg class="sb-hills" viewBox="0 0 1366 220" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70Q170 -10 360 44T720 26T1060 38T1366 6V220H0Z" fill="#d8f0e1"/><path d="M0 120Q220 44 470 96T900 80T1366 70V220H0Z" fill="#c4e9d2"/><path d="M0 170Q300 104 640 144T1366 118V220H0Z" fill="#addfc0"/></svg>`;

const css = `
#sa-boot{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;overflow:hidden;background:linear-gradient(#cfd9ff,#ffe3d3 56%,#fff1e0 76%);color:${INK};font-family:'Nunito','Ubuntu','Segoe UI',system-ui,sans-serif;transition:opacity .45s ease,transform .45s ease}
#sa-boot.sb-out{opacity:0;transform:scale(1.04);pointer-events:none}
html.sa-booting,html.sa-booting body{overflow:hidden}
#sa-boot p,#sa-boot ol{margin:0;padding:0;list-style:none}
#sa-boot>*{position:relative;z-index:2}
.sb-sun{position:absolute!important;z-index:0!important;right:4vw;top:-3vh;width:clamp(170px,21vw,300px)}
.sb-cloud{position:absolute!important;z-index:0!important;width:clamp(110px,13vw,190px);left:0}
.sb-c1{top:9vh;transform:translateX(34vw)}.sb-c2{top:14vh;width:clamp(80px,9vw,130px);transform:translateX(74vw);opacity:.9}.sb-c3{top:3vh;width:clamp(70px,8vw,120px);transform:translateX(8vw);opacity:.85}
.sb-hills{position:absolute!important;z-index:0!important;left:0;bottom:0;width:100%;height:34vh}
.sb-top{display:flex;align-items:center;gap:12px;padding:clamp(18px,3.2vh,34px) clamp(20px,4vw,56px);font-weight:800;font-size:clamp(17px,1.5vw,22px)}
.sb-mark{width:clamp(38px,3.4vw,52px);height:auto}
.sb-mid{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;gap:clamp(24px,5vw,84px);padding:0 clamp(20px,5vw,72px) 3vh}
.sb-fig{flex:0 0 auto;width:min(36vw,52vh,470px);height:auto;overflow:visible}
.sb-fig text{font-size:17px;font-weight:800;font-style:italic}
.sb-built,.sb-l1,.sb-cut,.sb-sp{opacity:0}
.sb-p2,.sb-p3,.sb-sp{transform-box:fill-box;transform-origin:center}
.sb-h{font-size:clamp(38px,6vw,94px);font-weight:900;line-height:1.02;letter-spacing:-.02em}
.sb-h span{display:block}
.sb-steps{display:flex;flex-wrap:wrap;gap:8px clamp(8px,.9vw,14px);margin-top:clamp(14px,2.6vh,30px)!important;font-size:clamp(15px,1.4vw,21px);font-weight:800}
.sb-steps li{padding:.3em .9em;border-radius:99px;background:rgba(255,255,255,.6);opacity:.5}
.sb-rule{margin-top:clamp(10px,2vh,22px)!important;font-size:clamp(20px,2.3vw,36px);font-weight:900;color:#2a50c8;opacity:0;white-space:nowrap;transform-origin:left center}
.sb-rule sup{font-size:.6em}
.sb-vals{position:relative;height:1.6em;margin-top:clamp(8px,1.6vh,18px)!important;font-size:clamp(15px,1.35vw,20px);font-weight:700}
.sb-vals p{position:absolute;left:0;top:0;white-space:nowrap;opacity:0}.sb-vals p:first-child{opacity:.8}
.sb-foot{height:clamp(110px,21vh,180px)}
.sb-road{position:absolute;left:0;right:0;bottom:0;height:clamp(26px,5vh,44px);background:#c9cfe0;border-top:4px solid #aab3d6}
.sb-road::after{content:'';position:absolute;left:0;right:0;top:46%;height:4px;background:repeating-linear-gradient(90deg,#fff 0 30px,transparent 30px 56px)}
.sb-tree{position:absolute;bottom:clamp(22px,4.4vh,40px);left:0;width:clamp(40px,4.4vw,64px);transform:translateX(70vw)}
.sb-t2{width:clamp(30px,3.2vw,46px);transform:translateX(40vw);opacity:.9}.sb-t3{transform:translateX(92vw)}
.sb-zero{position:absolute;left:clamp(16px,9vw,140px);bottom:clamp(8px,1.6vh,16px);width:clamp(120px,13.5vw,196px);height:auto;overflow:visible}
.sb-zero .hb-cone{display:none}
.sb-zero .hb-spokes,.sb-zero .hb-crank,.sb-zero .hb-eye,.sb-zero .hb-antb{transform-box:fill-box;transform-origin:center}
.sb-zero .hb-wavearm{transform-origin:92px 82px}
@media (max-width:760px){.sb-mid{flex-direction:column;gap:14px;text-align:center}.sb-fig{width:min(60vw,26vh)}.sb-steps{justify-content:center}.sb-rule{transform-origin:center}.sb-vals p{left:50%;translate:-50% 0}.sb-sun{width:150px}}
@media (prefers-reduced-motion:reduce){.sb-p3{opacity:0}.sb-p2{transform:translate(100px,60px) rotate(90deg)}.sb-built,.sb-l1,.sb-rule,.sb-steps li{opacity:1}.sb-l0{opacity:0}}
@media (prefers-reduced-motion:no-preference){
.sb-h span{animation:sb-in .7s cubic-bezier(.2,1.5,.4,1) both}.sb-h span+span{animation-delay:.14s}
.sb-rays{animation:sb-spin 50s linear infinite}
.sb-c1{animation:sb-drift 46s linear infinite}.sb-c2{animation:sb-drift 62s linear -20s infinite}.sb-c3{animation:sb-drift 80s linear -50s infinite}
.sb-t1{animation:sb-pass 6s linear -1.4s infinite}.sb-t2{animation:sb-pass 8.5s linear -4s infinite}.sb-t3{animation:sb-pass 6s linear -4.2s infinite}
.sb-road::after{animation:sb-road .5s linear infinite}
.sb-all{animation:sb-all 8s linear infinite}
.sb-sh{animation:sb-sh 8s ease infinite;transform-box:fill-box;transform-origin:left center}
.sb-cut1{animation:sb-cut1 8s ease infinite}.sb-cut2{animation:sb-cut2 8s ease infinite}
.sb-p3{animation:sb-p3 8s ease-in infinite}
.sb-p2{animation:sb-p2 8s cubic-bezier(.6,0,.3,1) infinite}
.sb-built{animation:sb-built 8s ease infinite}
.sb-sp{animation:sb-sp 8s ease-out infinite}.sb-sp2{animation-delay:.12s}.sb-sp3{animation-delay:.24s}.sb-sp4{animation-delay:.36s}
.sb-l0{animation:sb-l0 8s ease infinite}.sb-l1{animation:sb-l1 8s ease infinite}
.sb-rule{animation:sb-rule 8s ease infinite}
.sb-steps li{animation:sb-s1 8s ease infinite}
.sb-steps li:nth-child(2){animation-name:sb-s2}.sb-steps li:nth-child(3){animation-name:sb-s3}.sb-steps li:nth-child(4){animation-name:sb-s4}
.sb-vals p{animation:sb-val 12s ease infinite}.sb-vals p:nth-child(2){animation-delay:4s}.sb-vals p:nth-child(3){animation-delay:8s}.sb-vals p:first-child{opacity:0}
.sb-zero .hb-spokes{animation:sb-spin .7s linear infinite}
.sb-zero .hb-crank{animation:sb-spin 1s linear infinite}
.sb-zero .hb-bob{animation:sb-bob .5s ease-in-out infinite}
.sb-zero .hb-speed{animation:sb-speed .5s linear infinite}
.sb-zero .hb-eye{animation:sb-blink 3.6s ease infinite}
.sb-zero .hb-antb{animation:sb-ant 1.2s ease-in-out infinite}
.sb-zero .hb-wavearm{animation:sb-wave .55s ease-in-out infinite alternate}
}
@keyframes sb-in{from{opacity:0;transform:translateY(.5em) scale(.94)}to{opacity:1;transform:none}}
@keyframes sb-drift{from{transform:translateX(-22vw)}to{transform:translateX(104vw)}}
@keyframes sb-pass{from{transform:translateX(104vw)}to{transform:translateX(-10vw)}}
@keyframes sb-road{to{background-position:-56px 0}}
@keyframes sb-all{0%,93%{opacity:1}96%,97.5%{opacity:0}100%{opacity:1}}
@keyframes sb-sh{0%,36%{transform:scaleX(.72)}52%,96.9%{transform:scaleX(1)}97%,100%{transform:scaleX(.72)}}
@keyframes sb-cut1{0%,4%{opacity:0;stroke-dashoffset:1}5%{opacity:1;stroke-dashoffset:1}13%{opacity:1;stroke-dashoffset:0}17%,100%{opacity:0;stroke-dashoffset:0}}
@keyframes sb-cut2{0%,22%{opacity:0;stroke-dashoffset:1}23%{opacity:1;stroke-dashoffset:1}29%{opacity:1;stroke-dashoffset:0}33%,100%{opacity:0;stroke-dashoffset:0}}
@keyframes sb-p3{0%,13%{transform:none;opacity:1}16%{transform:translate(4px,-6px) rotate(-4deg);opacity:1}24%,96.9%{transform:translate(46px,-40px) rotate(40deg) scale(.6);opacity:0}97%,100%{transform:none;opacity:1}}
@keyframes sb-p2{0%,30%{transform:none}35%{transform:translate(0,-12px) rotate(-3deg)}50%{transform:translate(100px,52px) rotate(90deg)}53%{transform:translate(100px,63px) rotate(90deg) scale(1.05,.94)}57%,96.9%{transform:translate(100px,60px) rotate(90deg)}97%,100%{transform:none}}
@keyframes sb-built{0%,55%{opacity:0;stroke-dashoffset:1}56%{opacity:1;stroke-dashoffset:1}66%,96.9%{opacity:1;stroke-dashoffset:0}97%,100%{opacity:0}}
@keyframes sb-sp{0%,65%{opacity:0;transform:scale(0) rotate(-40deg)}69%{opacity:1;transform:scale(1.25) rotate(0)}76%,100%{opacity:0;transform:scale(.3) rotate(30deg)}}
@keyframes sb-l0{0%,26%{opacity:1}31%,96.9%{opacity:0}97%,100%{opacity:1}}
@keyframes sb-l1{0%,60%{opacity:0}66%,96.9%{opacity:1}97%,100%{opacity:0}}
@keyframes sb-rule{0%,68%{opacity:0;transform:scale(.8)}72%{opacity:1;transform:scale(1.07)}75%,93%{opacity:1;transform:none}97%,100%{opacity:0;transform:scale(.8)}}
@keyframes sb-s1{0%,4%{opacity:.5;color:${INK};background:rgba(255,255,255,.6);transform:none}7%{transform:scale(1.12)}9%,21%{opacity:1;color:#fff;background:#2f5fe8;transform:none}25%,93%{opacity:1;color:${INK};background:#fff}97%,100%{opacity:.5;background:rgba(255,255,255,.6)}}
@keyframes sb-s2{0%,28%{opacity:.5;color:${INK};background:rgba(255,255,255,.6);transform:none}31%{transform:scale(1.12)}33%,52%{opacity:1;color:#fff;background:#2f5fe8;transform:none}56%,93%{opacity:1;color:${INK};background:#fff}97%,100%{opacity:.5;background:rgba(255,255,255,.6)}}
@keyframes sb-s3{0%,53%{opacity:.5;color:${INK};background:rgba(255,255,255,.6);transform:none}56%{transform:scale(1.12)}58%,66%{opacity:1;color:#fff;background:#2f5fe8;transform:none}70%,93%{opacity:1;color:${INK};background:#fff}97%,100%{opacity:.5;background:rgba(255,255,255,.6)}}
@keyframes sb-s4{0%,67%{opacity:.5;color:${INK};background:rgba(255,255,255,.6);transform:none}70%{transform:scale(1.12)}72%,93%{opacity:1;color:#fff;background:#2f5fe8;transform:none}97%,100%{opacity:.5;color:${INK};background:rgba(255,255,255,.6)}}
@keyframes sb-val{0%{opacity:0;transform:translateY(.5em)}4%,29%{opacity:.8;transform:none}33.3%,100%{opacity:0;transform:translateY(-.5em)}}
@keyframes sb-spin{to{transform:rotate(360deg)}}
@keyframes sb-bob{50%{transform:translateY(-3px)}}
@keyframes sb-speed{0%{opacity:0;transform:translateX(14px)}40%{opacity:1}100%{opacity:0;transform:translateX(-22px)}}
@keyframes sb-blink{0%,90%,100%{transform:scaleY(1)}94%{transform:scaleY(.1)}}
@keyframes sb-ant{50%{transform:scale(1.25)}}
@keyframes sb-wave{from{transform:rotate(-14deg)}to{transform:rotate(16deg)}}
`.replace(/\n/g, '');

const block = `<!-- boot-splash:start (scripts/brand/build-boot-splash.mjs — do not edit by hand) -->
    <div id="sa-boot" role="status" aria-label="Smarter Academy s’ouvre">
      <style>${css}</style>
      ${sun}${cloud('sb-c1')}${cloud('sb-c2')}${cloud('sb-c3')}${hills}
      <div class="sb-top">${mark}<span>Smarter Academy</span></div>
      <div class="sb-mid">
        ${figure.replace(/\n\s*/g, '')}
        <div class="sb-say">
          <p class="sb-h"><span>Les maths,</span><span>ça se vit.</span></p>
          <ol class="sb-steps"><li>On découpe</li><li>On déplace</li><li>On construit</li><li>On trouve la règle</li></ol>
          <p class="sb-rule">a<sup>2</sup> − b<sup>2</sup> = (a + b)(a − b)</p>
          <div class="sb-vals"><p>Personne n’est nul en maths.</p><p>On apprend avec les mains.</p><p>La règle, on la trouve avant qu’on la donne.</p></div>
        </div>
      </div>
      <div class="sb-foot">${tree('sb-t1')}${tree('sb-t2')}${tree('sb-t3')}<div class="sb-road"></div>${zero}</div>
    </div>
    <!-- boot-splash:end -->`;

const html = readFileSync(FILE, 'utf8');
const re = /<!-- boot-splash:start[\s\S]*?<!-- boot-splash:end -->/;
if (!re.test(html)) throw new Error('boot-splash markers not found in apps/web/index.html');
/* Its exit, inline right after #root so it runs before any module and weighs nothing in the first JS download: the
 * screen is lifted above the app (React would wipe it at its first render), stays while a waiting screen is up
 * (`[data-boot-wait]`: the router's, the guard's, the student's), then fades — one screen from the first byte to the
 * first real page. The very first visit on a device holds it 2.4 s from the page's start so the message is read
 * (owner, 2026-12-15: « those moments are critical »); later visits and test browsers never wait; it gives up after
 * 12 s. `?ouverture` in the address keeps it until a click (to look at it). */
const exit = `<!-- boot-exit:start (scripts/brand/build-boot-splash.mjs — do not edit by hand) -->
  <script>
    (function () {
      var el = document.getElementById('sa-boot'), h = document.documentElement, root = document.getElementById('root');
      if (!el) return;
      document.body.appendChild(el);
      h.classList.add('sa-booting');
      var leave = function () { el.classList.add('sb-out'); h.classList.remove('sa-booting'); setTimeout(function () { el.remove(); }, 450); };
      if (/[?&]ouverture(=|&|$)/.test(location.search)) { el.addEventListener('click', leave); return; }
      var first = false;
      try { first = !localStorage.getItem('sa_boot_seen'); localStorage.setItem('sa_boot_seen', '1'); } catch (e) {}
      var hold = first && !navigator.webdriver ? 2400 : 0, since = performance.now();
      (function look() {
        var now = performance.now(), ready = root.childElementCount > 0 && !document.querySelector('[data-boot-wait]');
        if ((ready && now >= hold) || now - since > 12000) leave(); else setTimeout(look, 80);
      })();
    })();
  </script>
  <!-- boot-exit:end -->`;
const reExit = /<!-- boot-exit:start[\s\S]*?<!-- boot-exit:end -->/;
let next = html.replace(re, () => block);
if (reExit.test(next)) next = next.replace(reExit, () => exit);
else next = next.replace('  <script type="module" src="/src/main.jsx"></script>', () => `  ${exit}\n  <script type="module" src="/src/main.jsx"></script>`);
if (!reExit.test(next)) throw new Error('could not place the opening screen\'s exit before main.jsx in apps/web/index.html');
writeFileSync(FILE, next);
// the same screen alone, to look at without the app: it never leaves
const PREVIEW = new URL('../../docs/reports/mockups/ouverture.html', import.meta.url);
writeFileSync(PREVIEW, `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Smarter Academy — l’ouverture</title></head><body style="margin:0">${block}</body></html>`);
console.log('boot splash written:', block.length, 'characters');
