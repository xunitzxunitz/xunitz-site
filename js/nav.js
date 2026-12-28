/* XUNITZ navigatie (24 dec): voortgangsstreep onderaan en vaste lijn bovenaan. Stijl: css/nav.css.
   Elk deel is één vak; de streep loopt per vak vol. CONTACT heeft nog geen link: dat onderdeel bestaat nog niet. */
(function(){
var ids=['bewoond','gebouwd','ontworpen'],namen=['Bewoond','Gebouwd','Ontworpen','Contact'];
var el=ids.map(function(i){return document.getElementById(i)}),menu=document.querySelector('.o-menu'),track=document.querySelector('.ow-track');
if(!el[0]||!el[1]||!el[2]||!menu||!track)return;
var nav=document.createElement('nav');nav.className='nv weg';nav.setAttribute('aria-label','Voortgang');
nav.innerHTML=namen.map(function(t,i){return '<a'+(ids[i]?' href="#'+ids[i]+'"':' aria-disabled="true"')+'><i></i><span>0'+(i+1)+'</span><span>'+t+'</span></a>'}).join('');
var lijn=document.createElement('div');lijn.className='nv-top';lijn.setAttribute('aria-hidden','true');
document.body.appendChild(nav);document.body.appendChild(lijn);
var vak=[].slice.call(nav.querySelectorAll('a')),S=[],vorig=-1;
function meet(){S=[0,1,2].map(function(i){return i?Math.round(el[i].getBoundingClientRect().top+scrollY):0});
 S.push(Math.max(S[2]+1,document.documentElement.scrollHeight-innerHeight));vorig=-1;teken()}
function teken(){var y=Math.max(0,Math.min(S[3],scrollY));if(y===vorig)return;vorig=y;
 var n=y>=S[2]-2?2:y>=S[1]-2?1:0;
 vak.forEach(function(a,i){var f=i<3?Math.max(0,Math.min(1,(y-S[i])/(S[i+1]-S[i]))):0;
  a.firstChild.style.transform='scaleX('+f+')';a.classList.toggle('nu',i===n);if(i===n)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
 var m=menu.getBoundingClientRect(),t=track.getBoundingClientRect(),zwart=-t.top/Math.max(1,t.height-innerHeight)<.1254;   // .112 = het zwarte vlak van de intro lost op (js/ontworpen.js, IN)
 nav.classList.toggle('weg',m.bottom>0&&el[1].getBoundingClientRect().top>m.bottom);   // menubalk nog in beeld
 nav.classList.toggle('licht',t.top<=innerHeight-20&&zwart);lijn.classList.toggle('licht',t.top<=1&&zwart)}
nav.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;e.preventDefault();var i=vak.indexOf(a);if(i>2)return;meet();
 scrollTo({top:i===2?S[2]+(S[3]-S[2])*.02:S[i],behavior:'instant'})});   // ONTWORPEN: iets verder, zodat ÉÉN BASIS. er al staat
addEventListener('scroll',teken,{passive:true});addEventListener('resize',meet);addEventListener('load',meet);
new ResizeObserver(meet).observe(document.body);meet();
})();
