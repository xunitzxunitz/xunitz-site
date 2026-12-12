/* XUNITZ sectie 2 — GEBOUWD: de module bouwt zich op tijdens het scrollen.
   Elk onderdeel krijgt één stap scroll; het raster blijft staan (sticky). */
(function(){
  var track=document.getElementById('g-track'),box=document.getElementById('g-box');
  if(!track||!box)return;
  // k = bestand, z = laag (hoger = voor), dx/dy = herkomst in % van het vierkant
  var P=[
    {k:'010',z:2, dx:0,  dy:30,  n:'Vloer (SIP)'},
    {k:'020',z:3, dx:0,  dy:-25, n:'Vloerregels'},
    {k:'030',z:4, dx:0,  dy:-30, n:'Hoeken'},
    {k:'040',z:5, dx:-25,dy:-8,  n:'Wand'},
    {k:'050',z:6, dx:-12,dy:22,  n:'Wand met opening'},
    {k:'060',z:8, dx:25, dy:0,   n:'Wand'},
    {k:'070',z:9, dx:0,  dy:-25, n:'Dakregels'},
    {k:'080',z:10,dx:0,  dy:-35, n:'Dak (SIP)'}
  ];
  var els=P.map(function(p){var i=new Image();i.src='img/gebouwd/'+p.k+'.webp';i.alt='';i.decoding='async';i.style.zIndex=p.z;box.appendChild(i);return i});
  // kaders: verschijnen bij de opbouwstap in data-stap en schuiven van rechts naar hun vak
  var kaders=[].slice.call(document.querySelectorAll('[data-stap]'));
  // doorsnede die groeit: eerst alleen de SIP-panelen, daarna komt de gevelbekleding erbij (rechterstrook)
  var groei=[].slice.call(document.querySelectorAll('[data-groei]'));
  // regels die pas bij een latere stap verschijnen (bv. Rc wanden bij de gevelbekleding)
  var regels=[].slice.call(document.querySelectorAll('[data-toon]'));
  var nr=document.getElementById('g-nr'),naam=document.getElementById('g-naam'),last=-2;
  var S=parseFloat(track.style.getPropertyValue('--stappen'))||P.length;   // scrollstappen, ook die zonder onderdeel
  var N=P.length,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,ticking=false;
  function ease(t){return 1-Math.pow(1-t,3)}
  function draw(){
    ticking=false;
    var r=track.getBoundingClientRect(),run=Math.max(1,track.offsetHeight-innerHeight);
    var pr=reduce?S:Math.min(S,Math.max(0,(-r.top/run)*S*1.08));
    for(var i=0;i<N;i++){
      var t=ease(Math.min(1,Math.max(0,pr-i)));
      els[i].style.opacity=t;
      els[i].style.transform='translate('+(P[i].dx*(1-t))+'%,'+(P[i].dy*(1-t))+'%)';
    }
    kaders.forEach(function(k){
      var s=+k.getAttribute('data-stap'),t=ease(Math.min(1,Math.max(0,pr-s))),van=k.getAttribute('data-van');
      var x=0,y=0;
      if(van==='achter'){x=-(1-t)*100}                 // één vak onder het model vandaan
      else if(van==='onder'){y=(1-t)*110}              // van onderen omhoog
      else{x=(1-t)*250;k.style.opacity=t}              // van rechts binnen
      if(k.hasAttribute('data-op')){                   // daarna nog een verschuiving omhoog, in vakken
        var t2=ease(Math.min(1,Math.max(0,pr-(+k.getAttribute('data-op')))));
        y+=(1-t2)*(+k.getAttribute('data-dy'))*100;
      }
      k.style.transform='translate('+x+'%,'+y+'%)';
    });
    groei.forEach(function(g){
      var t=ease(Math.min(1,Math.max(0,pr-(+g.getAttribute('data-groei')))));
      g.style.clipPath='inset(0 '+((1-t)*11.8).toFixed(2)+'% 0 0)';
    });
    regels.forEach(function(r){
      r.style.opacity=ease(Math.min(1,Math.max(0,pr-(+r.getAttribute('data-toon')))));
    });
    // naam van het onderdeel dat er het laatst bij kwam
    var cur=pr<=0.02?-1:Math.min(N-1,Math.ceil(pr)-1);
    if(cur!==last){last=cur;
      nr.textContent=cur<0?'':String(cur+1).padStart(2,'0')+' / '+String(N).padStart(2,'0');
      naam.textContent=cur<0?'':P[cur].n;}
  }
  addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(draw)}},{passive:true});
  addEventListener('resize',draw);
  draw();
})();
