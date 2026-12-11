/* XUNITZ sectie 2 — GEBOUWD: de module bouwt zich op tijdens het scrollen.
   Elk onderdeel krijgt één stap scroll; het raster blijft staan (sticky). */
(function(){
  var track=document.getElementById('g-track'),box=document.getElementById('g-box');
  if(!track||!box)return;
  // k = bestand, z = laag (hoger = voor), dx/dy = herkomst in % van het vierkant
  var P=[
    {k:'010',z:2, dx:0,  dy:30},   // vloer
    {k:'020',z:3, dx:0,  dy:-25},  // vloerregels
    {k:'030',z:4, dx:0,  dy:-30},  // hoeken
    {k:'040',z:5, dx:-25,dy:-8},   // wand
    {k:'050',z:6, dx:-12,dy:22},   // wand met opening
    {k:'060',z:8, dx:25, dy:0},    // wand
    {k:'070',z:9, dx:0,  dy:-25},  // dakregels
    {k:'080',z:10,dx:0,  dy:-35}   // dak
  ];
  var els=P.map(function(p){var i=new Image();i.src='img/gebouwd/'+p.k+'.webp';i.alt='';i.decoding='async';i.style.zIndex=p.z;box.appendChild(i);return i});
  var N=P.length,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,ticking=false;
  function ease(t){return 1-Math.pow(1-t,3)}
  function draw(){
    ticking=false;
    var r=track.getBoundingClientRect(),run=Math.max(1,track.offsetHeight-innerHeight);
    var pr=reduce?N:Math.min(N,Math.max(0,(-r.top/run)*N*1.08));
    for(var i=0;i<N;i++){
      var t=ease(Math.min(1,Math.max(0,pr-i)));
      els[i].style.opacity=t;
      els[i].style.transform='translate('+(P[i].dx*(1-t))+'%,'+(P[i].dy*(1-t))+'%)';
    }
  }
  addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(draw)}},{passive:true});
  addEventListener('resize',draw);
  draw();
})();
