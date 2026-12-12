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
  // k = bestand, z = laag (hoger = voor), dx/dy = herkomst in % van het vierkant
  var P=[
    {k:'010',z:2, dx:-35,dy:0,   n:'Vloer (SIP)'},
    {k:'020',z:3, dx:0,  dy:-25, n:'Vloerregels'},
    {k:'030',z:4, dx:0,  dy:-30, n:'Hoeken'},
    {k:'040',z:5, dx:-25,dy:-8,  n:'Wand'},
    {k:'050',z:6, dx:-12,dy:22,  n:'Wand met opening'},
    {k:'060',z:8, dx:25, dy:0,   n:'Wand'},
    {k:'070',z:9, dx:0,  dy:-25, n:'Dakregels'},
    {k:'080',z:10,dx:0,  dy:-35, n:'Dak (SIP)'},
    {k:'090',z:11,dx:20, dy:12,  n:'Regelwerk',      f:1},   // vanaf hier BEKLEED
    {k:'100',z:12,dx:-15,dy:18,  n:'Gevel\u00ADbekleding', f:1},
    {k:'110',z:13,dx:25, dy:0,   n:'Gevel\u00ADbekleding', f:1},
    {k:'120',z:14,dx:0,  dy:-30, n:'Dak\u00ADafwerking',   f:1},
    {k:'055',z:7, dx:-12,dy:22,  n:'Kozijn',         f:2},   // vanaf hier AFGEWERKT
    {k:'130',z:15,dx:0,  dy:-20, n:'Zetwerk',        f:2},
    {k:'145',z:1, dx:-20,dy:-15, n:'Kader',          f:2},   // achterkader, laag onder alles
    {k:'150',z:16,dx:-15,dy:20,  n:'Kader',          f:2},
    {k:'160',z:5, dx:-14,dy:-20, n:'Binnen\u00ADafwerking', f:2, m:1}  // m:1 = binnen het silhouet (masker)
  ];
  // teksten die per fase wisselen (kop, fasemarkering, margetekst)
  var fasen=[].slice.call(document.querySelectorAll('[data-fase]')),fase=-1;
  // kaders die van inhoud wisselen vanaf een stap (data-wissel = stap waarop de nieuwe laag verschijnt)
  var wissels=[].slice.call(document.querySelectorAll('[data-wissel]'));
  // hemelwaterafvoer: geanimeerde WebP die één keer speelt. Elke start krijgt een nieuwe blob-URL, zodat hij vooraan begint.
  var hwa=document.getElementById('g-hwa'),hwaStap=hwa?+hwa.closest('[data-stap]').getAttribute('data-stap'):0,hwaGespeeld=false,hwaBlob=null,hwaUrl=null,hwaStil=hwa?hwa.getAttribute('src'):'';
  if(hwa&&window.fetch){fetch(hwa.getAttribute('data-anim')).then(function(r){return r.ok?r.blob():null}).then(function(b){hwaBlob=b;if(b&&sp>=0)draw(sp)}).catch(function(){})}
  function hwaStart(){if(!hwaBlob)return false;if(hwaUrl)URL.revokeObjectURL(hwaUrl);hwaUrl=URL.createObjectURL(hwaBlob);hwa.src=hwaUrl;return true}
  var els=P.map(function(p){var i=new Image();i.src='img/gebouwd/'+p.k+'.webp';i.alt='';i.decoding='async';
    if(p.m){var w=document.createElement('div');w.className='g-msk';w.style.zIndex=p.z;w.appendChild(i);box.appendChild(w)}
    else{i.style.zIndex=p.z;box.appendChild(i)}
    return i});
  // kaders: verschijnen bij de opbouwstap in data-stap en schuiven van rechts naar hun vak
  var kaders=[].slice.call(document.querySelectorAll('[data-stap],[data-weg]'));
  // doorsnede die groeit: eerst alleen de SIP-panelen, daarna komt de gevelbekleding erbij (rechterstrook)
  var groei=[].slice.call(document.querySelectorAll('[data-groei]'));
  // regels die pas bij een latere stap verschijnen (bv. Rc wanden bij de gevelbekleding)
  var regels=[].slice.call(document.querySelectorAll('[data-toon]'));
  var nr=document.getElementById('g-nr'),naam=document.getElementById('g-naam'),last=-2;
  var S=parseFloat(track.style.getPropertyValue('--stappen'))||P.length;   // scrollstappen, ook die zonder onderdeel
  var N=P.length,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ease(t){return 1-Math.pow(1-t,3)}
  // doel = de stand die bij de scrollpositie hoort; sp = de getoonde stand.
  // sp volgt het doel met een korte demping (tijdgebaseerd, ook op 120 Hz-schermen gelijk),
  // zodat het model vloeiend beweegt in plaats van mee te springen met elke scrolltik.
  var sp=-1,doel=0,tVorig=0,loopt=false,TAU=110;
  function meet(){
    var r=track.getBoundingClientRect(),run=Math.max(1,track.offsetHeight-innerHeight);
    return reduce?S:Math.min(S,Math.max(0,(-r.top/run)*S*1.08));
  }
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
      var t=ease(Math.min(1,Math.max(0,pr-i)));
      els[i].style.opacity=t;
      els[i].style.transform='translate('+(P[i].dx*(1-t))+'%,'+(P[i].dy*(1-t))+'%)';
    }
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
      k.style.transform='translate('+x+'%,'+y+'%)'+(duw?' translateY('+duw.toFixed(2)+'px)':'');
    });
    groei.forEach(function(g){
      var t=ease(Math.min(1,Math.max(0,pr-(+g.getAttribute('data-groei')))));
      g.style.clipPath='inset(0 '+((1-t)*11.8).toFixed(2)+'% 0 0)';
    });
    regels.forEach(function(r){
      r.style.opacity=ease(Math.min(1,Math.max(0,pr-(+r.getAttribute('data-toon')))));
    });
    // hemelwaterafvoer: speelt af zodra het vak op zijn plek staat; bij terugscrollen terug naar het begin
    if(hwa&&!reduce){   // bij 'minder beweging' blijft het stilstaande beeld staan
      var hAan=pr>=hwaStap+1-0.02;
      if(hAan&&!hwaGespeeld){hwaGespeeld=hwaStart()}
      else if(!hAan&&hwaGespeeld&&pr<hwaStap+0.5){hwaGespeeld=false;hwa.src=hwaStil}
    }
    wissels.forEach(function(w){
      var aan=pr>=+w.getAttribute('data-wissel')-0.02,l=w.querySelectorAll('.g-laag');
      if(l[1].classList.contains('on')!==aan){l[0].classList.toggle('on',!aan);l[1].classList.toggle('on',aan)}
    });
    // naam van het onderdeel dat er het laatst bij kwam
    var cur=pr<=0.02?-1:Math.min(N-1,Math.ceil(pr)-1);
    var f=cur>=0&&P[cur].f?P[cur].f:0;
    if(f!==fase){fase=f;fasen.forEach(function(el){el.classList.toggle('on',+el.getAttribute('data-fase')===f)})}
    if(cur!==last){last=cur;
      nr.textContent=cur<0?'':String(cur+1).padStart(2,'0')+' / '+String(N).padStart(2,'0');
      naam.textContent=cur<0?'':P[cur].n;}
  }
  addEventListener('scroll',volg,{passive:true});
  addEventListener('resize',function(){sp=-1;volg()});
  volg();
})();
