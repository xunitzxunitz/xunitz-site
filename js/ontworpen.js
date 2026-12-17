/* XUNITZ sectie 3 — ONTWORPEN: één groot vierkant krimpt tot één basis (10 m²), groeit via 20, 30 en 40
   tot vormen van 3, 4 en 5 units; daarna staan acht vormen in een kader (eerste beeld van de SketchUp-animatie).
   Bron: proef ontworpen-v07. Raster gelijk aan .opening/.gebouwd; letter Instrument Sans (bold), kleuren van de site. */
(function(){
const sectie=document.getElementById('ontworpen');if(!sectie)return;
const cv=sectie.querySelector('.ow-cv'),ctx=cv.getContext('2d'),track=sectie.querySelector('.ow-track');
const BG='#f4f2ec',INK='#0b0b0b',GRID='rgba(11,11,11,.2)'; // --paper, --ink en rasterlijn van .o-raster/.g-fase
const FONT='"Instrument Sans XU", Arial, Helvetica, sans-serif';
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
const ROWA=[[-10,-4],[-10,-6],[-10,-2],[-8,-6],[-4,-6],[-4,-4],[-4,-2],[-2,-4],[2,-6],[2,-4],[2,-2],[6,-6],[6,-4],[8,-4],[8,-2]];
const ROWB=[[-12,2],[-10,2],[-10,4],[-12,6],[-10,6],[-6,2],[-4,2],[-2,2],[-4,4],[-4,6],[2,2],[4,2],[2,4],[0,6],[2,6],[10,2],[10,4],[6,6],[8,6],[10,6]];
const F=[
 U(4,[[-2,-2],[-6,-6],[-2,-6],[2,-6],[2,-2],[2,2],[-2,2],[-6,2],[-6,-2]]),
 U(4,[[-2,-2]]),
 U(4,[[-2,-2],[-2,-6],[-2,2]]),
 U(4,[[-10,-2],[-10,-6],[-10,2],[-6,-6],[2,-6],[2,-2],[2,2],[6,-2]]),
 U(2,ROWA),
 U(2,[...ROWA,...ROWB]),
 half(U(2,[...ROWA,...ROWB]))
];
const LAST=F.length-1;

// GEBOUWD vastzetten: top = hoogte van het beeld − hoogte van de hele sectie, dus hij blijft staan als de laatste pagina bovenaan staat
const fase=document.getElementById('g-gebouwd'),geb=document.getElementById('gebouwd');
function vast(){
  if(!fase||!geb||RM)return;
  geb.classList.add('ow-vast');geb.style.top=(fase.getBoundingClientRect().height-geb.getBoundingClientRect().height)+'px';
}
// raster: vakmaat en marge gemeten aan GEBOUWD zelf (niet narekenen: 100vw telt de scrollbalk mee, de canvasmaat niet).
// OY = eerste horizontale lijn. Schuift ONTWORPEN over GEBOUWD, dan 0: aangekomen vallen alle lijnen op die van GEBOUWD.
// Staan ze onder elkaar (minder beweging), dan loopt het laatste, halve vak van GEBOUWD hier door.
function raster(){
  const st=fase&&getComputedStyle(fase),w=st?parseFloat(st.gridTemplateColumns):0;
  if(w>0){Q=w;PAD=parseFloat(st.paddingLeft)||0;const rest=fase.offsetHeight%Q;OY=!RM||rest<.5||Q-rest<.5?0:Q-rest}
  else{const n=smal.matches?4:7,m=Math.min(48,Math.max(20,W*.03));Q=Math.max(1,Math.floor(Math.min((W-2*m)/n,H/4.5)));PAD=Math.floor((W-n*Q)/2);OY=0}
}
function size(){D=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=Math.round(W*D);cv.height=Math.round(H*D);vast();raster();P=-1}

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
// overgang 1 basis → 10 m²: de 1 blijft één vorm en krimpt naar de 1 van „10”; BASIS vervaagt, 0 en M² komen erbij
function morphLabel(X,Y,L,e){const k=L/100,a=1-cl(e/.4),b=cl((e-.6)/.4);
  txt('1',X,Y,k,lerp(7,6,e),lerp(7,51,e),lerp(.1178082,.0575342,e),-15.62,0);
  if(a>0){ctx.globalAlpha=a;txt('BASIS',X,Y,k,70,93,.0315068,-46.88,1)}
  if(b>0){ctx.globalAlpha=b;txt('10',X,Y,k,6,51,.0575342,-15.62,0,1);txt('M²',X,Y,k,68,93,.0342466,-46.88,1)}
  ctx.globalAlpha=1;
}
function label(X,Y,L){const k=L/100;txt('10',X,Y,k,6,51,.0575342,-15.62,0);txt('M²',X,Y,k,68,93,.0342466,-46.88,1)}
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

function draw(p){
  // lijnen op PAD + k·Q en OY + k·Q, in het verlengde van GEBOUWD.
  // Breed: één blokje = één vak. Smal (4 vakken): één blokje = een half vak, zodat de opstelling (6 blokjes breed) past.
  const cols=smal.matches?4:7,c=smal.matches?Q/2:Q,u=c/4;
  // midden van het vak het dichtst bij het midden; een vak hoger als de onderste rij (2 vakken onder het midden) anders buiten beeld valt
  const cx=PAD+c*(Math.round(cols*Q/2/c-.5)+.5);let cy=OY+c*(Math.round((H/2-OY)/c-.5)+.5);if(cy+2*c>H)cy-=c;
  const seg=Math.min(p*LAST,LAST-1e-6),i=Math.floor(seg),t=cl((seg-i-.2)/.8);
  const a=F[i],b=F[i+1],split=a[0].s!==b[0].s,fin=i+1===LAST;
  ctx.setTransform(D,0,0,D,0,0);ctx.fillStyle=BG;ctx.fillRect(0,0,W,H);

  // fasen: raster verfijnen, blok opdelen, verplaatsen, (slot) raster weg en kader
  const tSub=split?cl(t/.2):1,tCut=split?cl((t-.2)/.2):1,t0=split?.4:0,t1=fin?.8:1;
  const tMove=cl((t-t0)/(t1-t0)),tEnd=fin?cl((t-.8)/.2):0;
  const gs=b[0].s,ga=a[0].s;
  // scène 3: raster en vormen verkleinen samen rond de hoek van de eerste vorm
  // slot: alles verkleint samen rond het midden, het raster vervaagt, het kader verschijnt
  const zoom=i===3||i===5,PX=i===3?-10:0,PY=i===3?-6:0,sc=i===3?lerp(1,.5,ease(cl(t/.45))):i===5?lerp(1,.43,ease(cl(t/.8))):1;
  const ez=i===5?ease(cl(t/.8)):0; // laatste stap: opstelling schuift ook naar het midden van het kader
  if(zoom)lines(a[0].s*sc,PX,i===5?1-ez:1,u,cx,cy,i===5?-ez*sc:PY);
  else lines(ga,OFF[ga],1-tEnd,u,cx,cy);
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
    // van 1 naar 3: het tweede blokje schuift van onderen in beeld, het derde komt hard erboven
    y2=lerp((H-cy)/u+1,b[2].y,ease(cl(t/.45)));
    R.push({x:b[0].x,y:b[0].y,s:4,o:1},{x:b[2].x,y:y2,s:4,o:1});
    if(t>.8)R.push({x:b[1].x,y:b[1].y,s:4,o:1});
  }else if(i===2){
    // de staaf schuift naar zijn plek, een kopie schuift naar de tweede positie rechts, dan de overige blokjes
    const ta=cl(t/.35),tb=cl((t-.35)/.4);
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
    [16,17,19,21,23,24,25,27,29,33].forEach(k=>R.push({x:b[k].x,y:b[k].y+dy,s:2,o:1}));
    [[.6,[15,20,26,34]],[.72,[18,22,28,32]],[.84,[31]],[.94,[30]]].forEach(([th,ks])=>{if(t>th)ks.forEach(k=>R.push({x:b[k].x,y:b[k].y,s:2,o:1}))});
    a.forEach(q=>R.push({x:q.x,y:q.y,s:2,o:1}));
  }else if(split&&tMove===0){
    const r=a[0].s/gs;for(const q of a)for(let m=0;m<r;m++)for(let n=0;n<r;n++)R.push({x:q.x+m*gs,y:q.y+n*gs,s:gs,o:m||n?1-tCut:1});
  }else{
    const src=a.map(q=>({x:q.x,y:q.y,s:gs}));
    b.forEach((q,k)=>{const f=src[k]||near(src,q),w=walk(f,q,tMove,gs);R.push({x:w.x,y:w.y,s:gs,o:1})});
    for(let k=b.length;k<src.length;k++){const w=walk(src[k],b[0],tMove,gs);R.push({x:w.x,y:w.y,s:gs,o:1})}
  }
  // tekst in papierkleur, alleen zichtbaar op de zwarte blokjes
  const lab=i===0||i===1||i===2;
  const drawLabel=()=>{if(!lab)return;ctx.save();ctx.beginPath();for(const q of R)if(q.o>.5)ctx.rect(cx+q.x*u,cy+q.y*u,q.s*u,q.s*u);ctx.clip();ctx.fillStyle=BG;
    if(i===0)morphLabel(cx+o0*u,cy+o0*u,s0*u,e0);
    else if(i===2){
      // 30 schuift mee met de balk naar links en wordt 40 zodra de hoek (t>.8) erbij komt; de kopie rechts blijft zonder getal
      if(N1)mid(t>.8?'40':'30',cx+N1.x*u,cy+N1.y*u,4*u)}
    else{
      // blokje schuift in (t 0–.45), dan vervaagt 10 m² (.45–.55), daarna komt 20 op (.55–.7); bij het derde blokje (t>.8) wordt 20 → 30
      const aOut=1-cl((t-.45)/.1),aIn=cl((t-.55)/.15);
      if(aOut>0){ctx.globalAlpha=aOut;label(cx-2*u,cy-2*u,4*u)}
      if(aIn>0){ctx.globalAlpha=aIn;mid(t>.8?'30':'20',cx+b[2].x*u,cy+y2*u,4*u)}
      ctx.globalAlpha=1}
    ctx.restore()};
  ctx.fillStyle=INK;for(const q of R){if(q.o<.01)continue;ctx.globalAlpha=q.o;ctx.fillRect(cx+q.x*u-.3,cy+q.y*u-.3,q.s*u+.6,q.s*u+.6)}ctx.globalAlpha=1;drawLabel();
}

// voortgang over de track: 0 als de stage bovenaan vastzet, 1 als hij loslaat (track min stagehoogte)
function prog(){const r=track.getBoundingClientRect();let p=cl(-r.top/Math.max(1,r.height-cv.clientHeight));if(RM)p=Math.round(p*LAST)/LAST;return p}
function frame(){const p=prog();if(p!==P){P=p;draw(p)}}
const ro=new ResizeObserver(()=>{size();frame()});ro.observe(cv);if(geb)ro.observe(geb);
// direct tekenen bij scrollen (scroll-events lopen al gelijk met het scherm); alleen als de voortgang verandert
addEventListener('scroll',frame,{passive:true});
addEventListener('resize',()=>{size();frame()}); // na gebouwd.js, dat bij resize de hoogte van GEBOUWD zet
if(document.fonts)document.fonts.load('700 100px "Instrument Sans XU"').then(()=>{P=-1;frame()},()=>{});
})();
