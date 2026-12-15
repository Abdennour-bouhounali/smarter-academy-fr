/* Smarter Academy — the logo animation, film « La main devient le logo » (film 2 of version 2, the owner's choice for
   the platform's loading page, 2026-12-15). One file, no library, no font, no image. Same use as smarter-logo.js:

   SmarterLogoDive.render({layout, time}) · .svg({layout, time}) · .mount(element, {…}) · .scheduleSound(audioContext, …)

   One film, 'full' (6.95 s) · layout: 'wide' (1280 × 720) or 'tall' (720 × 1280). It ends on a blue ground, the logo
   alone and the name in white; after the end, the cube goes on turning quietly (loading screen). */
const SmarterLogoDive=(()=>{
'use strict';
/* ═════════ maths and easing ═════════ */
const GY=640;                                        // the floor, in scene units
let F=null;                                          // the layout being drawn (see LAYOUTS)
const INK='#16203d',NAVY='#0b2a6f',INDIGO='#4f46e5',VIOLET='#7c5cf0',WM1='#0b1b3f';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const seg=(t,a,b)=>clamp((t-a)/(b-a));
const lerp=(a,b,k)=>a+(b-a)*k;
const lp=(p,q,k)=>[lerp(p[0],q[0],k),lerp(p[1],q[1],k)];
const soft=k=>k*k*k*(k*(6*k-15)+10);
const out=k=>1-Math.pow(1-k,3);
const out5=k=>1-Math.pow(1-k,5);
const back=(k,c=1.7)=>1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2);
const pop=(t,a,d=.45)=>{const k=seg(t,a,a+d);return k<=0?0:back(k,1.9)};
const bump=(t,a,d)=>Math.sin(Math.PI*seg(t,a,a+d));
const ring01=(t,a,d,n=2)=>{const k=seg(t,a,a+d);return k<=0||k>=1?0:Math.sin(k*Math.PI*2*n)*Math.pow(1-k,2)}; // a damped shake
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const f1=n=>(Math.round(n*10)/10).toString(),f3=n=>(+n).toFixed(3);
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const tint=(a,b,k)=>{const x=hex(a),y=hex(b);return `rgb(${x.map((v,i)=>Math.round(lerp(v,y[i],k))).join(',')})`};
const P=pts=>pts.map(p=>f1(p[0])+','+f1(p[1])).join(' ');
const poly=(pts,fill,extra='')=>`<polygon points="${P(pts)}" fill="${fill}" ${extra}/>`;
const disc=(c,r,fill,op=1)=>r<=0||op<=0?'':`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" fill="${fill}" opacity="${f3(op)}"/>`;
const sq=(cx,cy,s,rot=0)=>{const h=s/2,c=Math.cos(rot),n=Math.sin(rot);return [[-h,-h],[h,-h],[h,h],[-h,h]].map(([x,y])=>[cx+x*c-y*n,cy+x*n+y*c])};
const centre=S=>[(S[0][0]+S[2][0])/2,(S[0][1]+S[2][1])/2];
const mean=q=>[q.reduce((s,v)=>s+v[0],0)/q.length,q.reduce((s,v)=>s+v[1],0)/q.length];
/* quad → quad, best vertex pairing, so nothing twists */
function mix(A,B,k){let best=null,bd=1e18;
  for(const rev of [0,1]){const Q=rev?[B[0],B[3],B[2],B[1]]:B;
    for(let s=0;s<4;s++){let d=0;for(let i=0;i<4;i++){const q=Q[(i+s)%4];d+=(A[i][0]-q[0])**2+(A[i][1]-q[1])**2}
      if(d<bd){bd=d;best=[0,1,2,3].map(i=>Q[(i+s)%4])}}}
  return A.map((p,i)=>lp(p,best[i],k));}
/* the few signs of the formula, as outlines (Manrope ExtraBold): no font is needed */
const SIGNS={"a":["M440 -30Q324 -30 244 14Q163 59 122 134Q80 208 80 298Q80 373 103 435Q126 497 178 544Q229 592 316 624Q376 646 459 663Q542 680 647 696Q752 711 878 730L780 676Q780 772 734 817Q688 862 580 862Q520 862 455 833Q390 804 364 730L118 808Q159 942 272 1026Q385 1110 580 1110Q723 1110 834 1066Q945 1022 1002 914Q1034 854 1040 794Q1046 734 1046 660V0H808V222L842 176Q763 67 672 18Q580 -30 440 -30ZM498 184Q573 184 624 210Q676 237 706 271Q737 305 748 328Q769 372 772 430Q776 489 776 528L856 508Q735 488 660 474Q585 461 539 450Q493 439 458 426Q418 410 394 392Q369 373 358 351Q346 329 346 302Q346 265 364 238Q383 212 417 198Q451 184 498 184Z",1166],"b":["M670 -30Q509 -30 401 45Q293 120 238 249Q184 378 184 540Q184 702 238 831Q292 960 397 1035Q502 1110 656 1110Q811 1110 926 1036Q1041 962 1104 834Q1168 705 1168 540Q1168 378 1106 249Q1043 120 931 45Q819 -30 670 -30ZM138 0V1440H412V740H378V0ZM626 212Q714 212 770 256Q826 300 853 374Q880 449 880 540Q880 630 852 704Q824 779 766 824Q707 868 616 868Q531 868 478 827Q426 786 402 712Q378 638 378 540Q378 442 402 368Q426 294 480 253Q535 212 626 212Z",1248],"c":["M616 -30Q448 -30 328 45Q208 120 144 249Q80 378 80 540Q80 704 146 833Q213 962 334 1036Q455 1110 620 1110Q811 1110 940 1014Q1070 917 1106 750L834 678Q810 762 750 809Q691 856 616 856Q530 856 475 814Q420 773 394 702Q368 630 368 540Q368 399 430 312Q493 224 616 224Q708 224 756 266Q804 308 828 386L1106 328Q1060 156 932 63Q804 -30 616 -30Z",1166],"²":["M100 540V688L478 1024Q520 1062 538 1095Q556 1128 556 1156Q556 1219 519 1260Q482 1300 420 1300Q377 1300 344 1280Q311 1261 292 1228Q274 1196 276 1158H100Q100 1251 140 1318Q181 1386 254 1423Q327 1460 424 1460Q512 1460 582 1422Q651 1383 692 1314Q732 1245 732 1154Q732 1087 713 1043Q694 999 657 962Q620 925 566 878L322 662L308 700H732V540Z",832],"+":["M466 270V616H120V826H466V1170H676V826H1020V616H676V270Z",1140],"=":["M240 810V1020H1260V810ZM240 420V630H1260V420Z",1500]};
function text(x,y,s,size,o={}){const {fill=WM1,op=1,sc=1}=o;if(op<=0||sc<=0)return'';const u=size/2000;let X=-[...s].reduce((w,c)=>w+SIGNS[c][1],0)/2;
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(sc*u).toFixed(5)} ${(-sc*u).toFixed(5)})" fill="${fill}" opacity="${f3(op)}">`+[...s].map(c=>{const h=`<path transform="translate(${X} 0)" d="${SIGNS[c][0]}"/>`;X+=SIGNS[c][1];return h}).join('')+'</g>';}
/* small sparks thrown from a point; fixed seed, so every replay is identical */
function burst(t,t0,c,n,reach,cols,seed=1,dur=.6){const k=seg(t,t0,t0+dur);if(k<=0||k>=1)return'';let h='';
  for(let i=0;i<n;i++){const a=(i+hash(seed+i)*.7)/n*Math.PI*2,r=reach*(.45+.55*hash(seed*3+i))*out5(k),s=(3+4*hash(seed*7+i))*(1-k);
    h+=poly(sq(c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r+26*k*k,s*2,a+k*5),cols[i%cols.length]);}
  return h;}

/* ═════════ the mark: ring (r 60, width 22) and a cube of edge 34 at (+46.43, −48.43) ═════════ */
const OFF=[46.43,-48.43],G43=43*Math.PI/180;
const RINGD=`M${f3(60*Math.cos(-2*Math.PI/180))} ${f3(60*Math.sin(-2*Math.PI/180))}A60 60 0 1 1 ${f3(60*Math.cos(-88*Math.PI/180))} ${f3(60*Math.sin(-88*Math.PI/180))}`;
function ring(c,sc,o={}){const {rot=0,k=1,w=0}=o;if(k<=.001)return'';
  const p=(stroke,op)=>`<path d="${RINGD}" pathLength="1" fill="none" stroke="${stroke}" stroke-width="22" stroke-linecap="round" ${k<1?`stroke-dasharray="${k.toFixed(4)} 2"`:''} opacity="${f3(op)}"/>`;
  return `<g transform="translate(${c[0].toFixed(2)} ${c[1].toFixed(2)}) rotate(${f1(rot)}) scale(${sc.toFixed(4)})">${w<1?p('url(#g-ring)',1):''}${w>0?p('#fff',w):''}</g>`;}
/* a cube that can really turn: yaw in radians; every quarter turn is the logo's own view */
function cubeQ(cx,cy,u,yaw=0){const co=Math.cos(yaw),si=Math.sin(yaw);
  const pr=(x,y,z)=>{const X=x*co-y*si,Y=x*si+y*co;return [cx+(X-Y)*u*.866,cy+(X+Y)*u*.5-z*u]};
  const sides=[];for(const [nx,ny] of [[1,0],[0,1],[-1,0],[0,-1]]){const X=nx*co-ny*si,Y=nx*si+ny*co;if(X+Y<=.002)continue;
    const tx=-ny/2,ty=nx/2,a=nx/2,b=ny/2;sides.push({f:clamp((X-Y+1)/2),pts:[pr(a-tx,b-ty,-.5),pr(a+tx,b+ty,-.5),pr(a+tx,b+ty,.5),pr(a-tx,b-ty,.5)]});}
  return {sides,top:[pr(-.5,-.5,.5),pr(.5,-.5,.5),pr(.5,.5,.5),pr(-.5,.5,.5)]};}
function cube(cx,cy,u,yaw=0,w=0){const q=cubeQ(cx,cy,u,yaw);let h='';
  for(const s of q.sides){const base=tint(NAVY,INDIGO,s.f),c=base.match(/\d+/g).map(Number),l=hex(s.f>.5?'#d6dcfa':'#a6b2ea');
    const col=`rgb(${c.map((v,i)=>Math.round(lerp(v,l[i],w))).join(',')})`;h+=poly(s.pts,col,`stroke="${col}" stroke-width=".6"`);}
  return h+poly(q.top,'url(#g-top)')+(w>0?poly(q.top,'#fff',`opacity="${f3(w)}"`):'');}
/* the whole mark, turning as one piece while the cube stays upright in the opening */
function mark(c,sc,o={}){const {rot=0,yaw=0,w=0,k=1,cs=1}=o,a=rot*Math.PI/180,x=OFF[0]*sc,y=OFF[1]*sc;
  return ring(c,sc,{rot,k,w})+cube(c[0]+x*Math.cos(a)-y*Math.sin(a),c[1]+x*Math.sin(a)+y*Math.cos(a),34*sc*cs,yaw,w);}
/* the name, letter by letter (Manrope outlines) */
const letters=d=>d.split(/Z (?=M)/).map((s,i,a)=>i<a.length-1?s+'Z':s);
const GL=[...letters("M19.152 0.84Q14.672 0.84 11.074 -0.742Q7.476 -2.324 5.166 -5.278Q2.856 -8.232 2.24 -12.32L10.192 -13.496Q11.032 -10.024000000000001 13.664 -8.148Q16.296 -6.272 19.656 -6.272Q21.532 -6.272 23.296 -6.86Q25.060000000000002 -7.448 26.194000000000003 -8.596Q27.328 -9.744 27.328 -11.424Q27.328 -12.040000000000001 27.146 -12.614Q26.964000000000002 -13.188 26.544 -13.692Q26.124 -14.196 25.354 -14.644Q24.584 -15.092 23.408 -15.456L12.936 -18.536Q11.76 -18.872 10.206 -19.488Q8.652000000000001 -20.104 7.196000000000001 -21.252000000000002Q5.74 -22.400000000000002 4.774 -24.29Q3.8080000000000003 -26.18 3.8080000000000003 -29.064Q3.8080000000000003 -33.124 5.852 -35.812Q7.896 -38.5 11.312 -39.816Q14.728 -41.132 18.872 -41.104Q23.044 -41.048 26.32 -39.676Q29.596 -38.304 31.808 -35.686Q34.02 -33.068 35.0 -29.288L26.768 -27.888Q26.32 -29.848 25.116 -31.192Q23.912 -32.536 22.246000000000002 -33.236000000000004Q20.580000000000002 -33.936 18.76 -33.992Q16.968 -34.048 15.386 -33.502Q13.804 -32.956 12.81 -31.92Q11.816 -30.884 11.816 -29.456Q11.816 -28.14 12.628 -27.314Q13.44 -26.488 14.672 -25.984Q15.904 -25.48 17.192 -25.144000000000002L24.192 -23.240000000000002Q25.76 -22.82 27.664 -22.134Q29.568 -21.448 31.317999999999998 -20.23Q33.068 -19.012 34.202 -17.024Q35.336 -15.036 35.336 -11.984Q35.336 -8.736 33.977999999999994 -6.314Q32.62 -3.892 30.323999999999998 -2.31Q28.028000000000002 -0.728 25.130000000000003 0.055999999999999994Q22.232 0.84 19.152 0.84Z M76.49600000000001 0.0V-17.864Q76.49600000000001 -20.86 75.08200000000001 -22.526Q73.668 -24.192 71.176 -24.192Q69.58000000000001 -24.192 68.40400000000001 -23.450000000000003Q67.22800000000001 -22.708000000000002 66.57000000000001 -21.378Q65.912 -20.048000000000002 65.912 -18.312L62.72 -20.44Q62.72 -23.548000000000002 64.19 -25.928Q65.66 -28.308 68.138 -29.637999999999998Q70.616 -30.968 73.64 -30.968Q78.82 -30.968 81.466 -27.902Q84.112 -24.836000000000002 84.112 -19.88V0.0ZM40.04 0.0V-30.240000000000002H46.760000000000005V-20.216H47.712V0.0ZM58.29600000000001 0.0V-17.864Q58.29600000000001 -20.86 56.882000000000005 -22.526Q55.468 -24.192 52.976 -24.192Q50.596000000000004 -24.192 49.154 -22.554000000000002Q47.712 -20.916 47.712 -18.312L44.52 -20.552Q44.52 -23.52 46.004000000000005 -25.872Q47.488 -28.224 49.994 -29.596Q52.5 -30.968 55.608000000000004 -30.968Q59.164 -30.968 61.446 -29.456Q63.728 -27.944 64.82000000000001 -25.424Q65.912 -22.904 65.912 -19.88V0.0Z M98.392 0.84Q95.144 0.84 92.89 -0.4060000000000001Q90.636 -1.6520000000000001 89.47399999999999 -3.738Q88.312 -5.824 88.312 -8.344Q88.312 -10.444 88.956 -12.18Q89.60000000000001 -13.916 91.042 -15.246Q92.48400000000001 -16.576 94.92 -17.472Q96.60000000000001 -18.088 98.924 -18.564Q101.248 -19.04 104.188 -19.474Q107.128 -19.908 110.656 -20.44L107.912 -18.928Q107.912 -21.616 106.624 -22.875999999999998Q105.336 -24.136 102.31200000000001 -24.136Q100.632 -24.136 98.81200000000001 -23.323999999999998Q96.992 -22.512 96.26400000000001 -20.44L89.376 -22.624Q90.524 -26.376 93.688 -28.728Q96.852 -31.080000000000002 102.31200000000001 -31.080000000000002Q106.316 -31.080000000000002 109.424 -29.848Q112.53200000000001 -28.616 114.128 -25.592000000000002Q115.024 -23.912 115.19200000000001 -22.232Q115.36 -20.552 115.36 -18.48V0.0H108.696V-6.216L109.648 -4.928Q107.436 -1.8760000000000001 104.87400000000001 -0.518Q102.31200000000001 0.84 98.392 0.84ZM100.016 -5.152Q102.116 -5.152 103.55799999999999 -5.894Q105.0 -6.636 105.854 -7.588000000000001Q106.708 -8.540000000000001 107.016 -9.184000000000001Q107.604 -10.416 107.702 -12.054Q107.80000000000001 -13.692 107.80000000000001 -14.784L110.04 -14.224Q106.652 -13.664 104.55199999999999 -13.286Q102.452 -12.908 101.164 -12.6Q99.876 -12.292 98.896 -11.928Q97.77600000000001 -11.48 97.09 -10.962Q96.404 -10.444 96.082 -9.828Q95.76 -9.212 95.76 -8.456Q95.76 -7.42 96.278 -6.678Q96.796 -5.936 97.748 -5.5440000000000005Q98.7 -5.152 100.016 -5.152Z M121.24000000000001 0.0V-30.240000000000002H127.96000000000001V-22.848L127.23200000000001 -23.8Q127.82000000000001 -25.368000000000002 128.8 -26.656Q129.78 -27.944 131.208 -28.784Q132.3 -29.456 133.58800000000002 -29.834Q134.876 -30.212 136.248 -30.310000000000002Q137.62 -30.408 138.99200000000002 -30.240000000000002V-23.128Q137.732 -23.52 136.066 -23.394Q134.4 -23.268 133.056 -22.624Q131.71200000000002 -22.008 130.788 -20.986Q129.864 -19.964000000000002 129.388 -18.578000000000003Q128.912 -17.192 128.912 -15.456V0.0Z M161.056 0.0Q157.92000000000002 0.588 154.91000000000003 0.518Q151.9 0.448 149.534 -0.546Q147.168 -1.54 145.936 -3.7520000000000002Q144.81600000000003 -5.824 144.76000000000002 -7.966Q144.704 -10.108 144.704 -12.824V-38.64H152.32000000000002V-13.272Q152.32000000000002 -11.508000000000001 152.36200000000002 -10.094000000000001Q152.40400000000002 -8.68 152.936 -7.84Q153.94400000000002 -6.244 156.156 -6.104Q158.36800000000002 -5.964 161.056 -6.328ZM139.55200000000002 -24.36V-30.240000000000002H161.056V-24.36Z M180.43200000000002 0.84Q175.78400000000002 0.84 172.24200000000002 -1.1620000000000001Q168.70000000000002 -3.164 166.69800000000004 -6.678Q164.69600000000003 -10.192 164.69600000000003 -14.728Q164.69600000000003 -19.684 166.656 -23.352Q168.616 -27.02 172.06 -29.05Q175.50400000000002 -31.080000000000002 179.984 -31.080000000000002Q184.74400000000003 -31.080000000000002 188.07600000000002 -28.840000000000003Q191.40800000000002 -26.6 193.00400000000002 -22.54Q194.60000000000002 -18.48 194.12400000000002 -12.992H186.592V-15.792Q186.592 -20.412 185.122 -22.442Q183.65200000000002 -24.472 180.32000000000002 -24.472Q176.42800000000003 -24.472 174.59400000000002 -22.106Q172.76000000000002 -19.740000000000002 172.76000000000002 -15.120000000000001Q172.76000000000002 -10.892 174.59400000000002 -8.582Q176.42800000000003 -6.272 179.984 -6.272Q182.22400000000002 -6.272 183.82000000000002 -7.252Q185.41600000000003 -8.232 186.25600000000003 -10.08L193.872 -7.896Q192.16400000000002 -3.7520000000000002 188.48200000000003 -1.4560000000000002Q184.8 0.84 180.43200000000002 0.84ZM170.40800000000002 -12.992V-18.648H190.45600000000002V-12.992Z M199.024 0.0V-30.240000000000002H205.74400000000003V-22.848L205.01600000000002 -23.8Q205.604 -25.368000000000002 206.584 -26.656Q207.56400000000002 -27.944 208.99200000000002 -28.784Q210.084 -29.456 211.372 -29.834Q212.66000000000003 -30.212 214.03200000000004 -30.310000000000002Q215.40400000000002 -30.408 216.776 -30.240000000000002V-23.128Q215.51600000000002 -23.52 213.85000000000002 -23.394Q212.18400000000003 -23.268 210.84 -22.624Q209.496 -22.008 208.572 -20.986Q207.64800000000002 -19.964000000000002 207.17200000000003 -18.578000000000003Q206.69600000000003 -17.192 206.69600000000003 -15.456V0.0Z").map(d=>[d,0]),...letters("M234.97600000000003 0.0 248.47200000000004 -40.32H255.41600000000003L268.91200000000003 0.0H263.732L251.104 -37.408H252.67200000000003L240.15600000000003 0.0ZM241.47200000000004 -9.436V-14.112H262.41600000000005V-9.436Z M285.29200000000003 0.84Q280.686 0.84 277.48 -1.2180000000000002Q274.274 -3.2760000000000002 272.594 -6.881Q270.914 -10.486 270.872 -15.120000000000001Q270.914 -19.838 272.63599999999997 -23.436Q274.358 -27.034 277.578 -29.057000000000002Q280.798 -31.080000000000002 285.348 -31.080000000000002Q290.122 -31.080000000000002 293.58000000000004 -28.728Q297.038 -26.376 298.228 -22.288L293.3 -20.804000000000002Q292.334 -23.436 290.192 -24.892Q288.05 -26.348 285.29200000000003 -26.348Q282.184 -26.348 280.168 -24.906Q278.152 -23.464000000000002 277.172 -20.93Q276.192 -18.396 276.164 -15.120000000000001Q276.206 -10.066 278.495 -6.979Q280.784 -3.892 285.29200000000003 -3.892Q288.246 -3.892 290.206 -5.25Q292.166 -6.6080000000000005 293.188 -9.184000000000001L298.228 -7.868Q296.646 -3.64 293.314 -1.4000000000000001Q289.982 0.84 285.29200000000003 0.84Z M311.16400000000004 0.84Q307.776 0.84 305.487 -0.3990000000000001Q303.19800000000004 -1.6380000000000001 302.043 -3.689Q300.88800000000003 -5.74 300.88800000000003 -8.176Q300.88800000000003 -10.556000000000001 301.79100000000005 -12.299Q302.694 -14.042 304.353 -15.210999999999999Q306.012 -16.38 308.30800000000005 -17.052Q310.464 -17.626 313.131 -18.067Q315.798 -18.508 318.54200000000003 -18.865000000000002Q321.286 -19.222 323.68 -19.572L321.88800000000003 -18.536Q321.958 -22.554000000000002 320.271 -24.493000000000002Q318.584 -26.432000000000002 314.44 -26.432000000000002Q311.696 -26.432000000000002 309.63100000000003 -25.179000000000002Q307.56600000000003 -23.926000000000002 306.74 -21.14L302.00800000000004 -22.568Q303.086 -26.544 306.22900000000004 -28.812Q309.372 -31.080000000000002 314.49600000000004 -31.080000000000002Q318.598 -31.080000000000002 321.552 -29.61Q324.50600000000003 -28.14 325.80800000000005 -25.172Q326.452 -23.772000000000002 326.62 -22.134Q326.788 -20.496 326.788 -18.704V0.0H322.36400000000003V-7.252L323.40000000000003 -6.58Q321.692 -2.898 318.619 -1.0290000000000001Q315.54600000000005 0.84 311.16400000000004 0.84ZM311.92 -3.332Q314.608 -3.332 316.582 -4.291Q318.55600000000004 -5.25 319.76 -6.839Q320.964 -8.428 321.32800000000003 -10.304Q321.73400000000004 -11.704 321.783 -13.419Q321.83200000000005 -15.134 321.83200000000005 -16.072L323.56800000000004 -15.316Q321.132 -14.966000000000001 318.773 -14.658000000000001Q316.41400000000004 -14.35 314.314 -14.007Q312.214 -13.664 310.548 -13.188Q309.302 -12.796000000000001 308.231 -12.173000000000002Q307.16 -11.55 306.50200000000007 -10.584Q305.84400000000005 -9.618 305.84400000000005 -8.204Q305.84400000000005 -6.958 306.46700000000004 -5.845000000000001Q307.09000000000003 -4.732 308.427 -4.032Q309.764 -3.332 311.92 -3.332Z M344.54 0.84Q340.31200000000007 0.84 337.28100000000006 -1.2670000000000001Q334.25000000000006 -3.374 332.619 -6.993Q330.98800000000006 -10.612 330.98800000000006 -15.148Q330.98800000000006 -19.684 332.619 -23.289Q334.25000000000006 -26.894000000000002 337.28100000000006 -28.987000000000002Q340.31200000000007 -31.080000000000002 344.51200000000006 -31.080000000000002Q348.78200000000004 -31.080000000000002 351.701 -29.001Q354.62000000000006 -26.922 356.11800000000005 -23.317Q357.61600000000004 -19.712 357.61600000000004 -15.148Q357.61600000000004 -10.626 356.11800000000005 -7.007Q354.62000000000006 -3.388 351.7080000000001 -1.274Q348.79600000000005 0.84 344.54 0.84ZM345.15600000000006 -3.724Q348.208 -3.724 350.168 -5.194Q352.12800000000004 -6.664 353.06600000000003 -9.247Q354.004 -11.83 354.004 -15.148Q354.004 -18.494 353.059 -21.063000000000002Q352.11400000000003 -23.632 350.182 -25.074Q348.25000000000006 -26.516000000000002 345.29600000000005 -26.516000000000002Q342.21600000000007 -26.516000000000002 340.21400000000006 -25.004Q338.21200000000005 -23.492 337.24600000000004 -20.916Q336.28000000000003 -18.34 336.28000000000003 -15.148Q336.28000000000003 -11.928 337.26000000000005 -9.338000000000001Q338.24000000000007 -6.748 340.20700000000005 -5.236000000000001Q342.17400000000004 -3.724 345.15600000000006 -3.724ZM354.004 0.0V-22.26H353.4440000000001V-40.32H358.4560000000001V0.0Z M378.00000000000006 0.84Q373.53400000000005 0.84 370.21600000000007 -1.127Q366.8980000000001 -3.094 365.0570000000001 -6.643Q363.21600000000007 -10.192 363.21600000000007 -14.924Q363.21600000000007 -19.88 365.02900000000005 -23.506Q366.84200000000004 -27.132 370.11100000000005 -29.106Q373.38000000000005 -31.080000000000002 377.77600000000007 -31.080000000000002Q382.3260000000001 -31.080000000000002 385.53200000000004 -28.98Q388.73800000000006 -26.88 390.355 -22.988Q391.97200000000004 -19.096 391.73400000000004 -13.72H386.7080000000001V-15.512Q386.6240000000001 -21.084 384.44000000000005 -23.842Q382.2560000000001 -26.6 377.9440000000001 -26.6Q373.31000000000006 -26.6 370.90900000000005 -23.632Q368.50800000000004 -20.664 368.50800000000004 -15.120000000000001Q368.50800000000004 -9.772 370.90900000000005 -6.832Q373.31000000000006 -3.892 377.77600000000007 -3.892Q380.77200000000005 -3.892 382.98400000000004 -5.264Q385.196 -6.636 386.4560000000001 -9.212L391.244 -7.5600000000000005Q389.46600000000007 -3.556 385.93100000000004 -1.358Q382.3960000000001 0.84 378.00000000000006 0.84ZM366.82800000000003 -13.72V-17.724H389.1720000000001V-13.72Z M432.71200000000005 0.0 432.74000000000007 -19.348Q432.74000000000007 -22.736 430.927 -24.654Q429.11400000000003 -26.572 426.2440000000001 -26.572Q424.55000000000007 -26.572 423.0450000000001 -25.795Q421.5400000000001 -25.018 420.5880000000001 -23.387Q419.6360000000001 -21.756 419.6360000000001 -19.208000000000002L417.0040000000001 -20.272000000000002Q416.9340000000001 -23.492 418.32000000000005 -25.914Q419.7060000000001 -28.336000000000002 422.1210000000001 -29.68Q424.53600000000006 -31.024 427.56000000000006 -31.024Q432.2920000000001 -31.024 435.00800000000004 -28.147Q437.72400000000005 -25.27 437.72400000000005 -20.44L437.6960000000001 0.0ZM396.53600000000006 0.0V-30.240000000000002H400.98800000000006V-22.148H401.54800000000006V0.0ZM414.65200000000004 0.0 414.68000000000006 -19.152Q414.68000000000006 -22.61 412.88800000000003 -24.591Q411.09600000000006 -26.572 408.12800000000004 -26.572Q405.1740000000001 -26.572 403.3610000000001 -24.549Q401.54800000000006 -22.526 401.54800000000006 -19.208000000000002L398.91600000000005 -20.776Q398.91600000000005 -23.716 400.31600000000003 -26.033Q401.71600000000007 -28.35 404.124 -29.687Q406.53200000000004 -31.024 409.58400000000006 -31.024Q412.6360000000001 -31.024 414.89700000000005 -29.729Q417.1580000000001 -28.434 418.39700000000005 -26.04Q419.6360000000001 -23.646 419.6360000000001 -20.356L419.60800000000006 0.0Z M447.8040000000001 13.44 453.65600000000006 -2.464 453.74000000000007 2.24 440.52400000000006 -30.240000000000002H445.7600000000001L456.12000000000006 -4.116H454.3280000000001L464.0440000000001 -30.240000000000002H469.1120000000001L452.6480000000001 13.44Z").map(d=>[d,1])];
function name(t,t0,c1,c2){if(t<=t0)return'';const [x,y,k0]=F.name;
  return `<g transform="translate(${x} ${y}) scale(${k0}) translate(20.1 0)">`+GL.map(([d,b],i)=>{const k=seg(t,t0+i*.028,t0+i*.028+.42);
    return k<=0?'':`<path d="${d}" fill="${b?c2:c1}" transform="translate(0 ${f1(34*(1-back(k,1.6)))})" opacity="${f3(clamp(k*2.6))}"/>`}).join('')+'</g>';}

/* ═════════ Zéro ═════════
   origin at the feet. hl / hr: where the hands want to be, in scene coordinates. Arm and hand are one stroke. */
const ZH=13,ZS=1.35;
const zpt=(z,lx,ly)=>[z.x+lx*ZS*(z.face||1),z.y+ly*ZS];
function zero(z){const s=ZS,face=z.face||1,up=z.up||0,q=z.squash||0,sy=1-q*.13,sx=1+q*.07,HR=ZH,limb=z.limb||'url(#g-hand)';
  const L=w=>w?[(w[0]-z.x)/(s*face*sx),(w[1]-(z.y-up))/(s*sy)]:null;
  const arm=(sh,hand,bend,ang)=>{let dx=hand[0]-sh[0],dy=hand[1]-sh[1];const d=Math.hypot(dx,dy)||1,m=z.reach||58;
    if(d>m){dx*=m/d;dy*=m/d}const hx=sh[0]+dx,hy=sh[1]+dy,ux=dx/d,uy=dy/d;
    const qx=sh[0]+dx/2-uy*bend,qy=sh[1]+dy/2+ux*bend,a=ang==null?Math.atan2(dy,dx):ang*Math.PI/180;
    const e=[[hx+HR*Math.cos(a+G43),hy+HR*Math.sin(a+G43)],[hx+HR*Math.cos(a-G43),hy+HR*Math.sin(a-G43)]];
    return `<path d="M${sh[0]} ${sh[1]}Q${f1(qx)} ${f1(qy)} ${f1(hx-ux*HR)} ${f1(hy-uy*HR)}M${e[0][0].toFixed(2)} ${e[0][1].toFixed(2)}A${HR} ${HR} 0 1 1 ${e[1][0].toFixed(2)} ${e[1][1].toFixed(2)}" fill="none" stroke="${limb}" stroke-width="${f3(HR*22/60)}" stroke-linecap="round" stroke-linejoin="round"/>`};
  const leg=(fx,lift)=>{const fy=-8-lift,kx=fx/2+(lift>0?5:0),ky=-28-lift*.6,d=`M0 -48L${f1(kx)} ${f1(ky)}L${f1(fx)} ${f1(fy)}`;
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M${f1(fx-8)} ${f1(fy+8)}v-3a7 7 0 0 1 7-7h6a11 10 0 0 1 11 10z" fill="url(#g-hand)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`};
  const tk=clamp(up/26),legs=leg(-8-5*tk,9*tk)+leg(8-2*tk,14*tk);
  const breath=Math.sin((z.t||0)*3.2)*.9;
  const hl=L(z.hl)||[-24,-58+breath],hr=L(z.hr)||[34,-54+breath];
  const ez=z.t>3.74&&z.t<4?soft(seg(z.t,3.72,4)):1,tilt=(z.tilt||0)*ez,lx=clamp(z.lx||0,-1,1)*4*ez,ly=clamp(z.ly||0,-1,1)*4*ez,lag=z.lag||0;
  const eye=x=>z.happy?`<path d="M${x-6} -129q6-8.5 12 0" fill="none" stroke="#6ff0ff" stroke-width="3.2" stroke-linecap="round"/>`:z.blink?`<path d="M${x-5} -131q5 4 10 0" fill="none" stroke="#6ff0ff" stroke-width="2.8" stroke-linecap="round"/>`:
    `<ellipse cx="${x}" cy="-132" rx="9.5" ry="12" fill="#6ff0ff" opacity=".16"/><ellipse cx="${x}" cy="-132" rx="5.6" ry="8.2" fill="#6ff0ff"/><circle cx="${x+1.8}" cy="-135.4" r="2" fill="#fff"/>`;
  const mouth=z.wow?`<ellipse cx="18" cy="-115.5" rx="5.4" ry="5" fill="#6ff0ff"/>`:`<path d="M8.5 -119.5q9.5 8 19 0" fill="none" stroke="#6ff0ff" stroke-width="2.8" stroke-linecap="round"/>`;
  return `<ellipse cx="${f1(z.x+3*face)}" cy="${f1(z.y+3)}" rx="${f1((46-up*.22)*(1+q*.1))}" ry="${f1(7-up*.04)}" fill="${INK}" opacity="${f3(.13-up*.0012)}"/>`+
   `<g transform="translate(${f1(z.x)} ${f1(z.y-up)}) scale(${(s*face*sx).toFixed(4)} ${(s*sy).toFixed(4)})">`+arm([4,-86],hl,-7,z.hlA)+legs+
   `<g transform="translate(0 ${f1(breath*.6)})"><rect x="-6" y="-106" width="20" height="12" rx="4" fill="${INK}"/><rect x="-23" y="-99" width="50" height="53" rx="23" fill="url(#g-body)" stroke="${INK}" stroke-width="3.6"/><path d="M-14 -82q2-10 12-12" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="4" cy="-71" rx="7.6" ry="9.8" fill="none" stroke="url(#g-top)" stroke-width="4.8"/></g>`+
   arm([8,-86],hr,7,z.hrA)+
   `<g transform="translate(0 ${f1(breath)}) rotate(${f1(tilt)} 8 -104)"><g transform="rotate(${f1(lag)} 2 -160)"><path d="M2 -160q-6-10-2-20" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><circle cx="0" cy="-184" r="11" fill="#ffd25e" opacity=".28"/><circle cx="0" cy="-184" r="6.6" fill="#ffd25e" stroke="${INK}" stroke-width="2.8"/><circle cx="-2" cy="-186" r="1.8" fill="#fff"/></g>`+
   `<rect x="-39" y="-144" width="12" height="22" rx="6" fill="url(#g-top)" stroke="${INK}" stroke-width="2.8"/><rect x="43" y="-144" width="12" height="22" rx="6" fill="url(#g-top)" stroke="${INK}" stroke-width="2.8"/>`+
   `<ellipse cx="8" cy="-133" rx="41" ry="33" fill="url(#g-body)" stroke="${INK}" stroke-width="3.6"/><path d="M-21 -150q10-13 28-13" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>`+
   `<rect x="-14" y="-153" width="62" height="44" rx="20" fill="url(#g-visor)"/><path d="M-6 -141q5-7 15-7" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>`+
   `<g transform="translate(${f1(lx)} ${f1(ly)})">${eye(8)}${eye(28)}${mouth}<ellipse cx="-1.5" cy="-121" rx="3.6" ry="2.2" fill="#ff8fc4" opacity=".7"/><ellipse cx="37.5" cy="-121" rx="3.6" ry="2.2" fill="#ff8fc4" opacity=".7"/></g></g></g>`;}
function lookAt(z,p){const e=zpt(z,18,-131);z.lx=(p[0]-e[0])/260;z.ly=(p[1]-e[1])/200;z.tilt=clamp((p[1]-e[1])/45,-7,6)}

/* ═════════ the set ═════════ */
/* sky and floor run far past the frame, so that any screen shape is filled */
const backdrop=t=>{const [a,b]=F.blobs;return `<rect x="-3000" y="-3000" width="8000" height="8000" fill="url(#g-sky)"/><circle cx="${f1(a[0]+t*7)}" cy="${a[1]}" r="${a[2]}" fill="url(#g-blob1)"/><circle cx="${f1(b[0]-t*8)}" cy="${b[1]}" r="${b[2]}" fill="url(#g-blob2)"/>`};
const floor=(g=1)=>`<rect x="-2000" y="-2000" width="5000" height="${GY+2000}" fill="url(#g-grid)" opacity="${f3(g)}"/><path d="M-2000 ${GY}H3000V3500H-2000Z" fill="#fff" opacity=".78"/><path d="M-2000 ${GY}H3000" stroke="${INK}" stroke-opacity=".13" stroke-width="3"/>`;

/* ═════════ the demonstration: the cutting proof (Perigal) on a 3-4-5 triangle ═════════ */
const U=46,O=[540,GY-4*U];
const TA=sq(O[0]-1.5*U,O[1]-1.5*U,3*U),TB=sq(O[0]+2*U,O[1]+2*U,4*U),TC=sq(O[0]+3.5*U,O[1]-3.5*U,5*U,Math.atan2(3,4));
const TRI=[O,[O[0]+4*U,O[1]],[O[0],O[1]-3*U]],ZX=O[0]-3*U-72;
const PER=(()=>{const d=[.8,.6],n=[.6,-.8],M=centre(TB),c=5*U,A=TRI[1],B=TRI[2],up=p=>[p[0]+n[0]*c,p[1]+n[1]*c];
  const K={'1,1':B,'-1,1':A,'-1,-1':up(A),'1,-1':up(B)};
  return {M,d,n,h:c/2,to:centre(TC),pieces:[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>{const a=[d[0]*i,d[1]*i],b=[n[0]*j,n[1]*j];
    const cor=TB.find(p=>(p[0]-M[0])*a[0]+(p[1]-M[1])*a[1]>0&&(p[0]-M[0])*b[0]+(p[1]-M[1])*b[1]>0),k=K[i+','+j];
    return {pts:[M,[M[0]+a[0]*c/2,M[1]+a[1]*c/2],cor,[M[0]+b[0]*c/2,M[1]+b[1]*c/2]],mv:[k[0]-M[0],k[1]-M[1]]}})}})();
const SHADE=['#5a50ee','#6d60f2','#4238cf','#8378f7'];
const TP=i=>1.2+i*.25,DP=.6,TPUSH=2.42,TFULL=2.98,TFOLD=3.6;   // pieces, push, full, fold
const rimC=`stroke="#fff" stroke-width="2.2" stroke-linejoin="round"`;
/* a piece of coloured card: it casts a shadow that grows when it is lifted */
const card=(pts,fill,lift,extra='',op=1)=>(lift>.5?poly(pts.map(p=>[p[0]+lift*.35,p[1]+lift*1.0+3]),INK,`opacity="${f3(.10*op)}"`)+poly(pts.map(p=>[p[0]+lift*.2,p[1]+lift*.6+2]),INK,`opacity="${f3(.09*op)}"`):'')+poly(pts,fill,extra+(op<1?` opacity="${f3(op)}"`:''));
/* the cutting spark: from his hand, down the first cut, round, down the second, back to his hand */
function spark(t,z){const {M,d,n,h}=PER,hand=zpt(z,64,-92),p0=[M[0]-d[0]*h,M[1]-d[1]*h],p1=[M[0]+d[0]*h,M[1]+d[1]*h],q0=[M[0]+n[0]*h,M[1]+n[1]*h],q1=[M[0]-n[0]*h,M[1]-n[1]*h];
  const arc=(a,b,k,v)=>{const p=lp(a,b,k),s=Math.sin(Math.PI*k);return [p[0]+v[0]*s,p[1]+v[1]*s]};
  if(t<.3)return arc(hand,p0,seg(t,.12,.3),[0,-34]);
  if(t<.6)return lp(p0,p1,seg(t,.3,.6));
  if(t<.74)return arc(p1,q0,seg(t,.6,.74),[46,0]);
  if(t<1.02)return lp(q0,q1,seg(t,.74,1.02));
  return arc(q1,hand,seg(t,1.02,1.22),[-10,26]);}

/* draws the proof at time t, poses Zéro, returns the picture */
function proofRaw(id,t,z){const {M,d,n,h:hc}=PER;let h='',aim=null,lead=null,aimW=0,aimS=[0,0];
  if(t<TFOLD){
   const full=soft(seg(t,TFULL+.04,TFULL+.44)),am=out(seg(t,TPUSH,TFULL)),shake=ring01(t,TFULL,.4,2)*5;
   const spread=back(seg(t,1.0,1.18))*8;
   const ghost=(S,col,op)=>op<=0?'':poly(S,col,`fill-opacity="${f3(.12*op)}" stroke="${col}" stroke-opacity="${f3(.45*op)}" stroke-width="2" stroke-dasharray="7 6"`);
   h+=`<g transform="translate(${f1(shake)} ${f1(-shake*.6)})">`;
   h+=`<polygon points="${P(TC)}" fill="#fff" fill-opacity=".85" stroke="url(#g-top)" stroke-width="4.5" stroke-linejoin="round"/>`;
   h+=ghost(TB,INDIGO,seg(t,1.0,1.2))+ghost(TA,NAVY,seg(t,TPUSH,TPUSH+.15));
   h+=poly(TRI,'#fff',`stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"`)+`<path d="M${O[0]+16} ${O[1]}v-16h-16" fill="none" stroke="${INK}" stroke-width="2.6"/>`;
   /* b², whole, then in four */
   const list=PER.pieces.map((p,i)=>{const r=seg(t,TP(i),TP(i)+DP),k=soft(r),g=mean(p.pts),l=Math.hypot(g[0]-M[0],g[1]-M[1]),s=spread*(1-k),lift=Math.sin(Math.PI*k)*40;
     const pts=p.pts.map(q=>[q[0]+p.mv[0]*k+(g[0]-M[0])/l*s,q[1]+p.mv[1]*k+(g[1]-M[1])/l*s-lift]),m=mean(pts),gr=1+.045*Math.sin(Math.PI*k);
     return {i,r,lift,m,pts:pts.map(q=>[m[0]+(q[0]-m[0])*gr,m[1]+(q[1]-m[1])*gr])}}).sort((a,b)=>(a.r>0&&a.r<1)-(b.r>0&&b.r<1)||a.i-b.i);
   if(t<1.0)h+=poly(TB,INDIGO);
   else for(const p of list){const cut=true;h+=card(p.pts,cut?SHADE[p.i]:INDIGO,p.lift,cut?rimC:`stroke="${INDIGO}" stroke-width="1"`);
     const sn=p.r>=1?bump(t,TP(p.i)+DP,.28):0;if(sn>0)h+=poly(p.pts,'#fff',`opacity="${f3(sn*.5)}"`);
     if(p.r>0&&p.r<1){const w=Math.sin(Math.PI*p.r)+1e-4;aimW+=w;aimS=[aimS[0]+p.m[0]*w,aimS[1]+p.m[1]*w]}}
   if(aimW)aim=[aimS[0]/aimW,aimS[1]/aimW];
   /* the two cuts and their spark */
   for(const [v,a,b] of [[d,.3,.6],[[-n[0],-n[1]],.74,1.02]]){const k=seg(t,a,b);if(k>0&&t<1.06){const p0=[M[0]-v[0]*hc,M[1]-v[1]*hc],p1=lp(p0,[M[0]+v[0]*hc,M[1]+v[1]*hc],k);
     h+=`<path d="M${f1(p0[0])} ${f1(p0[1])}L${f1(p1[0])} ${f1(p1[1])}" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>`}}
   /* a²: he pushes it into the hole */
   const c0=centre(TA),c=lp(c0,PER.to,am),press=bump(t,TPUSH-.1,.16),la=Math.sin(Math.PI*am)*34;
   const A2=sq(c[0]+press*3,c[1]-la,3*U*(1+.04*Math.sin(Math.PI*am)));
   h+=card(A2,NAVY,la,am>0?rimC:'');
   if(am>0&&am<1)aim=c;
   /* c² is full: the light crosses it and the seams disappear */
   if(full>0){const e=k=>[lp(TC[0],TC[1],k),lp(TC[3],TC[2],k)],[p,q]=e(full),[p2,q2]=e(clamp(full-.16));
     h+=poly([TC[0],p,q,TC[3]],'url(#g-top)');if(full<1)h+=poly([p2,p,q,q2],'#fff','opacity=".75"');
     }
   h+='</g>';
   const fl=seg(t,TFULL,TFULL+.55);if(fl>0&&fl<1)h+=disc(PER.to,110+300*out(fl),'url(#g-glow)',(1-fl)*.55);
   h+=burst(t,TFULL,PER.to,22,250,['#22d3ee','#8b5cf6','#4f46e5','#ffd25e'],5,.7)+burst(t,1.02,M,12,130,['#8378f7','#4f46e5','#ffd25e'],9,.45);
   if(t>.12&&t<1.22){for(let i=9;i>0;i--){const p=spark(Math.max(.12,t-i*.011),z);h+=disc(p,9-i*.75,'#ffd25e',.45*(1-i/10))}
     const p=spark(t,z);lead=p;h+=disc(p,34,'url(#g-glow)',.95)+`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="8" fill="#ffd25e" stroke="${INK}" stroke-width="2.6"/>`;}
  }
  else if(t<TFOLD+.35){const g=1-soft(seg(t,TFOLD,TFOLD+.35)),gh=(S,col)=>poly(S,col,`fill-opacity=".12" stroke="${col}" stroke-opacity=".45" stroke-width="2" stroke-dasharray="7 6"`);
   h+=`<g opacity="${f3(g)}">${gh(TB,INDIGO)}${gh(TA,NAVY)}${poly(TC,'none','stroke="url(#g-top)" stroke-width="4.5" stroke-linejoin="round"')}${poly(TRI,'#fff',`stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"`)}<path d="M${O[0]+16} ${O[1]}v-16h-16" fill="none" stroke="${INK}" stroke-width="2.6"/></g>`;}
  /* a², b², c² leave their squares and become the formula */
  const {at:[FX,FY],k:fk,bow}=F.formula,fo=1-seg(t,4.05,4.4);
  const lab=(s,from,dx,col,t0,[bx,by])=>{const k=soft(seg(t,t0,t0+.5)),p=lp(from,[FX+dx*fk,FY],k),b=Math.sin(Math.PI*k);return text(p[0]+b*bx,p[1]+b*by,s,lerp(34,62*fk,k),{fill:col,op:fo})};
  h+=lab('a²',[TA[0][0]-30,TA[0][1]+30],-131,NAVY,3.0,bow[0])+lab('b²',[TB[1][0]+34,centre(TB)[1]+12],-1,INDIGO,3.05,bow[1])+lab('c²',[TC[1][0]+26,TC[1][1]-14],131,VIOLET,3.1,bow[2])+
     text(FX-66*fk,FY-2,'+',54*fk,{sc:pop(t,3.36,.35),op:fo})+text(FX+65*fk,FY-2,'=',54*fk,{sc:pop(t,3.42,.35),op:fo});
  /* Zéro at work */
  const tgt=lead||aim;
  if(tgt){lookAt(z,tgt);z.hr=tgt}
  if(t>=TPUSH-.26&&t<TFULL+.02){ // crouch, then jump and push a² with both hands
    z.squash=bump(t,TPUSH-.26,.28)*1.2-.7*bump(t,TPUSH,.26);z.up=46*bump(t,TPUSH-.02,.5);z.reach=74;
    const e=[lerp(TA[3][0],TA[3][0]+60,seg(t,TPUSH,TPUSH+.2))+4,O[1]-24];z.hr=e;z.hl=[e[0]-14,e[1]+34];z.hrA=-25;z.hlA=-25;lookAt(z,centre(TA));if(t>TPUSH+.1)lookAt(z,PER.to)}
  if(t>=TFULL+.02&&t<TFOLD){z.up=26*bump(t,3.04,.42);z.squash=.5*bump(t,3.42,.17);z.wow=t<3.45;lookAt(z,PER.to);z.reach=70;const r=soft(seg(t,2.98,3.2))*(1-soft(seg(t,3.34,TFOLD)));z.lx*=1-soft(seg(t,3.34,TFOLD));z.ly*=1-soft(seg(t,3.34,TFOLD));z.tilt*=1-soft(seg(t,3.34,TFOLD));z.hr=[z.x+lerp(34,70,r)*ZS,z.y-z.up+lerp(-54,-118,r)*ZS];z.hl=[z.x+lerp(-24,-52,r)*ZS,z.y-z.up+lerp(-58,-112,r)*ZS]}
  z.lag=ring01(t,2.95,.5,2)*16+ring01(t,3.48,.4,2)*10;
  return {h};}

/* his gestures have weight: hands, head and eyes follow their target over a tenth of a second */
const REST={hr:[34,-54],hl:[-24,-58]};
function gesture(z){const up=z.up||0,g={};
  for(const [k,sh,a] of [['hr',[8,-86],'hrA'],['hl',[4,-86],'hlA']]){let v=REST[k];
    if(z[k]){v=[(z[k][0]-z.x)/ZS,(z[k][1]-(z.y-up))/ZS];const d=[v[0]-sh[0],v[1]-sh[1]],l=Math.hypot(d[0],d[1])||1,m=Math.min(1,(z.reach||58)/l);v=[sh[0]+d[0]*m,sh[1]+d[1]*m]}
    const an=z[k]&&z[a]!=null?z[a]*Math.PI/180:Math.atan2(v[1]-sh[1],v[0]-sh[0]);g[k]=[v[0],v[1],Math.cos(an),Math.sin(an)]}
  g.o=[z.tilt||0,z.lx||0,z.ly||0];return g;}
function proof(id,t,z){const p=proofRaw(id,t,z);if(t>TFOLD+.13)return p;
  const N=6,S=[];for(let i=0;i<N;i++){const y={x:ZX,y:GY,t};proofRaw(id,Math.max(0,t-i*.022),y);S.push(gesture(y))}
  const av=(k,j)=>S.reduce((s,g)=>s+g[k][j],0)/N,up=z.up||0;
  for(const [k,a] of [['hr','hrA'],['hl','hlA']]){z[k]=[z.x+av(k,0)*ZS,z.y-up+av(k,1)*ZS];z[a]=Math.atan2(av(k,3),av(k,2))*180/Math.PI}
  z.reach=110;z.tilt=av('o',0);z.lx=av('o',1);z.ly=av('o',2);return p;}

/* the three squares fold up into the cube at q (edge u) */
function folding(t,q,u){const m=soft(seg(t,TFOLD,TFOLD+.62));if(t<TFOLD||m>=1)return'';
  const F=cubeQ(q[0],q[1]-22*Math.sin(Math.PI*m),u,0),R=F.sides.find(s=>s.f>.5).pts,L=F.sides.find(s=>s.f<=.5).pts,o=seg(m,0,.3);
  return poly(mix(TA,L,m),NAVY,`opacity="${f3(o)}"`)+poly(mix(TB,R,m),INDIGO,`opacity="${f3(o)}"`)+poly(mix(TC,F.top,m),'url(#g-top)');}
/* a very light camera push during the proof */
const camPush=t=>1+F.push[2]*soft(seg(t,0,2.6))*(1-soft(seg(t,TFULL+.06,TFOLD-.02)));
const cam=(t,s)=>{const z=camPush(t);return `<g transform="translate(${f1(F.push[0]*(1-z))} ${f1(F.push[1]*(1-z))}) scale(${z.toFixed(4)})">${s}</g>`};

/* the cube lands in his open hand: ring and cube there are the logo, at its exact proportions */
const UW=ZH*ZS*34/60,TCATCH=4.46,Q0=[O[0]+120,250];
const handAt=(z,t)=>{const r=soft(seg(t,3.75,4.15)),dip=11*bump(t,TCATCH-.03,.3);return zpt(z,lerp(36,74,r),lerp(-58,-112,r)+dip/ZS)};
const inHand=H=>[H[0]+OFF[0]*UW/34,H[1]+OFF[1]*UW/34];
function cubeToHand(t,H){const k=seg(t,TFOLD+.62,TCATCH);if(t<TFOLD+.62)return folding(t,Q0,52);
  const e=k*k*(1.4-.4*k),b=inHand(H),c=lp(Q0,b,e);c[1]-=Math.sin(Math.PI*k)*34;
  const gl=seg(t,TCATCH,TCATCH+.45);
  return (gl>0&&gl<1?disc(b,30+70*out(gl),'url(#g-cyan)',1-gl):'')+burst(t,TCATCH,b,10,70,['#22d3ee','#8b5cf6','#ffd25e'],21,.45)+cube(c[0],c[1],lerp(52,UW,soft(k))*(1+.16*bump(t,TCATCH,.22)),Math.PI*2*soft(seg(t,TFOLD+.62,TCATCH+.1)));}
/* ═════════ the film · the hand becomes the logo ═════════
   4.68–5.74 the camera goes into his hand; 4.98–5.78 a blue light opens in his palm and covers everything, his arm
   included; only the ring and the cube are left, then the name writes itself under them */
const END=6.95;

/* ═════════ the two layouts ═════════
   start: where the scene sits (x, y) during the demonstration · logo / name: their last place (x, y, scale) */
const LAYOUTS={
 wide:{w:1280,h:720,start:[0,0],push:[600,430,.05],logo:[640,284.4,1.6],name:[232,537.2,1.6],
  formula:{at:[1075,418],k:1,bow:[[0,190],[0,-44],[0,-44]]},blobs:[[250,130,330],[1120,520,360]]},
 tall:{w:720,h:1280,start:[-213,290],push:[573,430,.025],logo:[355,480,2.2],name:[41,778,1.25],
  formula:{at:[573,4],k:1.35,bow:[[-30,0],[235,0],[20,0]]},blobs:[[110,230,400],[640,1010,430]]}};

function film(id,t){const R2=F.logo,LS=R2[2],big=LS/1.6,d=seg(t,4.98,5.78);
  const k=soft(seg(t,4.68,5.74)),zEnd=LS*60/(ZH*ZS),zm=Math.pow(zEnd,k),e=(zm-1)/(zEnd-1);
  const z={x:ZX,y:GY,t};let under='';
  const H0=handAt(z,t),C=lp([H0[0]+F.start[0],H0[1]+F.start[1]],R2,e);
  if(d<1){const p=proof(id,t,z),H=handAt(z,t);          // once the light covers the scene, it is not drawn any more
    if(t>=3.75){z.reach=80;z.hr=H;z.hrA=lerp(0,-45,soft(seg(t,3.8,4.1)));z.hl=null;lookAt(z,t<TFOLD+.62?Q0:inHand(H));z.wow=t>4.1&&t<4.5;z.happy=t>4.66}
    const inner=t<4.68?cam(t,floor()+p.h+zero(z))+(t>=TFOLD?cubeToHand(t,H):''):floor()+zero(z)+(t<4.98?cubeToHand(t,H):'');
    under=backdrop(t)+`<g transform="translate(${(C[0]-H[0]*zm).toFixed(2)} ${(C[1]-H[1]*zm).toFixed(2)}) scale(${zm.toFixed(4)})">${inner}</g>`}
  let front='';
  if(t>=4.98){
    /* the disc of light: its edge leads with a fine bright line */
    const R=1250*Math.pow(d,2.3)+(d>0?10*zm/zEnd*Math.min(1,d*12):0),w=soft(seg(t,5.08,5.4));
    if(d>0&&d<1)front+=`<circle cx="${f1(C[0])}" cy="${f1(C[1])}" r="${f1(R*1.1+8)}" fill="none" stroke="#7df0ff" stroke-opacity="${f3(.5*(1-d))}" stroke-width="${f1(3+16*d)}"/>`;
    if(d>0)front+=d>=1?`<rect x="-3000" y="-3000" width="8000" height="8000" fill="url(#g-dark)"/>`:disc(C,R,'url(#g-dark)')+`<circle cx="${f1(C[0])}" cy="${f1(C[1])}" r="${f1(R)}" fill="none" stroke="#fff" stroke-opacity="${f3(.85*(1-d))}" stroke-width="${f1(2+7*d)}"/>`;
    const gl=seg(t,5.6,6.3);if(gl>0&&gl<1)front+=disc(R2,(160+260*out(gl))*big,'url(#g-glow)',(1-gl)*.5);
    front+=burst(t,5.62,R2,20,250*big,['#fff','#7df0ff','#c7d2fe','#ffd25e'],41,.75);
    const u=(t-END-1.6)%4,idle=t>END+1.6?Math.PI*2*soft(seg(u,0,1.3)):0;   // after the end the cube turns, every 4 s
    front+=mark(C,LS*zm/zEnd*(1+.05*bump(t,5.7,.3)),{w,yaw:Math.PI*2*soft(seg(t,5.7,6.5))+idle});}
  return under+front+name(t,5.5,'#fff','#c7d2fe');}
const FILMS={full:{duration:END,sound:[...common(),[4.75,'dive',.95],[5.62,'logo']],draw:t=>film('F',t)}};

/* ═════════ sound: small synthetic effects, no file ═════════ */
function common(){const e=[[.12,'throw'],[.3,'cut'],[.74,'cut'],[1.02,'split']];
  [392,440,523.25,587.33].forEach((f,i)=>e.push([TP(i)+DP-.03,'click',f]));
  e.push([TPUSH-.02,'hop'],[TFULL,'full'],[3.02,'chord'],[TFOLD,'whoosh',.6]);e.push([TCATCH,'catch']);return e;}
function noise(a){const n=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=hash(i)*2-1;return n}
/* schedules the sounds of a film in any AudioContext (live or offline); returns the gain node, to fade or cut them */
function scheduleSound(a,{film='full',from=0,at=a.currentTime+.03,destination=a.destination,volume=.5}={}){
  const b=a.createGain(),noiseB=noise(a),t0=at;b.gain.value=volume;b.connect(destination);
  const env=(g,t,v,d)=>{g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d)};
  const tone=(t,f,d,v,type='sine',f2)=>{const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);env(g,t,v,d);o.connect(g).connect(b);o.start(t);o.stop(t+d+.05)};
  const air=(t,d,f,f2,v,q=1)=>{const s=a.createBufferSource(),l=a.createBiquadFilter(),g=a.createGain();s.buffer=noiseB;l.type='bandpass';l.Q.value=q;l.frequency.setValueAtTime(f,t);l.frequency.exponentialRampToValueAtTime(f2,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+d*.45);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(l).connect(g).connect(b);s.start(t);s.stop(t+d+.05)};
  const bell=(t,f,d,v)=>{tone(t,f,d,v);tone(t,f*2,d*.6,v*.35);tone(t,f*3.01,d*.3,v*.12)};
  const FX={throw:t=>air(t,.2,900,2600,.25),cut:t=>{air(t,.28,2600,6500,.4,3);tone(t,1800,.2,.05,'triangle',3400)},split:t=>{tone(t,240,.12,.3,'triangle',150);air(t,.08,3000,1200,.2)},
   click:(t,f)=>{bell(t,f,.5,.3);air(t,.04,2400,1400,.22)},hop:t=>tone(t,220,.22,.22,'triangle',520),full:t=>{tone(t,130.8,.5,.5,'sine',98);bell(t,783.99,.9,.35)},
   chord:t=>[523.25,659.25,783.99].forEach((f,i)=>bell(t+i*.05,f,1.1,.16)),whoosh:(t,d)=>air(t,d,350,1900,.35),catch:t=>{bell(t,1046.5,.5,.25);tone(t,300,.12,.2,'triangle',200)},
   dive:(t,d)=>{air(t,d,180,2400,.6);tone(t,70,d,.35,'sine',190)},run:(t,d)=>{air(t,d,600,2200,.22,2);[523.25,587.33,659.25,783.99,880,1046.5].forEach((f,i)=>bell(t+.1+i*(d-.15)/6,f,.3,.1))},
   logo:t=>{[261.63,523.25,659.25,783.99,1046.5].forEach((f,i)=>bell(t+i*.035,f,1.4,i?.17:.3))},hello:t=>{tone(t,660,.12,.12,'triangle',880);tone(t+.13,880,.16,.12,'triangle',1175)}};
  for(const [w,k,v] of FILMS[film].sound)if(w>=from-.01)FX[k](t0+w-from,v);
  return b;}


/* ═════════ what the file gives ═════════ */
const defs=()=>`<defs><linearGradient id="g-hand" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#0b2a6f"/><stop offset="1" stop-color="#3b5bdb"/></linearGradient>
<linearGradient id="g-ring" gradientUnits="userSpaceOnUse" x1="-60" y1="66" x2="60" y2="-64"><stop offset="0" stop-color="#0b2a6f"/><stop offset="1" stop-color="#3b5bdb"/></linearGradient>
<linearGradient id="g-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient>
<linearGradient id="g-body" x1="0" y1="0" x2=".4" y2="1"><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#dfe5ff"/></linearGradient>
<linearGradient id="g-visor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1b3f"/><stop offset="1" stop-color="#1d2f86"/></linearGradient>
<linearGradient id="g-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1" y2="1" gradientTransform="scale(${F.w} ${F.h})"><stop offset="0" stop-color="#eaedff"/><stop offset=".6" stop-color="#f8f4ff"/><stop offset="1" stop-color="#fff0e4"/></linearGradient>
<linearGradient id="g-dark" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${F.w}" y2="${F.h}"><stop offset="0" stop-color="#0b2a6f"/><stop offset=".55" stop-color="#3b4fe0"/><stop offset="1" stop-color="#7c3aed"/></linearGradient>
<radialGradient id="g-glow"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="g-cyan"><stop offset="0" stop-color="#7df0ff" stop-opacity=".8"/><stop offset="1" stop-color="#7df0ff" stop-opacity="0"/></radialGradient>
<radialGradient id="g-blob1"><stop offset="0" stop-color="#d3dbff" stop-opacity=".55"/><stop offset="1" stop-color="#c9d3ff" stop-opacity="0"/></radialGradient>
<radialGradient id="g-blob2"><stop offset="0" stop-color="#ffe0cd" stop-opacity=".55"/><stop offset="1" stop-color="#ffd9c2" stop-opacity="0"/></radialGradient>
<pattern id="g-grid" width="46" height="46" patternUnits="userSpaceOnUse" x="34" y="42"><path d="M46 0H0V46" fill="none" stroke="#5c6fd6" stroke-opacity=".10" stroke-width="1.4"/></pattern>
</defs>`;
let count=0;
const own=(s,id)=>s.replace(/url\(#g-/g,`url(#${id}-`).replace(/id="g-/g,`id="${id}-`);   // several logos can live in one page
const frame=(film,time)=>FILMS[film].draw(Math.max(0,time));
function render({film='full',layout='wide',time=0,id='sa-dive'}={}){F=LAYOUTS[layout];return own(defs()+frame(film,time),id)}
function svg(o={}){const {w,h}=LAYOUTS[o.layout||'wide'];return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${render(o)}</svg>`}
/* plays a film in an element, which it fills whatever its shape.
   layout 'auto' follows the shape of the element · hold: the last picture keeps living · onEnd: called once, at the end */
function mount(el,{film='full',layout='auto',autoplay=true,hold=true,rate=1,audioContext=null,volume=.5,label='Smarter Academy',onEnd,onFrame}={}){
  const id='sa-dive-'+(++count),s=document.createElementNS('http://www.w3.org/2000/svg','svg'),still=matchMedia('(prefers-reduced-motion: reduce)').matches,D=FILMS[film].duration;
  s.setAttribute('role','img');s.setAttribute('aria-label',label);s.style.cssText='display:block;width:100%;height:100%;overflow:visible';
  const css=[el.style.overflow];el.style.overflow='hidden';el.appendChild(s);
  let t=0,on=false,last=0,raf=0,ended=false,bus=null,lay='';
  const shape=()=>{const n=layout==='auto'?(el.clientHeight>el.clientWidth?'tall':'wide'):layout;if(n===lay)return;lay=n;F=LAYOUTS[n];s.setAttribute('viewBox',`0 0 ${F.w} ${F.h}`);s.innerHTML=own(defs(),id)+'<g></g>'};
  const draw=()=>{shape();F=LAYOUTS[lay];s.lastElementChild.innerHTML=own(frame(film,t),id);if(onFrame)onFrame(t)};
  const mute=()=>{if(bus){bus.gain.setTargetAtTime(0,bus.context.currentTime,.02);bus=null}};
  const tick=now=>{if(!on)return;t+=Math.max(0,now-last)/1000*rate;last=now;if(t>=D&&!hold){t=D;on=false}draw();if(t>=D&&!ended){ended=true;if(onEnd)onEnd()}if(on)raf=requestAnimationFrame(tick)};
  const api={
    play(from){if(from!=null)t=from;if(t>=D&&(ended||from==null))t=0;ended=false;cancelAnimationFrame(raf);mute();if(audioContext&&rate===1)bus=scheduleSound(audioContext,{film,from:t,volume});on=true;last=performance.now();raf=requestAnimationFrame(tick)},
    pause(){on=false;cancelAnimationFrame(raf);mute();draw()},
    seek(x){on=false;cancelAnimationFrame(raf);mute();t=Math.max(0,x);draw()},
    destroy(){on=false;cancelAnimationFrame(raf);mute();ro.disconnect();s.remove();el.style.overflow=css[0]},
    set rate(x){rate=x;if(x!==1)mute()},get rate(){return rate},get time(){return t},get playing(){return on&&t<D},duration:D};
  const ro=new ResizeObserver(()=>{if(!on)draw()});ro.observe(el);
  if(still&&autoplay){t=D;draw();queueMicrotask(()=>onEnd&&onEnd())}else{draw();if(autoplay)api.play()}
  return api;}
const FILM_LIST=Object.fromEntries(Object.entries(FILMS).map(([k,f])=>[k,{duration:f.duration}])),LAYOUT_LIST=Object.fromEntries(Object.entries(LAYOUTS).map(([k,l])=>[k,{width:l.w,height:l.h}]));
return {films:FILM_LIST,layouts:LAYOUT_LIST,render,svg,mount,scheduleSound};
})();
if(typeof window!=='undefined')window.SmarterLogoDive=SmarterLogoDive;
