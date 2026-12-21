/* XUNITZ sectie 3 — ONTWORPEN (21 dec: opening met zwart vlak, naden, zachter zwart, geen tekst): één groot vierkant krimpt tot één unit (10 m²), groeit via 20, 30 en 40
   tot vormen van 3, 4 en 5 units; daarna staan acht vormen in een kader (eerste beeld van de SketchUp-animatie).
   Bron: proef ontworpen-v07. Raster gelijk aan .opening/.gebouwd; letter Instrument Sans (bold), kleuren van de site. */
(function(){
const sectie=document.getElementById('ontworpen');if(!sectie)return;
const cv=sectie.querySelector('.ow-cv'),ctx=cv.getContext('2d'),track=sectie.querySelector('.ow-track');
const intro=sectie.querySelector('.ow-intro');
const introLines=sectie.querySelectorAll('.ow-intro .ow-zin span');
const BG='#f4f2ec',INK='#383532',GRID='rgba(56,53,50,.2)'; // --paper, --ink en rasterlijn van .o-raster/.g-fase
const FONT='"Instrument Sans XU", Arial, Helvetica, sans-serif';
const NUM_SCALE=.82;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const smal=matchMedia('(max-width:899px),(max-aspect-ratio:1/1)'); // zelfde grens als de site: 4 vakken i.p.v. 7
let W=0,H=0,D=1,P=-1,Q=1,PAD=0,OY=0;
const cl=t=>t<0?0:t>1?1:t;
const ease=t=>t<.5?2*t*t:1-((2-2*t)**2)/2;
const lerp=(a,b,t)=>a+(b-a)*t;

// Alles in rastereenheden u (28 per stapel). Raster van 7 = 4u, van 14 = 2u, van 28 = 1u.
// Lijnen van het 7-raster liggen op 4k+2, dus elk fijner raster bevat het grovere.
const U=(s,l)=>l.map(([x,y])=>({x,y,s}));
const half=l=>l.map(u=>({x:u.x/2,y:u.y/2,s:1}));
const ROWA=[[-10,-6],[-10,-4],[-10,-2],[-8,-4],[-4,-6],[-4,-4],[-4,-2],[-2,-6],[2,-6],[2,-4],[2,-2],[8,-6],[8,-4],[8,-2],[6,-6]];
const ROWB=[[-12,2],[-10,2],[-10,4],[-12,6],[-10,6],[-6,2],[-4,2],[-2,2],[-4,4],[-4,6],[2,2],[4,2],[2,4],[0,6],[2,6],[8,2],[8,4],[10,4],[6,6],[8,6]];
const F=[
 U(4,[[-2,-2],[-6,-6],[-2,-6],[2,-6],[2,-2],[2,2],[-2,2],[-6,2],[-6,-2]]),
 U(4,[[-2,-2]]),
 U(4,[[-2,-2],[-2,-6],[-2,2]]),
 U(4,[[-10,-2],[-10,-6],[-10,2],[-6,-2],[2,-6],[2,-2],[2,2],[6,-6]]),
 U(2,ROWA),
 U(2,[...ROWA,...ROWB]),
 half(U(2,[...ROWA,...ROWB]))
];
const LAST=F.length-1;

const fase=document.getElementById('g-gebouwd'),geb=document.getElementById('gebouwd');
// raster: vakmaat en marge gemeten aan GEBOUWD zelf (niet narekenen: 100vw telt de scrollbalk mee, de canvasmaat niet).
// OY = eerste horizontale lijn. Schuift ONTWORPEN over GEBOUWD, dan 0: aangekomen vallen alle lijnen op die van GEBOUWD.
// Staan ze onder elkaar (minder beweging), dan loopt het laatste, halve vak van GEBOUWD hier door.
function raster(){
  const st=fase&&getComputedStyle(fase),w=st?parseFloat(st.gridTemplateColumns):0;
  if(w>0){Q=w;PAD=parseFloat(st.paddingLeft)||0;const rest=fase.offsetHeight%Q;OY=!RM||rest<.5||Q-rest<.5?0:Q-rest}
  else{const n=smal.matches?4:7,m=Math.min(48,Math.max(20,W*.03));Q=Math.max(1,Math.floor(Math.min((W-2*m)/n,H/4.5)));PAD=Math.floor((W-n*Q)/2);OY=0}
}
function size(){D=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=Math.round(W*D);cv.height=Math.round(H*D);raster();P=-1;sectie.style.setProperty('--qf',Q+'px')}

// beweging over het raster: eerst horizontaal, dan verticaal, vak voor vak
function walk(a,b,t,g){
  const dx=b.x-a.x,dy=b.y-a.y,L=(Math.abs(dx)+Math.abs(dy))/g;if(!L)return{x:a.x,y:a.y};
  const d=t*L,n=Math.min(Math.floor(d),L),f=n>=L?0:ease(cl((d-n-.15)/.7)),dist=(n+f)*g,hx=Math.abs(dx);
  return dist<=hx?{x:a.x+Math.sign(dx)*dist,y:a.y}:{x:b.x,y:a.y+Math.sign(dy)*(dist-hx)};
}
// typografie: maten in eenheden van een vierkant van 100, letter voor letter met -35/1000 spatiëring
function txt(str,X,Y,k,tx,ty,sc,ox,rot,from=0){
  const fs=1000*sc*k,sp=-35*sc*k;ctx.save();ctx.translate(X+tx*k,Y+ty*k);if(rot)ctx.rotate(-Math.PI/2);
  ctx.font='700 '+fs+'px '+FONT;ctx.textBaseline='alphabetic';
  let x=ox*sc*k,n=0;for(const ch of str){if(n++>=from)ctx.fillText(ch,x,730*sc*k);x+=ctx.measureText(ch).width+sp}ctx.restore();
}
function label(X,Y,L,value='10',from=0){
  const k=L/100;
  txt(value,X,Y,k,6,60,.0575342*NUM_SCALE,-15.62*NUM_SCALE,0,from);
  txt('M²',X,Y,k,68,93,.0342466,-46.88,1);
}
// overgang 1 unit → 10 m²: de 1 blijft één vorm en krimpt naar de 1 van „10”; UNIT vervaagt, 0 en M² komen erbij
function morphLabel(X,Y,L,e,fade=1){const k=L/100,a=1-cl(e/.4),b=cl((e-.6)/.4),one=cl(e/.6);
  txt('1',X,Y,k,lerp(7,6,one),lerp(7,60,one),lerp(.1178082,.0575342*NUM_SCALE,one),lerp(-15.62,-15.62*NUM_SCALE,one),0);
  if(a>0){ctx.globalAlpha=fade*a;txt('UNIT',X,Y,k,70,93,.0315068,-46.88,1)}
  if(b>0){ctx.globalAlpha=fade*b;label(X,Y,L,'10',1)}
  ctx.globalAlpha=1;
}
// getal midden in een blokje, zelfde letter en maat als de 10 van „10 m²”
function mid(str,X,Y,L){const fs=.575342*L,sp=-.035*fs;ctx.save();
  ctx.font='700 '+fs+'px '+FONT;ctx.textBaseline='alphabetic';
  let w=-sp;for(const ch of str)w+=ctx.measureText(ch).width+sp;
  let x=X+(L-w)/2;const y=Y+L/2+.365*fs;for(const ch of str){ctx.fillText(ch,x,y);x+=ctx.measureText(ch).width+sp}ctx.restore();
}
function near(l,p){let m=l[0],md=1e9;for(const q of l){const d=Math.abs(q.x-p.x)+Math.abs(q.y-p.y);if(d<md){md=d;m=q}}return m}

function lines(sp,off,al,u,cx,cy,offy){if(offy===undefined)offy=off;
  if(al<.01)return;ctx.globalAlpha=al;ctx.strokeStyle=GRID;ctx.lineWidth=1;ctx.beginPath();
  // 1px-lijn op hele pixels, zoals de site (lijn loopt van x tot x+1)
  const st=sp*u;for(let x=cx+off*u-Math.ceil((cx+off*u)/st)*st;x<=W;x+=st){const X=Math.round(x)+.5;ctx.moveTo(X,0);ctx.lineTo(X,H)}
  for(let y=cy+offy*u-Math.ceil((cy+offy*u)/st)*st;y<=H;y+=st){const Y=Math.round(y)+.5;ctx.moveTo(0,Y);ctx.lineTo(W,Y)}ctx.stroke();ctx.globalAlpha=1;
}
const OFF={12:6,4:2,2:0,1:0};

function draw(p,it=-1){
  // lijnen op PAD + k·Q en OY + k·Q, in het verlengde van GEBOUWD.
  // Breed: één blokje = één vak. Smal (4 vakken): één blokje = een half vak, zodat de opstelling (6 blokjes breed) past.
  const cols=smal.matches?4:7,c=smal.matches?Q/2:Q,u=c/4;
  // midden van het vak het dichtst bij het midden; een vak hoger als de onderste rij (2 vakken onder het midden) anders buiten beeld valt
  const cx=PAD+c*(Math.round(cols*Q/2/c-.5)+.5);let cy=OY+c*(Math.round((H/2-OY)/c-.5)+.5);if(cy+2*c>H)cy-=c;
  if(intro){intro.style.setProperty('--ow-center-x',cx+'px');intro.style.setProperty('--ow-center-y',cy+'px')}
  if(it>=0){drawIntro(it,u,cx,cy);return}
  const seg=Math.min(p*LAST,LAST-1e-6),i=Math.floor(seg),t=cl((seg-i-.2)/.8);
  const a=F[i],b=F[i+1],split=a[0].s!==b[0].s,fin=i+1===LAST;
  ctx.setTransform(D,0,0,D,0,0);ctx.fillStyle=BG;ctx.fillRect(0,0,W,H);

  // fasen: raster verfijnen, blok opdelen, verplaatsen, (slot) raster weg en kader
  const tSub=split?cl(t/.2):1,tCut=split?cl((t-.2)/.2):1,t0=split?.4:0,t1=fin?.8:1;
  const tMove=cl((t-t0)/(t1-t0)),tEnd=fin?cl((t-.8)/.2):0;
  const gs=b[0].s,ga=i===0?12:a[0].s; // scène 1 staat nog op het grote raster
  // scène 3: raster en vormen verkleinen samen rond de hoek van de eerste vorm
  // slot: alles verkleint samen rond het midden, het raster vervaagt, het kader verschijnt
  const zoom=i===3||i===5,PX=i===3?-10:0,PY=i===3?-6:0,sc=i===3?lerp(1,.5,ease(cl(t/.45))):i===5?lerp(1,.43,ease(cl(t/.8))):1;
  const ez=i===5?ease(cl(t/.8)):0; // laatste stap: opstelling schuift ook naar het midden van het kader
  if(zoom)lines(a[0].s*sc,PX,i===5?1-ez:1,u,cx,cy,i===5?-ez*sc:PY);
  else lines(ga,OFF[ga],1-tEnd,u,cx,cy);
  if(i===0)lines(4,OFF[4],ease(cl(t/.8)),u,cx,cy); // het kleinere raster verschijnt terwijl het vierkant krimpt
  if(!zoom&&split)lines(gs,OFF[gs],tSub*(1-tEnd),u,cx,cy);

  // kader = het grote vierkant uit beeld 1 (12u), in het grote raster van scène 1
  if(tEnd>0){const l=cx-6*u,tp=cy-6*u,s=12*u;lines(12,6,tEnd,u,cx,cy);ctx.globalAlpha=tEnd;
    ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.strokeRect(l,tp,s,s);ctx.globalAlpha=1}

  const R=[];let y2=0,N1=null;
  // scène 1: het grote vierkant (12u) krimpt vloeiend rond het midden tot één basisblok (4u)
  const e0=i===0?ease(t):0,s0=lerp(12,4,e0),o0=-s0/2;
  if(i===0){
    R.push({x:o0,y:o0,s:s0,o:1});
  }else if(i===1){
    // Het tweede blokje verschijnt direct op zijn plek; het derde komt later erboven.
    y2=b[2].y;
    const secondOpacity=cl(t/.1);
    R.push({x:b[0].x,y:b[0].y,s:4,o:1},{x:b[2].x,y:y2,s:4,o:secondOpacity});
    if(t>.8)R.push({x:b[1].x,y:b[1].y,s:4,o:1});
  }else if(i===2){
    // de staaf schuift naar zijn plek, een kopie schuift naar de tweede positie rechts, dan de overige blokjes
    const ta=cl(t/.35),tb=cl((t-.34)/.4);
    const bar=[0,1,2].map(k=>walk(a[k],b[k],ta,4));
    bar.forEach(q=>R.push({x:q.x,y:q.y,s:4,o:1}));
    N1=bar[2]; // 30 gaat mee met het onderste blokje van de balk
    if(tb>0)[[0,5],[1,4],[2,6]].forEach(([k,j])=>{const q=walk(b[k],b[j],tb,4);R.push({x:q.x,y:q.y,s:4,o:1})});
    if(t>.8)R.push({x:b[3].x,y:b[3].y,s:4,o:1});
    if(t>.9)R.push({x:b[7].x,y:b[7].y,s:4,o:1});
  }else if(i===3){
    // daarna schuiven de nieuwe vormen uit de bestaande: de I uit de ├, de S uit de I
    const tb=cl((t-.45)/.25),tc=cl((t-.7)/.3);
    const shift=(idx,dx)=>idx.forEach(k=>R.push({x:b[k].x+dx,y:b[k].y,s:2,o:1}));
    if(tc>0)shift([11,12,13,14],walk({x:-4,y:0},{x:0,y:0},tc,2).x);
    if(tb>0)shift([8,9,10],walk({x:-6,y:0},{x:0,y:0},tb,2).x);
    a.forEach(q=>R.push({x:PX+sc*(q.x-PX),y:PY+sc*(q.y-PY),s:4*sc,o:1}));
  }else if(i===5){
    a.forEach(q=>R.push({x:q.x*sc,y:(q.y-ez)*sc,s:2*sc,o:1}));
  }else if(i===4){
    // tweede rij: staafjes van 3 (en bij de vierde vorm één blokje) schuiven omlaag uit de eerste rij, daarna opbouwen
    const ts=cl(t/.5),dy=walk({x:0,y:-8},{x:0,y:0},ts,2).y;
    [16,17,19,21,23,24,25,27,29].forEach(k=>R.push({x:b[k].x,y:b[k].y+dy,s:2,o:1}));
    [[{x:8,y:-6},30],[{x:8,y:-4},31],[{x:8,y:-2},34]].forEach(([from,k])=>{const q=walk(from,b[k],ts,2);R.push({x:q.x,y:q.y,s:2,o:1})});
    [[.6,[15,20,26]],[.72,[18,22,28,32,33]]].forEach(([th,ks])=>{if(t>th)ks.forEach(k=>R.push({x:b[k].x,y:b[k].y,s:2,o:1}))});
    a.forEach(q=>R.push({x:q.x,y:q.y,s:2,o:1}));
  }else if(split&&tMove===0){
    const r=a[0].s/gs;for(const q of a)for(let m=0;m<r;m++)for(let n=0;n<r;n++)R.push({x:q.x+m*gs,y:q.y+n*gs,s:gs,o:m||n?1-tCut:1});
  }else{
    const src=a.map(q=>({x:q.x,y:q.y,s:gs}));
    b.forEach((q,k)=>{const f=src[k]||near(src,q),w=walk(f,q,tMove,gs);R.push({x:w.x,y:w.y,s:gs,o:1})});
    for(let k=b.length;k<src.length;k++){const w=walk(src[k],b[0],tMove,gs);R.push({x:w.x,y:w.y,s:gs,o:1})}
  }
  // tekst in papierkleur, alleen zichtbaar op de zwarte blokjes
  const lab=false; // geen tekst in de animatie (21 dec); tekst wordt apart ontworpen
  const drawLabel=()=>{if(!lab)return;ctx.save();ctx.beginPath();for(const q of R)if(q.o>.5)ctx.rect(cx+q.x*u,cy+q.y*u,q.s*u,q.s*u);ctx.clip();ctx.fillStyle=BG;
    if(i===0)morphLabel(cx+o0*u,cy+o0*u,s0*u,e0,RM?1:cl((p-.02)/.02));
    else if(i===2){
      if(N1){
        const labelPos=walk(b[2],b[6],cl((t-.34)/.4),4);
        label(cx+labelPos.x*u,cy+labelPos.y*u,4*u,t>.9?'40':'30');
        label(cx+N1.x*u,cy+N1.y*u,4*u,t>.8?'40':'30');
      }}
    else if(i===3){
      const q=a[2],x=PX+sc*(q.x-PX),y=PY+sc*(q.y-PY),fade=1-cl(t/.18);
      if(fade>0){
        ctx.globalAlpha=fade;label(cx+x*u,cy+y*u,4*sc*u,'40');
        const right=a[6],rx=PX+sc*(right.x-PX),ry=PY+sc*(right.y-PY);
        label(cx+rx*u,cy+ry*u,4*sc*u,'40');
      }
    }else{
      // 10 vervaagt terwijl het tweede blok verschijnt; daarna verschijnt 20 en wordt het bij het derde blokje 30.
      const aOut=1-cl(t/.1),aIn=cl(t/.1);
      if(aOut>0){ctx.globalAlpha=aOut;label(cx-2*u,cy-2*u,4*u)}
      if(aIn>0){ctx.globalAlpha=aIn;label(cx+b[2].x*u,cy+y2*u,4*u,t>.8?'30':'20')}
      ctx.globalAlpha=1}
    ctx.restore()};
  ctx.fillStyle=INK;for(const q of R){if(q.o<.01)continue;ctx.globalAlpha=q.o;ctx.fillRect(cx+q.x*u-.3,cy+q.y*u-.3,q.s*u+.6,q.s*u+.6)}ctx.globalAlpha=1;
  // naden: het raster loopt in papierkleur door de blokjes, zodat elke unit telbaar is (niet in scène 1; vervaagt bij het kader)
  const sa=i===0?0:i===5?1-ez:1;
  if(sa>.01){ctx.save();ctx.beginPath();for(const q of R)if(q.o>.5)ctx.rect(cx+q.x*u,cy+q.y*u,q.s*u,q.s*u);ctx.clip();
    ctx.globalAlpha=sa*.9;ctx.strokeStyle=BG;ctx.lineWidth=1;ctx.beginPath();
    for(const q of R)if(q.o>.5)ctx.rect(cx+q.x*u,cy+q.y*u,q.s*u,q.s*u);ctx.stroke();ctx.restore()}
  drawLabel();
}

// opening (21 dec): het scherm is zwart, vier rasterlijnen verschijnen langs het vierkant,
// alles eromheen verdwijnt en het grote raster blijft staan. Eindbeeld = beginbeeld van scène 1.
function drawIntro(t,u,cx,cy){
  const l=cx-6*u,tp=cy-6*u,s=12*u;
  ctx.setTransform(D,0,0,D,0,0);ctx.fillStyle=BG;ctx.fillRect(0,0,W,H);
  const gl=ease(cl((t-.15)/.35)),out=ease(cl((t-.55)/.35));
  if(out>0)lines(12,6,out,u,cx,cy);
  ctx.fillStyle=INK;ctx.globalAlpha=1-out;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;ctx.fillRect(l,tp,s,s);
  if(gl>0&&out<1){ctx.globalAlpha=gl*(1-out);ctx.strokeStyle=BG;ctx.lineWidth=1;ctx.beginPath();
    for(const x of[l,l+s]){const X=Math.round(x)+.5;ctx.moveTo(X,0);ctx.lineTo(X,H)}
    for(const y of[tp,tp+s]){const Y=Math.round(y)+.5;ctx.moveTo(0,Y);ctx.lineTo(W,Y)}
    ctx.stroke();ctx.globalAlpha=1}
}

// voortgang over de track: 0 als de stage bovenaan vastzet, 1 als hij loslaat (track min stagehoogte)
function prog(){
  const r=track.getBoundingClientRect(),range=Math.max(1,r.height-cv.clientHeight);
  const distance=cl(-r.top/range)*range,introRange=cv.clientHeight*1.5;
  const unitRevealRange=cv.clientHeight*.25,unitPauseRange=cv.clientHeight,unitProgress=.04;
  const unitRevealEnd=introRange+unitRevealRange,animationStart=unitRevealEnd+unitPauseRange;
  const scenePauseProgress=.412,scenePauseRange=cv.clientHeight;
  const motionRange=Math.max(1,range-animationStart-scenePauseRange);
  const pauseStart=animationStart+(scenePauseProgress-unitProgress)/(1-unitProgress)*motionRange;
  const pauseEnd=pauseStart+scenePauseRange;
  let canvas=distance<introRange?0:distance<unitRevealEnd
    ?((distance-introRange)/unitRevealRange)*unitProgress
    :distance<animationStart?unitProgress
    :distance<pauseStart?unitProgress+cl((distance-animationStart)/Math.max(1,pauseStart-animationStart))*(scenePauseProgress-unitProgress)
    :distance<pauseEnd?scenePauseProgress
    :scenePauseProgress+cl((distance-pauseEnd)/Math.max(1,range-pauseEnd))*(1-scenePauseProgress);
  if(RM)canvas=Math.round(canvas*LAST)/LAST;
  const intro=cl(distance/introRange);
  const transition=RM?(distance>=introRange?1:0):cl((intro-.72)/.28);
  return{canvas,intro,transition};
}
function introFrame(p){
  if(!intro||!introLines.length)return;
  introLines.forEach((line,i)=>line.style.setProperty('--ow-reveal',RM?1:cl((p.intro-(i===0?.08:.42))/.25).toFixed(3)));
  sectie.style.setProperty('--ow-canvas-opacity',p.transition.toFixed(3));
  sectie.style.setProperty('--ow-intro-opacity',(1-p.transition).toFixed(3));
}
function frame(){const p=prog();const key=p.intro<1?-2-p.intro:p.canvas;if(key!==P){P=key;if(p.intro<1)draw(0,RM?1:p.intro);else draw(p.canvas)}}
const ro=new ResizeObserver(()=>{size();frame()});ro.observe(cv);if(geb)ro.observe(geb);
// direct tekenen bij scrollen (scroll-events lopen al gelijk met het scherm); alleen als de voortgang verandert
addEventListener('scroll',frame,{passive:true});
addEventListener('resize',()=>{size();frame()}); // na gebouwd.js, dat bij resize de hoogte van GEBOUWD zet
if(document.fonts)document.fonts.load('700 100px "Instrument Sans XU"').then(()=>{P=-1;frame()},()=>{});
})();
