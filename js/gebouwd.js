/* XUNITZ sectie 2 — GEBOUWD → BEKLEED: de module bouwt zich op tijdens het scrollen; bij het regelwerk en bij het kozijn wisselt de kop.
   Elk onderdeel krijgt één stap scroll; het raster blijft staan (sticky). */
(function(){
  var track=document.getElementById('g-track'),box=document.getElementById('g-box');
  if(!track||!box)return;
  // lettermaat = werkelijke kolombreedte van het raster, in px (zie --qf in gebouwd.css)
  var sectie=track.closest('.gebouwd'),fase0=document.getElementById('g-gebouwd');
  var qpx=0;
  function zetQ(){var w=parseFloat(getComputedStyle(fase0).gridTemplateColumns);if(w>0){qpx=w;sectie.style.setProperty('--qf',w+'px')}}
  zetQ();addEventListener('resize',zetQ);
  // v94 — in index.html schuift GEBOUWD over de opening (sectie 1) heen en blijft onder de menustrook (½ vak) staan.
  // De opening is daarvoor even lang langer als GEBOUWD hoog is (zie maat() in index.html); GEBOUWD schuift dat stuk omhoog,
  // zodat Bewoond met de menustrook stil blijft staan terwijl GEBOUWD erover komt. Op de werkpagina (geen opening),
  // op smalle schermen en bij 'minder beweging' gebeurt er niets: dan gewoon onder elkaar.
  var opening=sectie.previousElementSibling;
  if(!(opening&&opening.classList.contains('opening')))opening=null;
  var vlakMq=matchMedia('(prefers-reduced-motion:reduce),(max-width:899px),(max-aspect-ratio:1/1)'),kop=0;
  function overOpening(){
    kop=0;sectie.style.marginTop='';sectie.style.removeProperty('--kop');fase0.style.maxHeight=fase0.style.height='';sectie.classList.remove('g-onder-menu');
    if(!opening||vlakMq.matches||!qpx)return;
    kop=0;   // v100: GEBOUWD schuift door tot bovenaan en dekt de menustrook af (zoals gevraagd 14 dec, v96); geen naad meer die in Safari trilt
    sectie.style.setProperty('--kop',kop+'px');
    fase0.style.height=fase0.style.maxHeight=(innerHeight-kop)+'px';   // v101: precies één schermhoogte: dekt Bewoond helemaal af (ook onder rij 5) en blijft tot het eind staan; het raster loopt door tot de onderrand
    sectie.style.marginTop=(-sectie.offsetHeight)+'px';
  }
  overOpening();addEventListener('resize',overOpening);
  // l = lagen [bestand, z] die samen bewegen (z hoger = voor); dx/dy = herkomst in % van het vierkant.
  // Beelden uit één SketchUp-scène (v61). Onderdelen die in het eindbeeld deels verborgen zijn, zijn gesplitst:
  // "-achter" = wat in het eindbeeld bedekt is (lage z), zonder achtervoegsel = wat zichtbaar blijft (hoge z).
  var P=[
    {l:[['010',3]],                 dx:-35,dy:0,   n:'Vloer (SIP)'},
    {l:[['020',4]],                 dx:0,  dy:-25, n:'Vloerregels'},
    {l:[['030',5],['034',9],['036',10]], dx:0,dy:-30, n:'Hoeken'},   // 034/036: voorste kolommen, vóór de wanden
    {l:[['040',6]],                 dx:-25,dy:-8,  n:'Wand'},
    {l:[['050',8]],                 dx:-18,dy:16,  n:'Wand met opening'},   // komt recht van voren (langs de vloerrand) en ligt achter de voorste kolommen 034/036 (z 9 en 10)
    {l:[['060',7]],                 dx:25, dy:0,   n:'Wand'},
    {l:[['070',13]],                dx:0,  dy:-25, n:'Dakregels'},
    {l:[['080',14]],                dx:0,  dy:-35, n:'Dak (SIP)'},
    {l:[['090-achter',15],['090',20]], dx:20, dy:12,  n:'Regelwerk',      f:1},   // vanaf hier BEKLEED
    {l:[['100-achter',16],['100',21]], dx:-15,dy:18,  n:'Gevel\u00ADbekleding', f:1},
    {l:[['110-achter',17],['110',22]], dx:25, dy:0,   n:'Gevel\u00ADbekleding', f:1},
    {l:[['120-achter',18],['120',23]], dx:0,  dy:-30, n:'Dak\u00ADafwerking',   f:1},
    {l:[['055-achter',19],['055',24]], dx:-12,dy:22,  n:'Kozijn',         f:2},   // vanaf hier AFGEWERKT
    {l:[['130',25]],                dx:-14,dy:13,  uit:15, n:'Zetwerk',        f:2},   // uit: verdwijnt terwijl het kader (150) erover schuift, anders blijft er een lichte rand naast het kader   // zetwerk afwatering in de twee voorhoeken: vóór de gevel, onder het kader; komt van voren
    {l:[['150-achter',1]],          dx:0,  dy:0,   n:'Kader',          f:2},   // achterste delen van het kader, onder alles
    {l:[['150',26]],                dx:-15,dy:20,  n:'Kader',          f:2},   // v13: kader hoort nog bij AFGEWERKT
  ];
  var SCHADUW=7.85,LIJNEN=15,KADER=15,KERN=16;   // KERN: na KADER (stap 16), vak groeit naar 5 × 3 met de gerealiseerde woning   // grondschaduw zodra het dak (080) ligt; schetslijnen met het kader (150)
  // teksten die per fase wisselen (kop, fasemarkering, margetekst)
  var fasen=[].slice.call(document.querySelectorAll('[data-fase]')),fase=-1;
  // kaders die van inhoud wisselen vanaf een stap (data-wissel = stap waarop de nieuwe laag verschijnt)
  var wissels=[].slice.call(document.querySelectorAll('[data-wissel]'));
  var els=P.map(function(p){return p.l.map(function(l){var i=new Image();i.src='img/gebouwd/'+l[0]+'.webp?v=112';i.alt='';i.decoding='async';
    i.style.zIndex=l[1];box.appendChild(i);return i})});
  // grondschaduw (uit de export met en zonder schaduw) en schetslijnen onder de kubus, beide onder het model
  var sch=new Image();sch.src='img/gebouwd/schaduw.webp?v=112';sch.alt='';sch.className='g-schaduw';box.appendChild(sch);
  var lijnen=document.createElementNS('http://www.w3.org/2000/svg','svg');lijnen.setAttribute('class','g-lijnen');lijnen.setAttribute('viewBox','0 0 5000 5000');lijnen.setAttribute('aria-hidden','true');
  (function(){   // schetslijnen onder het model: de grondribben doorgetrokken voorbij de drie zichtbare onderhoeken
    // (B links voor, C voor, D rechts achter), in het 5000-raster van de export; elke lijn loopt vanaf de hoek uit naar transparant
    var B=[676,3769],C=[2811,4194],D=[3385,3156],NS='http://www.w3.org/2000/svg',defs=document.createElementNS(NS,'defs'),n=0;
    function r(p,q){var dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy);return [dx/l,dy/l]}
    var bc=r(B,C),cd=r(C,D);
    // [hoek, richting naar buiten, lengte]; de verborgen ribben bij B en D in perspectief, gemeten aan de vloerplaat (010):
    // linkerrib (achter-links → voor-links) en achterrib (achter-links → achter-rechts)
    var li=r([1661,2802],[728,3649]),ac=r([1661,2802],[3348,3055]);
    [[B,[-bc[0],-bc[1]],620],[B,li,520],
     [C,bc,620],[C,[-cd[0],-cd[1]],560],
     [D,cd,520],[D,ac,620]].forEach(function(e){
      var p=e[0],u=e[1],x1=p[0]-u[0]*40,y1=p[1]-u[1]*40,x2=p[0]+u[0]*e[2],y2=p[1]+u[1]*e[2],id='g-sl'+(n++);
      var g=document.createElementNS(NS,'linearGradient');g.id=id;g.setAttribute('gradientUnits','userSpaceOnUse');
      g.setAttribute('x1',x1);g.setAttribute('y1',y1);g.setAttribute('x2',x2);g.setAttribute('y2',y2);
      g.innerHTML='<stop offset="0" stop-color="#0b0b0b" stop-opacity=".7"/><stop offset="1" stop-color="#0b0b0b" stop-opacity="0"/>';
      defs.appendChild(g);
      var ln=document.createElementNS(NS,'line');ln.setAttribute('x1',x1);ln.setAttribute('y1',y1);ln.setAttribute('x2',x2);ln.setAttribute('y2',y2);
      ln.setAttribute('stroke','url(#'+id+')');lijnen.appendChild(ln);
    });
    lijnen.insertBefore(defs,lijnen.firstChild);
  })();
  box.appendChild(lijnen);
  // markering van het HWA-detail op het model: een vierkant om de voorste bovenhoek, in het 5000-raster van de export; verschijnt met het HWA-detail
  var mark=document.createElementNS('http://www.w3.org/2000/svg','svg');mark.setAttribute('class','g-mark');mark.setAttribute('viewBox','0 0 5000 5000');mark.setAttribute('aria-hidden','true');
  mark.innerHTML='<rect x="2598" y="1600" width="500" height="500"/>';box.appendChild(mark);
  // lijn van het vierkant naar de rechterrand van het modelvak, op de rasterlijn tussen rij 2 en 3;
  // het vierkant wordt verticaal gecentreerd op die rasterlijn (opnieuw bij elke maatwijziging)
  var model=box.closest('.g-model'),markR=mark.querySelector('rect'),markLijn=document.createElement('span');
  markLijn.className='g-mark-lijn';markLijn.setAttribute('aria-hidden','true');model.appendChild(markLijn);
  function plaatsMark(){
    var mr=model.getBoundingClientRect(),br=box.getBoundingClientRect();if(!br.height)return;
    var gy=mr.top+qpx;                                        // rasterlijn tussen rij 2 en 3
    markR.setAttribute('y',((gy-br.top)/br.height*5000-250).toFixed(1));
    var xr=br.left+(2598+500)/5000*br.width-mr.left;          // rechterkant van het vierkant
    markLijn.style.left=xr.toFixed(1)+'px';markLijn.style.top=(qpx-0.5).toFixed(1)+'px';markLijn.style.width=Math.max(0,mr.width-xr).toFixed(1)+'px';
  }
  plaatsMark();addEventListener('resize',plaatsMark);;
  // kaders: verschijnen bij de opbouwstap in data-stap en schuiven van rechts naar hun vak
  var kaders=[].slice.call(document.querySelectorAll('[data-stap],[data-weg],[data-uit]'));
  // doorsnede die groeit: eerst alleen de SIP-panelen, daarna komt de gevelbekleding erbij (rechterstrook)
  var groei=[].slice.call(document.querySelectorAll('[data-groei]'));
  // regels die pas bij een latere stap verschijnen (bv. Rc wanden bij de gevelbekleding)
  var regels=[].slice.call(document.querySelectorAll('[data-toon]'));
  var kern=document.getElementById('g-kern'),kernImg=kern&&kern.querySelector('img');
  var nr=document.getElementById('g-nr'),naam=document.getElementById('g-naam'),last=-2;
  // stappenvak: fase, stap en een schuifje met 16 maatstreepjes; slepen, klikken of pijltjes scrollen naar die stap
  var faseNm=document.getElementById('g-fase'),FN=['Gebouwd','Bekleed','Afgewerkt','Gerealiseerd'];
  var schuif=document.getElementById('g-schuif'),schVol=schuif&&schuif.querySelector('.g-sch-vol'),schKnop=schuif&&schuif.querySelector('.g-sch-knop'),maat=[];
  if(schuif){var mt=schuif.querySelector('.g-sch-maat');
    for(var b=0;b<P.length;b++){var m=document.createElement('i');m.style.left=(b/(P.length-1)*100)+'%';if(b===0||b%4===3)m.className='l';mt.appendChild(m);maat.push(m)}}
  var S=parseFloat(track.style.getPropertyValue('--stappen'))||P.length;   // scrollstappen, ook die zonder onderdeel
  var N=P.length,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ease(t){return 1-Math.pow(1-t,3)}
  // doel = de stand die bij de scrollpositie hoort; sp = de getoonde stand.
  // sp volgt het doel met een korte demping (tijdgebaseerd, ook op 120 Hz-schermen gelijk),
  // zodat het model vloeiend beweegt in plaats van mee te springen met elke scrolltik.
  var sp=-1,doel=0,tVorig=0,loopt=false,TAU=110;
  function meet(){
    var r=track.getBoundingClientRect(),run=Math.max(1,track.offsetHeight-innerHeight);
    if(reduce)return S;
    if(voorloop()){
      // v102: in index.html bouwt de vloer (stap 01) zich al op terwijl GEBOUWD over Bewoond omhoog schuift (laatste halve scherm);
      // zodra het raster bovenaan staat, is stap 01 klaar en lopen stap 02–17 over de rest van de scroll
      if(r.top>kop)return Math.max(0,1-(r.top-kop)/(innerHeight*.5));
      return Math.min(S,1+((kop-r.top)/run)*(S-1)*1.08);
    }
    return Math.min(S,Math.max(0,((kop-r.top)/run)*S*1.08));
  }
  function voorloop(){return !!opening&&!vlakMq.matches}
  function stap(nu){
    var dt=tVorig?Math.min(64,nu-tVorig):16;tVorig=nu;
    sp+=(doel-sp)*(1-Math.exp(-dt/TAU));
    if(Math.abs(doel-sp)<0.002){sp=doel;loopt=false;tVorig=0}
    draw(sp);
    if(loopt)requestAnimationFrame(stap);
  }
  function volg(){
    doel=meet();
    if(sp<0||reduce){sp=doel;draw(sp);return}   // eerste beeld en 'minder beweging': direct
    if(!loopt){loopt=true;requestAnimationFrame(stap)}
  }
  function draw(pr){
    for(var i=0;i<N;i++){
      var t=ease(Math.min(1,Math.max(0,pr-i))),o=P[i].uit?t*(1-ease(Math.min(1,Math.max(0,pr-P[i].uit)))):t,tr='translate('+(P[i].dx*(1-t))+'%,'+(P[i].dy*(1-t))+'%)';
      for(var j=0;j<els[i].length;j++){els[i][j].style.opacity=o;els[i][j].style.transform=tr}
    }
    sch.style.opacity=ease(Math.min(1,Math.max(0,(pr-SCHADUW)/0.6)));
    lijnen.style.opacity=ease(Math.min(1,Math.max(0,(pr-LIJNEN-0.6)/0.4)));
    // bovenkant van de gevelbekleding (g-mat, 2 vakken hoog) t.o.v. zijn eindplek, in vakken
    var mat=document.getElementById('g-mat'),matOp=9;
    if(mat){var tm=ease(Math.min(1,Math.max(0,pr-(+mat.getAttribute('data-stap')))));matOp=(1-tm)*2.2}
    kaders.forEach(function(k){
      var heeftStap=k.hasAttribute('data-stap'),s=+k.getAttribute('data-stap'),t=heeftStap?ease(Math.min(1,Math.max(0,pr-s))):1,van=k.getAttribute('data-van');
      var x=0,y=0;
      if(!heeftStap){}                                 // staat er vanaf het begin (bv. SIPS)
      else if(van==='achter'){x=-(1-t)*100*(+k.getAttribute('data-ver')||1)}   // onder het model vandaan; data-ver = aantal vakken
      else if(van==='onder'){y=(1-t)*110;k.style.opacity=t}   // van onderen omhoog; onzichtbaar tot de stap
      else if(van==='boven'){y=-(1-t)*100;k.style.opacity=t}  // van één vak hoger naar beneden
      else if(van==='links'){x=-(1-t)*100;k.style.opacity=t}  // van één vak links binnen
      else{x=(1-t)*250;k.style.opacity=t}              // van rechts binnen
      if(k.hasAttribute('data-op')){                   // daarna nog een verschuiving omhoog, in vakken
        var t2=ease(Math.min(1,Math.max(0,pr-(+k.getAttribute('data-op')))));
        y+=(1-t2)*(+k.getAttribute('data-dy'))*100;
      }
      // Rc wordt door de gevelbekleding één vak omhoog geduwd; in px van precies één rastervak,
      // want het kader is 1 px hoger dan het vak (rand op de rasterlijn) en -100% zou 1 px te ver gaan
      var duw=k.hasAttribute('data-duw')?-Math.min(1,Math.max(0,1-matOp))*qpx:0;
      // data-weg: vanaf die stap schuift het kader één vak omhoog en verdwijnt
      if(k.hasAttribute('data-weg')){
        var tw=ease(Math.min(1,Math.max(0,pr-(+k.getAttribute('data-weg')))));
        duw-=tw*qpx;
        var basis=(!heeftStap||van==='achter')?1:t;
        k.style.opacity=basis*(1-tw);
        k.style.visibility=tw>=0.999?'hidden':'';
      }
      // data-uit: vanaf die stap vervaagt het kader ter plekke (bij het kader blijven alleen model en HWA over)
      if(k.hasAttribute('data-uit')){
        var tu=ease(Math.min(1,Math.max(0,pr-(+k.getAttribute('data-uit')))));
        var bu=(!heeftStap||van==='achter')?1:t;
        k.style.opacity=bu*(1-tu);
        k.style.visibility=tu>=0.999?'hidden':'';
      }
      k.style.transform='translate('+x+'%,'+y+'%)'+(duw?' translateY('+duw.toFixed(2)+'px)':'');
    });
    groei.forEach(function(g){
      var t=ease(Math.min(1,Math.max(0,pr-(+g.getAttribute('data-groei')))));
      g.style.clipPath='inset(0 '+((1-t)*11.8).toFixed(2)+'% 0 0)';
    });
    regels.forEach(function(r){
      r.style.opacity=ease(Math.min(1,Math.max(0,pr-(+r.getAttribute('data-toon')))));
    });
    // data-wissel="10,15": laag 1 vanaf stap 10, laag 2 vanaf stap 15
    wissels.forEach(function(w){
      var n=0,l=w.querySelectorAll('.g-laag');
      w.getAttribute('data-wissel').split(',').forEach(function(s){if(pr>=+s-0.02)n++});
      for(var j=0;j<l.length;j++){if(l[j].classList.contains('on')!==(j===n))l[j].classList.toggle('on',j===n)}
    });
    // bij het kader (stap 16): alle vier gevels vervagen
    if(mat){var tk=ease(Math.min(1,Math.max(0,pr-KADER))),mv=mat.querySelectorAll('.g-mat-v');
      for(var j=0;j<mv.length;j++)mv[j].style.opacity=1-tk;}
    // HWA-detail: verschijnt alleen bij het kader en groeit in k6–7, r3–4 vanuit één vak (linksboven) naar 2×2
    var tKern=ease(Math.min(1,Math.max(0,pr-KERN))),nKern=1-tKern;   // bij de kern verdwijnen HWA-label, -detail en markering
    mark.style.opacity=markLijn.style.opacity=ease(Math.min(1,Math.max(0,pr-KADER)))*nKern;
    var hl=document.getElementById('g-hwa-label');
    if(hl){var tl=ease(Math.min(1,Math.max(0,pr-KADER)));hl.style.opacity=tl;hl.style.visibility=tl>0?'':'hidden';hl.style.transform='';}   // HWA blijft op zijn plek; het kernvak schuift er overheen
    var hg=document.getElementById('g-hoek2');
    if(hg){var th=ease(Math.min(1,Math.max(0,pr-KADER)));
      hg.style.opacity=th*nKern;hg.style.visibility=th*nKern>0?'':'hidden';
      hg.style.transform=th<1?'scale('+(0.5+0.5*th).toFixed(4)+')':'';}
    // GEÏNTEGREERD: het vak verschijnt op de plek van het modelvak (3 × 3) en groeit naar rechts tot 4 × 3; daarna komt de kern erin
    if(kern){
      var tg=ease(Math.min(1,Math.max(0,(pr-KERN)/0.7))),ti=ease(Math.min(1,Math.max(0,(pr-KERN-0.75)/0.25)));
      kern.style.visibility=pr>KERN+0.001?'visible':'hidden';
      kern.style.opacity=Math.min(1,Math.max(0,(pr-KERN)/0.15));
      kern.style.width=((3+4*tg)*qpx+1).toFixed(2)+'px';kern.style.height=((3+2*tg)*qpx+1).toFixed(2)+'px';   // v15: van 3 × 3 (k2–4, r2–4) naar 7 × 5 (k1–7, r1–5)
      kern.style.marginLeft=((1-tg)*qpx).toFixed(2)+'px';kern.style.marginTop=((1-tg)*qpx).toFixed(2)+'px';
      sectie.classList.toggle('g-vol',pr>=KERN+0.7);   // kopvak doorzichtig zodra de foto het raster vult
      if(kernImg)kernImg.style.opacity=ti;
      var onderdeel=document.querySelector(".g-onderdeel");if(onderdeel)onderdeel.style.opacity=1-Math.min(1,Math.max(0,(pr-KERN)/0.15));   // navigatiebox verdwijnt zodra het vak groeit
    }
    // naam van het onderdeel dat er het laatst bij kwam
    var cur=Math.max(0,Math.min(N-1,Math.ceil(pr)-1));   // v102: het navigatievak toont altijd tekst, ook vóór de eerste stap (stap 01)
    var f=cur>=0&&P[cur].f?P[cur].f:0;
    if(pr>=KERN+0.7)f=3;   // v13: GEREALISEERD pas als het vak volgroeid is (6 × 4), vlak voor de foto
    if(f!==fase){fase=f;fasen.forEach(function(el){el.classList.toggle('on',+el.getAttribute('data-fase')===f)})}
    if(cur!==last){last=cur;
      nr.innerHTML=cur<0?'':'<b>'+String(cur+1).padStart(2,'0')+'</b> / '+String(N).padStart(2,'0');   // actieve stap zwart, totaal grijs
      naam.textContent=cur<0?'':P[cur].n;
      if(faseNm)faseNm.textContent=cur<0?'':FN[f];
      for(var j=0;j<maat.length;j++)maat[j].classList.toggle('on',j<=cur);
      if(schuif)schuif.setAttribute('aria-valuenow',Math.max(1,cur+1));}
    // schuifje volgt de getoonde stand vloeiend
    if(schuif){var pos=Math.min(1,Math.max(0,(pr-1)/(N-1)))*100;schVol.style.width=pos+'%';schKnop.style.left=pos+'%';}
  }
  // bediening van het schuifje: naar stap k scrollen (k = 1..N); tijdens slepen direct, bij klik of toets vloeiend
  function naarStap(k,direct){
    k=Math.max(1,Math.min(N,k));
    var r=track.getBoundingClientRect(),run=Math.max(1,track.offsetHeight-innerHeight),top=r.top+scrollY-kop;
    var y=voorloop()?(k<=1?top:top+(k-1-0.02)/((S-1)*1.08)*run):top+(k-0.02)/(S*1.08)*run;   // v102: zelfde verdeling als meet()
    scrollTo({top:y,behavior:direct?'auto':'smooth'});   // net vóór het eind van stap k, zodat afronding nooit naar k+1 springt
  }
  if(schuif){
    var sleept=false;
    function kVan(e){var r=schuif.getBoundingClientRect();return Math.round(Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))*(N-1))+1}
    schuif.addEventListener('pointerdown',function(e){sleept=true;schuif.setPointerCapture(e.pointerId);naarStap(kVan(e),false);e.preventDefault()});
    schuif.addEventListener('pointermove',function(e){if(sleept)naarStap(kVan(e),true)});
    schuif.addEventListener('pointerup',function(){sleept=false});
    schuif.addEventListener('pointercancel',function(){sleept=false});
    schuif.addEventListener('keydown',function(e){
      var nu=Math.max(1,last+1),k=null;
      if(e.key==='ArrowRight'||e.key==='ArrowUp')k=nu+1;else if(e.key==='ArrowLeft'||e.key==='ArrowDown')k=nu-1;
      else if(e.key==='Home')k=1;else if(e.key==='End')k=N;
      if(k!==null){e.preventDefault();naarStap(k,false)}
    });
  }
  addEventListener('scroll',volg,{passive:true});
  addEventListener('resize',function(){sp=-1;volg()});
  volg();
})();
