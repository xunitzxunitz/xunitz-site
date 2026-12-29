/* XUNITZ sectie 3 — ONTWORPEN (24 dec): ÉÉN BASIS. → ÉÉN KUBUS. (zwart vlak met rasterlijnen) → ÉÉN UNIT. (witte achtergrond) → de unit groeit van 10 tot 50 m² met blokcijfers, maatlijnen en renvooi
   → acht vormen (technische kern met kruis, koppelunits lichter) → rustbeeld in het kader → film in het kader → foto van de gebouwde woning.
   In dat kader speelt de SketchUp-animatie zichzelf af (img/ontworpen/blokjes.mp4) en gaat over in vier foto's (img/ontworpen/slot-*.webp) op een draaiende kubus. Bron: proef XUNITZ-ONTWORPEN-V4. */
(function(){
const sectie=document.getElementById('ontworpen');if(!sectie)return;
const cv=sectie.querySelector('.ow-cv'),ctx=cv.getContext('2d'),track=sectie.querySelector('.ow-track'),laag=sectie.querySelector('.ow-laag'),fase=document.getElementById('g-gebouwd'),geb=document.getElementById('gebouwd');
const BG='#f4f2ec',INK='#383532',GRID='rgba(56,53,50,.2)',NAAD='#cecbc7',FRAME='#d6cfc5',MID='#8f887d';
const SANS='"Instrument Sans XU", Arial, Helvetica, sans-serif',MONO='"IBM Plex Mono", ui-monospace, Menlo, monospace';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=0,H=0,HS=0,D=1,P=-1; // H = hoogte van het canvas (scherm zonder adresbalk), HS = hoogte voor de opstelling (met adresbalk)
const cl=t=>t<0?0:t>1?1:t;
const ease=t=>t<.5?2*t*t:1-((2-2*t)**2)/2;
const lerp=(a,b,t)=>a+(b-a)*t;

// Alles in rastereenheden u (28 per stapel). Raster van 7 = 4u, van 14 = 2u, van 28 = 1u.
// Lijnen van het 7-raster liggen op 4k+2, dus elk fijner raster bevat het grovere.
const U=(s,l)=>l.map(([x,y])=>({x,y,s}));
const half=l=>l.map(u=>({x:u.x/2,y:u.y/2,s:1}));
const ROWA=[[-10,-6],[-10,-4],[-10,-2],[-8,-4],[-4,-6],[-4,-4],[-4,-2],[-2,-6],[2,-6],[2,-4],[2,-2],[8,-6],[8,-4],[8,-2],[6,-6]]; // vormenset site v122
const ROWB=[[-12,2],[-10,2],[-10,4],[-12,6],[-10,6],[-6,2],[-4,2],[-2,2],[-4,4],[-4,6],[2,2],[4,2],[2,4],[0,6],[2,6],[8,2],[8,4],[10,4],[6,6],[8,6]];
const F=[
 U(4,[[-2,-2],[-6,-6],[-2,-6],[2,-6],[2,-2],[2,2],[-2,2],[-6,2],[-6,-2]]),
 U(4,[[-2,-2]]),
 U(4,[[-2,-2],[-2,-6],[-2,2]]),
 U(4,[[-2,-2],[-2,-6],[-2,2],[2,-2]]),          // 40: één blokje rechts erbij
 U(4,[[-2,-2],[-2,-6],[-2,2],[2,-2],[-6,2]]),   // 50: één blokje linksonder erbij (= achtste vorm van de set)
 U(2,[...ROWA,...ROWB]),
 half(U(2,[...ROWA,...ROWB]))
];
const LAST=F.length-1;
// acht vormen: plaats van de technische kern (T) en de koppelunits (K), volgens schets 24 dec
const TEKEN={};[[-10,-6],[-4,-2],[2,-6],[8,-2],[-10,2],[-4,6],[2,2],[8,6]].forEach(q=>TEKEN[q]='T');
[[-8,-4],[-2,-6],[6,-6],[-12,2],[-12,6],[-6,2],[-2,2],[4,2],[0,6],[6,6],[10,4]].forEach(q=>TEKEN[q]='K');

// raster: 7 vakken breed. Liggend minstens 5 vakken hoog; past dat met de vakmaat van GEBOUWD, dan vallen de lijnen samen met die van GEBOUWD.
// Staand (telefoon, tablet rechtop): cijfers 7 vakken hoog in het midden, renvooi eronder.
let C=1,TALL=false,CX=0,CY=0;
function raster(){
  const m=Math.min(48,Math.max(20,W*.03)),b=Math.floor((W-2*m)/7);
  TALL=HS>=7*b+200||(W<600&&HS>W);
  const st=!TALL&&fase&&getComputedStyle(fase),q=st?parseFloat(st.gridTemplateColumns):0,n=st?st.gridTemplateColumns.split(' ').length:0;
  let pad;if(n===7&&q>0&&q*5<=HS){C=q;pad=parseFloat(st.paddingLeft)||0}else{C=TALL?b:Math.floor(Math.min(b,HS/5));pad=Math.floor((W-7*C)/2)}
  CX=pad+3.5*C;CY=TALL?Math.round(HS/2):2.5*C;
  sectie.style.setProperty('--q',C+'px');sectie.style.setProperty('--pad',pad+'px');
}
function size(){D=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;HS=Math.min(H,laag.clientHeight||H);cv.width=Math.round(W*D);cv.height=Math.round(H*D);raster();P=-1}

function lines(sp,off,al,u,cx,cy,offy){if(offy===undefined)offy=off;
  al*=layer;if(al<.01)return;ctx.globalAlpha=al;ctx.strokeStyle=GRID;ctx.lineWidth=1;ctx.beginPath();
  // 1px-lijn op hele pixels, zoals de site
  const st=sp*u;for(let x=cx+off*u-Math.ceil((cx+off*u)/st)*st;x<=W;x+=st){const X=Math.round(x)+.5;ctx.moveTo(X,0);ctx.lineTo(X,H)}
  for(let y=cy+offy*u-Math.ceil((cy+offy*u)/st)*st;y<=H;y+=st){const Y=Math.round(y)+.5;ctx.moveTo(0,Y);ctx.lineTo(W,Y)}ctx.stroke();ctx.globalAlpha=1;
}
let layer=1;
const OFF={12:6,4:2,2:0,1:0};

function draw(p){
  const u=C/4,cx=CX,cy=CY;
  const seg=Math.min(p*LAST,LAST-1e-6),i=Math.floor(seg),t=cl((seg-i-.2)/.8);
  const a=F[i],b=F[i+1],split=a[0].s!==b[0].s,fin=i+1===LAST;
  ctx.setTransform(D,0,0,D,0,0);ctx.fillStyle=BG;ctx.fillRect(0,0,W,H);

  // fasen: raster verfijnen, blok opdelen, verplaatsen, (slot) raster weg en kader
  const tSub=split?cl(t/.2):1,tCut=split?cl((t-.2)/.2):1,t0=split?.4:0,t1=fin?.8:1;
  const tMove=cl((t-t0)/(t1-t0)),tEnd=fin?cl((t-.8)/.2):0;
  const gs=b[0].s;
  // scène 1 begint op een groot raster (het blok is één vak); het raster verfijnt zodra de blokjes verdwijnen
  const ga=i===0?12:a[0].s;
  // scène 3: raster en vormen verkleinen samen rond de hoek van de eerste vorm
  // slot: alles verkleint samen rond het midden, het raster vervaagt, het kader verschijnt
  const zoom=i===4||i===5,PX=i===4?18:0,PY=i===4?10:0,sc=i===4?lerp(1,.5,ease(cl(t/.34))):i===5?lerp(1,.43,ease(cl(t/.8))):1;
  const ez=i===5?ease(cl(t/.8)):0; // laatste stap: opstelling schuift ook naar het midden van het kader
  // tekstmoment tussen de woning rechtsonder en de acht vormen (25 dec): raster binnen het vierkant van 12u weg en tekst erin (.40–.53), rust (tot .77), tekst weg terwijl raster en vormen terugkomen (.77–.97); rondom en op de rand blijft het raster staan
  const tIn=i===4?ease(cl((t-.4)/.13)):0,tekst=tIn*(1-ease(cl((t-.77)/.13))),rst=1-tIn*(1-ease(cl((t-.77)/.17)));
  // blokcijfers liggen onder het raster: de rasterlijnen lopen door. Na 50 verkleinen ze mee met het raster en vervagen
  {let g='';if((i===0&&t>.85)||(i===1&&t<=.3))g='10';else if(i===1&&t<=.65)g='20';else if(i===1||(i===2&&t<=.35))g='30';
   else if(i===2||(i===3&&t<=.35))g='40';else if(i===3||(i===4&&t<.3))g='50';
   if(g){ctx.save();if(i===4)ctx.globalAlpha=1-ease(cl(t/.28));digits(g,cx+PX*(1-sc)*u,cy+PY*(1-sc)*u,u*sc,TALL);ctx.restore()}}
  // renvooi: de tekstvelden zijn samengevoegde rastervakken, de rasterlijnen stoppen aan de rand
  const V=renvooi(seg,cx+PX*(1-sc)*u*(i===4),cy+PY*(1-sc)*u*(i===4),i===4?u*sc:u,i===4?sc:1,i===4?1-ease(cl(t/.28)):i>4?0:1);
  const F2=V.fields;
  const allLines=()=>{
  if(zoom)lines(a[0].s*sc,PX,i===5?1-ez:1,u,cx,cy,i===5?-ez*sc:PY);
    else lines(ga,OFF[ga],1-tEnd,u,cx,cy);
    if(i===0)lines(4,OFF[4],ease(cl(t/.8)),u,cx,cy); // het kleinere raster verschijnt terwijl het vierkant krimpt
    if(!zoom&&split)lines(gs,OFF[gs],tSub*(1-tEnd),u,cx,cy);
  };
  const vx=Math.round(cx-6*u)+1,vy=Math.round(cy-6*u)+1,vw=Math.round(cx+6*u)-vx,vh=Math.round(cy+6*u)-vy; // binnen de randlijnen van het vierkant
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);for(const f of F2)ctx.rect(f.x,f.y,f.w,f.h);if(rst<1)ctx.rect(vx,vy,vw,vh);ctx.clip('evenodd');allLines();ctx.restore();
  if(rst<1){ctx.save();ctx.beginPath();ctx.rect(vx,vy,vw,vh);ctx.clip();layer=rst;allLines();layer=1;ctx.restore()}
  for(const f of F2)if(f.a<.99){ctx.save();ctx.beginPath();ctx.rect(f.x,f.y,f.w,f.h);ctx.clip();layer=1-f.a;allLines();layer=1;ctx.restore()}

  // kader = het grote vierkant uit beeld 1 (12u), in het grote raster van scène 1
  // kader + groot raster om het laatste beeld (zoals het SketchUp-bovenaanzicht)
  if(tEnd>0){const l=cx-6*u,tp=cy-6*u,s=12*u;lines(12,6,tEnd,u,cx,cy);ctx.globalAlpha=tEnd;
    ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.strokeRect(l,tp,s,s);ctx.globalAlpha=1}

  const R=[];
  if(i===0){
    // scène 1: blokjes verdwijnen een voor een, tot er een over is
    // scène 1 (zoals op de site): het hele vierkant verkleint vloeiend naar de middelste unit
    const k=lerp(1,1/3,ease(t));R.push({x:-6*k,y:-6*k,s:12*k,o:1});
  }else if(i===1){
    // van 1 naar 3: U-01 hard onder de kern; dan schuift alles één vak omhoog en komt U-02 er onderaan bij
    const op=4*ease(cl((t-.65)/.2));R.push({x:-2,y:-2-op,s:4,o:1});
    if(t>.3)R.push({x:-2,y:2-op,s:4,o:1});if(t>=.85)R.push({x:-2,y:2,s:4,o:1});
  }else if(i===2||i===3){
    // 40 en 50: de staaf blijft in het midden staan, er komt hard één blokje bij
    b.forEach((q,k)=>{if(k<a.length||t>.35)R.push({x:q.x,y:q.y,s:4,o:1})});
  }else if(i===4){
    // raster en vorm verkleinen samen; de vorm landt op zijn plek als achtste, na het tekstmoment komen de andere zeven er hard bij: eerst de vormen buiten het tekstvlak, daarna die eronder
    a.forEach(q=>R.push({x:PX+sc*(q.x-PX),y:PY+sc*(q.y-PY),s:4*sc,o:1}));
    [[11,12,13,14],[0,1,2,3],[15,16,17,18,19],[8,9,10],[4,5,6,7],[25,26,27,28,29],[20,21,22,23,24]].forEach((ks,n)=>{if(t>[.79,.82,.85,.9,.92,.94,.96][n])ks.forEach(k=>R.push({x:b[k].x,y:b[k].y,s:2,o:1}))});
  }else if(i===5){
    a.forEach(q=>R.push({x:q.x*sc,y:(q.y-ez)*sc,s:2*sc,o:1}));
  }
  // acht = 1 in het beeld met de acht vormen: naden als het raster; het kruis van de gelande vorm van 50 m² gaat van het bovenste naar het onderste blok
  const acht=i===4?cl((t-.3)/.05):i===5?1:0;
  // vakvulling; bij de acht vormen op hele pixels, zodat er geen donker randje buiten de rasterlijn valt
  const vak=q=>{if(acht<1){ctx.fillRect(cx+q.x*u-.3,cy+q.y*u-.3,q.s*u+.6,q.s*u+.6);return}const x=Math.round(cx+q.x*u),y=Math.round(cy+q.y*u);ctx.fillRect(x,y,Math.round(cx+(q.x+q.s)*u)-x,Math.round(cy+(q.y+q.s)*u)-y)};
  ctx.fillStyle=INK;for(const q of R){if(q.o<.01)continue;ctx.globalAlpha=q.o;vak(q)}ctx.globalAlpha=1;
  // renvooi-tekens: koppelunits lichter, technische kern met kruis; ook bij de acht vormen (beeld 6). Op weg naar het rustbeeld worden ze weer zwart
  {const k=i===5?1-ez:i===0?cl((t-.85)/.12):1;if(k>.01){ctx.globalAlpha=k;
    const soort=(q,n)=>i===0?'T':i===1?(n?'':'T'):i===5?TEKEN[a[n].x+','+a[n].y]:n<5?['','T','','K','K'][n]:TEKEN[q.x+','+q.y];
    const L=i===0?[{x:-2,y:-2,s:4}]:R;
    ctx.fillStyle=MID;L.forEach((q,n)=>{if(soort(q,n)==='K')vak(q)});
    L.forEach((q,n)=>{if(soort(q,n)==='T'){ctx.globalAlpha=i===4&&n===1?k*(1-acht):k;kruis(cx+q.x*u,cy+q.y*u,q.s*u,Math.min(1.5,Math.max(.8,q.s*u*.03)))}});
    if(i===4&&acht>0){const q=R[2];ctx.globalAlpha=acht;kruis(cx+q.x*u,cy+q.y*u,q.s*u,Math.min(1.5,Math.max(.8,q.s*u*.03)))}
    ctx.globalAlpha=1;ctx.fillStyle=INK}}
  // naden: het raster loopt door de blokjes, in papierkleur, alleen binnen de vormen; bij de acht vormen in de kleur en dikte van het raster (dekkend)
  const sa=i===0?0:i===5?1-ez:1;
  if(sa*(1-acht)>.01){ctx.save();ctx.beginPath();for(const q of R)if(q.o>.5)ctx.rect(cx+q.x*u,cy+q.y*u,q.s*u,q.s*u);ctx.clip();
    ctx.globalAlpha=sa*(1-acht)*.9;ctx.strokeStyle=BG;ctx.lineWidth=1.2;ctx.beginPath();
    for(const q of R)if(q.o>.5)ctx.rect(cx+q.x*u,cy+q.y*u,q.s*u,q.s*u);ctx.stroke();ctx.restore()}
  if(sa*acht>.01){ctx.globalAlpha=sa*acht;ctx.strokeStyle=NAAD;ctx.lineWidth=1;ctx.beginPath(); // 1px op hele pixels, zoals lines()
    for(const q of R){const x=Math.round(cx+q.x*u)+.5,y=Math.round(cy+q.y*u)+.5;ctx.rect(x,y,Math.round(cx+(q.x+q.s)*u)+.5-x,Math.round(cy+(q.y+q.s)*u)+.5-y)}ctx.stroke();ctx.globalAlpha=1}
  V.draw();
  if(tekst>0)meer(cx,cy,u,INK,tekst);
  // ÉÉN UNIT in het midden van het zwarte vierkant; krimpt mee en verdwijnt
  if(i===0){const side=12*lerp(1,1/3,ease(t))*u;woord('ÉÉN UNIT.',cx,cy,side,1-cl((t-.3)/.3))}
  return t>.5?i+2:i+1;
}

// ---- blokcijfers (22 dec): 3 vakken breed, 1 vak ertussen = de 7 kolommen van het raster.
// Hoog scherm: 7 vakken hoog. Liggend scherm: 5 vakken hoog. Lichtgrijs, zonder naden, altijd op de rasterlijnen.
const B7={0:'### #.# #.# #.# #.# #.# ###',1:'##. .#. .#. .#. .#. .#. ###',2:'### ..# ..# ### #.. #.. ###',3:'### ..# ..# ### ..# ..# ###',4:'#.# #.# #.# ### ..# ..# ..#',5:'### #.. #.. ### ..# ..# ###'};
const B5={0:'### #.# #.# #.# ###',1:'##. .#. .#. .#. ###',2:'### ..# ### #.. ###',3:'### ..# ### ..# ###',4:'#.# #.# ### ..# ..#',5:'### #.. ### ..# ###'};
function digits(nr,cx,cy,u,tall){const T=tall?B7:B5,n=T===B7?7:5,c=4*u;ctx.fillStyle='#dad8d2';ctx.beginPath(); // ligt onder de rasterlijnen
 
  [...nr].forEach((d,k)=>T[d].split(' ').forEach((row,y)=>[...row].forEach((q,x)=>{if(q==='#')ctx.rect(cx+(x+k*4-3.5)*c-.4,cy+(y-n/2)*c-.4,c+.8,c+.8)})));ctx.fill()}
// ---- renvooi (22 dec): titel, tekens, maatvoering en oppervlakte lopen mee met de groei van de vorm
function kruis(x,y,s,w){ctx.save();ctx.strokeStyle=BG;ctx.lineWidth=w||1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+s,y+s);ctx.moveTo(x+s,y);ctx.lineTo(x,y+s);ctx.stroke();ctx.restore()}
// at = moment waarop de stand ingaat; basis = vette bovenste regel
// st = stapel: [sleutel, tekst]; tot = regels onderaan; kh/th/oh = hoogte van bovenste vak, TOTAAL en onderste vak (standaard 2, 1 en 1), zo is het renvooi bij 20, 30, 40 en 50 steeds twee rastervakken hoog; b = omvang van de vorm in u: [links, boven, rechts, onder]
const T1=['T','1X TECHNISCHE KERN T-01'],U1=['U1','1X UNIT U-01'],U2=['U2','1X UNIT U-02'],K1=['K1','1X KOPPELUNIT K-01'],K2=['K2','1X KOPPELUNIT K-01'];
const ST=[
 {at:-1,  basis:'',st:[],tot:[],b:[-2,-2,2,2]},
 {at:.88, basis:'',st:[T1],tot:['TOTAAL 1X UNIT','MAATVOERING 3160 X 3160 MM','OPPERVLAKTE 10 M² BVO'],b:[-2,-2,2,2]},
 {at:1.44,basis:'BASISMODEL A',th:2,oh:2,st:[T1,U1],tot:['TOTAAL 2X UNITS','OPP. 20 M² BVO / 16,0 M² GVO'],b:[-2,-2,2,6]},
 {at:1.72,basis:'BASISMODEL B',oh:2,st:[T1,U1,U2],tot:['TOTAAL 3X UNITS','OPP. 30 M² BVO / 24,2 M² GVO'],b:[-2,-6,2,6]},
 {at:2.48,basis:'BASISMODEL B + 1X K-01',st:[T1,U1,U2,K1],tot:['TOTAAL 4X UNITS','OPP. 40 M² BVO / 32,7 M² GVO'],b:[-2,-6,6,6]},
 {at:3.48,basis:'BASISMODEL B + 2X K-01',kh:1,st:[T1,U1,U2,K1,K2],tot:['TOTAAL 5X UNITS','OPP. 50 M² BVO / 41,2 M² GVO'],b:[-6,-6,6,6]}];
function renvooi(seg,cx,cy,u,m,al){
  if(al<.01)return{fields:[],draw(){}};
  let n=0;ST.forEach((z,k)=>{if(seg>=z.at)n=k});
  const A=ST[Math.max(0,n-1)],Z=ST[n],q=n?ease(cl((seg-Z.at)/.16)):1,q2=n>1?cl(q*2-1):q,c=4*u,tall=TALL;
  const x0=cx-14*u,vrij=(HS/2-14*u/m)*m; // vrije ruimte onder de cijfers op een hoog scherm
  const h=tall?Math.min(vrij/6.4,40*m):u,fs=tall?Math.min(16*m,h*.52,c*.21):Math.min(16*m,c*.1),pad=tall?8*m:.1*c;
  const kop=S=>S.basis?(tall?1:S.kh||2)*h:0,L=S=>kop(S)+S.st.length*h,tot=S=>tall?S.tot.flatMap(v=>v.split(' / ')):S.tot,oh=S=>tall?1:S.oh||1,th=S=>tall?1:S.th||1,R=S=>tot(S).length?(tot(S).length-2+th(S)+oh(S))*h:0; // smal scherm: bvo en gvo onder elkaar
  const Zt=tot(Z),At=tot(A); // hoogte van stapel en totalen
  const bot=cy+10*u,top0=cy+14*u; // liggend: staat op de onderste rasterlijn; staand: hangt onder de cijfers
  const hL=lerp(L(A),L(Z),q),hR=lerp(R(A),R(Z),q),wL=tall?4*c:2*c;
  const box=tall?{x:x0,y:top0,w:7*c,h:Math.max(hL,hR)}:{x:x0,y:bot-hL-hR,w:2*c,h:hL+hR};
  const f=[];if(n)f.push({...box,a:al})
  const font=(z,w,fam)=>{ctx.font=w+' '+z+'px '+fam};
  const clip=(x,y,w,h2,fn)=>{if(w<=0||h2<=0)return;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h2);ctx.clip();fn();ctx.restore()};
  // tekst die wisselt rolt omhoog
  const roll=(o,v,x,base,z,x1,w)=>clip(x1,base-z*1.02,w,z*1.24,()=>{if(o===v||q>=1){ctx.fillText(v,x,base);return}ctx.fillText(o,x,base-q*z*1.25);ctx.fillText(v,x,base+(1-q)*z*1.25)});
  // maatlijnen in het hart van het raster: een half vak buiten de vorm
  const B=Z.b.map((v,k)=>lerp(A.b[k],v,q)),ds=tall?Math.min(16*m,c*.19):fs,rx=cx+(B[2]+2)*u,by=cy+(B[3]+2)*u,mx=cx+(B[0]+B[2])/2*u,my=cy+(B[1]+B[3])/2*u;
  if(n){const w=ds*5;f.push({x:mx-w/2,y:by-ds*1.45,w,h:ds*1.4,a:al},{x:rx-ds*1.45,y:my-w/2,w:ds*1.4,h:w,a:al})}
  return{fields:f,draw(){
    ctx.save();ctx.globalAlpha=al;ctx.fillStyle=ctx.strokeStyle=INK;ctx.textBaseline='alphabetic';ctx.lineWidth=1.5*m;
    if(!n){ctx.restore();return}
    ctx.textAlign='left';
    // kader van het renvooi, rondom gesloten
    clip(box.x-2,box.y-2,box.w+4,box.h+4,()=>{
      const y0=box.y,k=lerp(kop(A),kop(Z),q);
      if(Z.basis){let bz=fs*1.2;font(bz,700,SANS);const w=ctx.measureText(Z.basis).width;if(w>wL-2*pad)bz*=(wL-2*pad)/w;font(bz,700,SANS);clip(x0,y0,wL,k,()=>roll(A.basis,Z.basis,x0+pad,y0+k/2+bz*.36,bz,x0,wL))}
      const lijn=(y,x,w)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.stroke()};
      // stapel: elke nieuwe unit schuift onderaan in
      const sw=Math.min(1.5*fs,h*.62);
      Z.st.forEach(([id,txt],j)=>{const oud=A.st.some(z=>z[0]===id),y=y0+k+j*h,mid=y+h/2;
        clip(x0,y-1,wL,Math.min(h+2,Math.max(0,y0+k+(hL-k)-y+2)),()=>{ctx.save();if(!oud)ctx.translate(-wL*(1-q2),0);
          if(j||k>1)lijn(y,x0,wL);
          ctx.fillStyle=id[0]==='K'?MID:INK;ctx.fillRect(x0+pad,mid-sw/2,sw,sw);if(id==='T')kruis(x0+pad,mid-sw/2,sw,1.1*m);
          ctx.fillStyle=INK;font(fs,500,MONO);ctx.fillText(txt,x0+pad+sw+fs*.75,mid+fs*.34);ctx.restore()})});
      // totalen
      const xT=tall?x0+4*c:x0,yT=tall?y0:y0+hL,wT=tall?3*c:2*c;font(fs,500,MONO);
      if(!tall)lijn(yT,x0,wT);lijn(yT+h*lerp(th(A),th(Z),q),xT,wT); // streep onder TOTAAL
      if(n===1)lijn(yT+2*h,xT,wT); // 10 m²: ook tussen maatvoering en oppervlakte
      Zt.forEach((v,j)=>{const o=At[j]||'',w=ctx.measureText(v).width,g=Math.min(1,(wT-1.6*pad)/w);
        const h0=h*lerp(th(A),th(Z),q),hh=!j?h0:j===Zt.length-1?h*lerp(oh(A),oh(Z),q):h,yj=yT+(j?h0+(j-1)*h:0);
        clip(xT,yj,wT,hh,()=>{ctx.save();if(g<1){ctx.translate(xT+pad,0);ctx.scale(g,1);ctx.translate(-xT-pad,0)}roll(o,v,xT+pad,yj+hh/2+fs*.34,fs,xT,wT/g);ctx.restore()})});
      ctx.strokeRect(box.x+.75*m,box.y+.75*m,box.w-1.5*m,box.h-1.5*m);
      if(tall){ctx.beginPath();ctx.moveTo(x0+4*c,box.y);ctx.lineTo(x0+4*c,box.y+box.h);ctx.stroke()}
    });
    // maatlijnen: haarlijn, getal boven de lijn, stippen alleen aan de uiteinden (totaalmaat)
    const X=v=>cx+v*u,Y=v=>cy+v*u;ctx.globalAlpha=al*(n===1?q:1);ctx.lineWidth=Math.max(.75*m,1/D);ctx.beginPath();
    const ov=.1*c; // de maatlijn loopt iets door voorbij de stippen
    ctx.moveTo(rx,Y(B[1])-ov);ctx.lineTo(rx,Y(B[3])+ov);ctx.moveTo(X(B[0])-(tall?ov:Math.min(ov,(B[0]+6)*u)),by);ctx.lineTo(X(B[2])+ov,by);ctx.stroke();
    const dot=Math.max(2.4*m,.026*c);for(const[x,y]of[[rx,Y(B[1])],[rx,Y(B[3])],[X(B[0]),by],[X(B[2]),by]]){ctx.beginPath();ctx.arc(x,y,dot,0,7);ctx.fill()}
    const mm=d=>Math.round(d/4*316)*10+' MM';font(ds,500,MONO);ctx.textAlign='center';
    ctx.fillText(mm(B[2]-B[0]),mx,by-ds*.5);ctx.translate(rx-ds*.5,my);ctx.rotate(-Math.PI/2);ctx.fillText(mm(B[3]-B[1]),0,0);
    ctx.restore()}};
}
// ² zit niet in het sitefont: daar een kleine, verhoogde 2
function sup(v,x,y,size){ctx.fillText(v,x,y)}
// ---- tekst (21 dec): vraag, tellers, antwoord
function big(lines,x,y,size,col,al){if(al<.01)return;ctx.save();ctx.globalAlpha=al;ctx.fillStyle=col;ctx.font='700 '+size+'px '+SANS;
  ctx.textAlign='center';ctx.textBaseline='middle';lines.forEach((l,k)=>{const Y=y+(k-(lines.length-1)/2)*size*1.08;
    if(!l.endsWith('²')){ctx.fillText(l,x,Y);return}
    // ² zit niet in het sitefont: een kleine, verhoogde 2
    const b=l.slice(0,-1),w=ctx.measureText(b).width,f=ctx.font,w2=ctx.measureText('2').width*.55;ctx.textAlign='left';ctx.fillText(b,x-(w+w2)/2,Y);
    ctx.font='700 '+size*.55+'px '+SANS;ctx.fillText('2',x+(w-w2)/2+size*.02,Y-size*.2);ctx.font=f;ctx.textAlign='center'});ctx.restore()}
function counter(str,x,y,size,al){if(al<.01||!str)return;ctx.save();ctx.globalAlpha=al;ctx.fillStyle=INK;ctx.font='500 '+size+'px '+MONO;
  ctx.textAlign='left';ctx.textBaseline='top';if(ctx.letterSpacing!==undefined)ctx.letterSpacing=(size*.06)+'px';ctx.fillText(str,x,y);ctx.restore()}
// intro: volledig zwart vlak, rasterlijnen langs het vierkant verschijnen, daarna verdwijnt alles rond het vierkant
const IN=.1593,UIT=.9348; // intro tot IN, slot vanaf UIT
// slot (28 dec): het rustbeeld met de acht vormen; staat dat stil in beeld, dan speelt de film (img/ontworpen/blokjes.mp4) zichzelf af in het kader
// en eindigt op de foto. Terugscrollen zet alles terug. Klik of spatie op het kader: pauze / verder / opnieuw.
const START=.35,stage=sectie.querySelector('.ow-stage');let aan=false;
const film=document.createElement('button');film.type='button';film.className='ow-film';film.setAttribute('aria-label','Animatie van de combinaties naar de gebouwde woning. Klik om te pauzeren of opnieuw af te spelen.');
film.innerHTML='<video muted playsinline preload="none" src="img/ontworpen/blokjes.mp4?v=2"></video><div class="ow-baan">'+['noord','west','zuid','oost'].map((f,k)=>'<div class="ow-z ow-z'+k+'"><img alt="Gebouwde referentiewoning, '+['zwarte en houten','houten en paars-groene','paars-groene en aluminium','aluminium en zwarte'][k]+' module" loading="lazy" src="img/ontworpen/slot-'+f+'.webp"></div>').join('')+'</div><span class="mono">Tik om af te spelen</span>';
stage.appendChild(film);
// 29 dec: na de film draait de woning om haar as. De vier foto's zijn de vier zijden van een kubus (noord, west, zuid, oost);
// op elke hoek komt dezelfde module samen: hout | hout, paars | paars, grijs | grijs, zwart | zwart.
// film (29 dec): staat 1,6 s stil op de blokjes en 1,6 s op de zwarte woning; daarna één doorlopende beweging (omhoog op de plint, materialen, noordfoto).
// De foto zit niet in de film: mee() laat de noordzijde van de kubus zelf opkomen, gelijk met de camerabeweging in de film. VANAF = begin van die beweging in de film, daarna in seconden.
let pos=0,doel=0,klok=0,raf=0;const RUST=1900,DRAAI=1400,OPKOMST=0,VANAF=9.9333,BEWEEG=6.4,FOTO=[2.9,5.6],baan=film.querySelector('.ow-baan'),zijden=[...baan.children];
const wijs=document.createElement('div');wijs.className='ow-wijs mono';wijs.setAttribute('role','group');wijs.setAttribute('aria-label','Zijde van de woning');
// elk woord hoort bij een module: zwart = noord, hout = oost, paars/groen = zuid, aluminium = west. Op elke foto staan er twee: links en rechts van het kader.
wijs.innerHTML='<button type="button" data-d="-1"></button><button type="button" data-d="1"></button>';stage.appendChild(wijs);
// drie toetsen onder het kader: terug, stop/start, verder. De kubus blijft draaien tot stop, een pijl, een woord of de foto wordt aangeklikt.
const toets=document.createElement('div');toets.className='ow-toets';toets.setAttribute('role','group');toets.setAttribute('aria-label','Woning draaien');
toets.innerHTML='<button type="button" data-d="-1" aria-label="Terug"><svg viewBox="0 0 20 20"><path class="l" d="M16 10H4.5M9 5.5 4.5 10 9 14.5"/></svg></button><button type="button" class="ow-stop"><svg viewBox="0 0 20 20"><path d="M6 6h8v8H6z"/></svg></button><button type="button" data-d="1" aria-label="Verder"><svg viewBox="0 0 20 20"><path class="l" d="M4 10h11.5M11 5.5l4.5 4.5-4.5 4.5"/></svg></button>';stage.appendChild(toets);
let auto=false;
const mod=(a,n)=>((a%n)+n)%n,zacht=t=>t<.5?4*t*t*t:1-((2-2*t)**3)/2;
function zet(q){pos=q;const w=film.clientWidth;
  zijden.forEach((z,k)=>{let d=mod(q-k,4);if(d>2)d-=4; // afstand tot deze zijde, in kwartslagen
    const zien=Math.abs(d)<1;z.style.visibility=zien?'visible':'hidden';if(!zien)return;
    // kubus: de as staat vast, dus de hoek die naar voren draait komt boven en onder buiten het kader
    const terug=w/2;
    // perspectief per zijde: Safari negeert 'perspective' op een <button> (het kader)
    z.style.transform='perspective(calc(var(--q) * 9.5)) translateZ('+(-terug)+'px) rotateY('+(-90*d)+'deg) translateZ('+w/2+'px)';
    z.style.setProperty('--schaduw',.42*Math.sin(Math.PI/2*Math.min(1,Math.abs(d)))**1.5)});merk()}
const WIND=['Noord','Oost','Zuid','West'];let mk=-1;
function merk(){const k=mod(Math.round(pos),4);if(k===mk)return;mk=k;[...wijs.children].forEach((b,j)=>{b.textContent=WIND[mod(k+j,4)];b.setAttribute('aria-label',b.textContent+(j?', draai verder':', draai terug'))})}
function draai(naar,klaar){cancelAnimationFrame(raf);doel=naar;if(RM){zet(naar);if(klaar)klaar();return}
  const van=pos,t0=performance.now(),duur=DRAAI*Math.sqrt(Math.max(1,Math.abs(naar-van)));
  const stap=n=>{const t=cl((n-t0)/duur);zet(lerp(van,naar,zacht(t)));if(t<1)raf=requestAnimationFrame(stap);else{zet(mod(naar,4));doel=pos;if(klaar)klaar()}};raf=requestAnimationFrame(stap)}
function ronde(w){clearTimeout(klok);klok=setTimeout(()=>{if(aan&&auto)draai(Math.round(pos)+1,()=>{if(auto)ronde(RUST)})},w)}
function loop(v,w){auto=v;clearTimeout(klok);const b=toets.children[1];b.querySelector('path').setAttribute('d',v?'M6 6h8v8H6z':'M7 5v10l7.5-5z');b.setAttribute('aria-label',v?'Stop':'Start');if(v)ronde(w)}
function stapje(d){loop(false);film.classList.add('zet');draai(Math.round(doel)+d)}
const noord=zijden[0].firstElementChild,glad=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)};let mr=0;
function mee(){cancelAnimationFrame(mr);if(!aan||film.classList.contains('foto'))return;const t=vid.currentTime-VANAF,z=glad(t,0,BEWEEG);
  baan.style.opacity=glad(t,FOTO[0],FOTO[1]);noord.style.transform='translateX('+(-4.2*z)+'%) scale('+(1+.053*z)+')';if(!vid.paused&&!vid.ended)mr=requestAnimationFrame(mee)}
function los(){cancelAnimationFrame(mr);baan.style.opacity='';noord.style.transform=''}
function rond(){los();film.classList.add('foto');wijs.classList.add('aan');toets.classList.add('aan');zet(0);doel=0;clearTimeout(klok);klok=setTimeout(()=>{if(!aan)return;film.classList.add('zet');loop(!RM,RUST)},RM?0:OPKOMST)}
function sluit(){los();clearTimeout(klok);cancelAnimationFrame(raf);film.classList.remove('foto','zet');wijs.classList.remove('aan');toets.classList.remove('aan');auto=false;zet(0);doel=0}
let tik=-999;for(const g of[wijs,toets])g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.d)stapje(+b.dataset.d);else if(e.timeStamp-tik>350){tik=e.timeStamp;loop(!auto,150)}}); // links = terug, rechts = verder; tik: een dubbelklik telt als één keer stop of start
const vid=film.querySelector('video');vid.muted=true;
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){zijden.forEach(z=>{z.firstElementChild.loading='eager'});vid.preload='auto';if(!aan)vid.load();o.disconnect()}},{rootMargin:'100% 0px'}).observe(sectie);
function maat(){const h=(aan&&TALL?14:6)*C/4;film.style.left=CX-h-1+'px';film.style.top=CY-h-1+'px';film.style.width=film.style.height=2*h+2+'px';
  wijs.style.left=CX-h-1+'px';wijs.style.top=CY-h-1+'px';wijs.style.width=wijs.style.height=2*h+2+'px';toets.style.left=CX+'px';toets.style.top=CY+h+1+'px';wijs.classList.toggle('smal',CX-h<C*.5+70);zet(pos)}
function speel(){sluit();film.classList.remove('wacht');const r=vid.play();if(r)r.catch(()=>{if(aan)film.classList.add('aan','wacht')})}
function start(){if(aan)return;aan=true;if(RM){film.classList.add('aan');maat();rond();P=-1;return}vid.currentTime=0;speel()}
function stop(){if(!aan)return;aan=false;vid.pause();sluit();film.classList.remove('aan','wacht');maat()}
vid.addEventListener('playing',()=>{if(!aan){vid.pause();return}film.classList.add('aan');maat();P=-1;frame();mee()});
// lukt direct laden niet (Safari op een server zonder deel-verzoeken), haal het bestand dan in één keer op
vid.addEventListener('error',()=>{if(vid.dataset.heel)return;vid.dataset.heel=1;fetch('img/ontworpen/blokjes.mp4?v=2').then(r=>r.blob()).then(b=>{vid.src=URL.createObjectURL(b);vid.load();if(aan)speel()}).catch(()=>{})});
vid.addEventListener('ended',()=>{if(aan&&!film.classList.contains('foto'))rond()});
film.addEventListener('click',()=>{if(!aan)return;if(RM||film.classList.contains('foto'))stapje(1);else if(vid.paused)speel();else vid.pause()});
function slot(t){
  if(t>=START)start();
  if(!film.classList.contains('aan')){draw(1);return}
  ctx.setTransform(D,0,0,D,0,0);ctx.globalAlpha=1;ctx.fillStyle=BG;ctx.fillRect(0,0,W,H);lines(12,6,1,C/4,CX,CY);
}
// MEER COMBINATIES MOGELIJK. binnen het vierkant van 12u: in het slotkader (licht) en in het tekstmoment voor de acht vormen (donker)
function meer(cx,cy,u,col,al){const z=['MEER','COMBINATIES','MOGELIJK.'];ctx.save();ctx.font='700 100px '+SANS;const m=Math.max(...z.map(x=>ctx.measureText(x).width));ctx.restore();
  big(z,cx,cy,12*u*80/m,col,al)}
// woord in het zwarte vierkant; KUBUS en UNIT krijgen dezelfde lettergrootte (KUBUS vult 80% van de zijde)
function woord(z,cx,cy,side,al){ctx.save();ctx.font='700 100px '+SANS;const w=ctx.measureText('ÉÉN KUBUS.').width;ctx.restore();big([z],cx,cy+side*.012,side*80/w,BG,al)}
function intro(t){
  const u=C/4,cx=CX,cy=CY,l=cx-6*u,tp=cy-6*u,s=12*u;
  ctx.setTransform(D,0,0,D,0,0);ctx.fillStyle=BG;ctx.fillRect(0,0,W,H);
  const gl=ease(cl((t-.32)/.116)),out=ease(cl((t-.7)/.17));
  if(out>0)lines(12,6,out,u,cx,cy); // het grote raster blijft staan
  ctx.fillStyle=INK;ctx.globalAlpha=1-out;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;ctx.fillRect(l,tp,s,s);
  // raster door het vierkant verschijnt mee met het raster eromheen
  big(['ÉÉN BASIS.'],cx,cy,Math.max(30,u*2),BG,cl(t/.087)*(1-cl((t-.233)/.08)));
  woord('ÉÉN KUBUS.',cx,cy,s,cl((t-.36)/.09)*(1-cl((t-.68)/.08))); // met de rasterlijnen
  woord('ÉÉN UNIT.',cx,cy,s,cl((t-.78)/.09)); // met de witte achtergrond
  if(gl>0&&out<1){ctx.globalAlpha=gl*(1-out);ctx.strokeStyle=BG;ctx.lineWidth=2;ctx.beginPath();
    for(const x of[l,l+s]){ctx.moveTo(x,0);ctx.lineTo(x,H)}
    for(const y of[tp,tp+s]){ctx.moveTo(0,y);ctx.lineTo(W,y)}
    ctx.stroke();ctx.globalAlpha=1}
}
// label 003 verschijnt pas als het raster van 7 vakken er staat (scène 1, t = .8)
const strip=sectie.querySelector('.ow-strip'),LABEL=IN+.84/LAST*(UIT-IN);
function prog(){const r=track.getBoundingClientRect();let p=cl(-r.top/Math.max(1,r.height-cv.clientHeight));if(RM)p=p<IN?0:p>UIT?1:IN+Math.round((p-IN)/(UIT-IN)*LAST)/LAST*(UIT-IN);return p}
function frame(){const p=prog();if(p!==P){P=p;if(strip)strip.classList.toggle('on',p>=LABEL);if(p<IN)intro(p/IN);else if(p>UIT)slot((p-UIT)/(1-UIT));else draw((p-IN)/(UIT-IN));if(p<=UIT)stop()}}
const ro=new ResizeObserver(()=>{size();maat();frame()});ro.observe(cv);if(geb)ro.observe(geb);
// direct tekenen bij scrollen (scroll-events lopen al gelijk met het scherm); alleen als de voortgang verandert
addEventListener('scroll',frame,{passive:true});
addEventListener('resize',()=>{size();maat();frame()}); // na gebouwd.js, dat bij resize de hoogte van GEBOUWD zet
if(document.fonts)Promise.all([document.fonts.load('700 100px "Instrument Sans XU"'),document.fonts.load('500 16px "IBM Plex Mono"')]).then(()=>{P=-1;frame()},()=>{});
})();
