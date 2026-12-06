import * as T from 'three';
export function startAnimation(model, box, c, s, render) {
 const parts=[];
 const objects=model.children[0].children.map(o=>({o,b:new T.Box3().setFromObject(o)})).filter(({b})=>!b.isEmpty());
 // SketchUp export: horizontal floor and roof assemblies occupy distinct height bands.
 const roofTop=Math.max(...objects.map(({b})=>b.max.y));
 const roofBottom=roofTop-7.5*0.0254;
 const floorBottom=roofTop-121.5*0.0254;
 const floorTop=floorBottom+8*0.0254;
 const wallHeight=roofBottom-floorTop;
 for(const {o,b} of objects){
  const v=new T.Vector3();
  if(b.min.y>=roofBottom-0.005 && b.max.y<=roofTop+0.005) v.y=wallHeight*.85;
  else if(b.min.y>=floorBottom-0.005 && b.max.y<=floorTop+0.005) v.y=wallHeight*.40;
  const inv=o.parent.matrixWorld.clone().invert();
  parts.push([o,o.position.clone(),v.applyMatrix4(inv).sub(new T.Vector3().applyMatrix4(inv))]);
 }
 const slider=document.querySelector('#slider');let manual=null;
 slider.oninput=()=>manual=+slider.value/100;
 addEventListener('scroll',()=>manual=null);
 function frame(){
 const t=Math.max(0,Math.min(1,scrollY/(document.documentElement.scrollHeight-innerHeight||1))),u=manual??Math.min(1,t*3,(1-t)*3),f=u*u*(3-2*u);
 for(const [o,p,v] of parts)o.position.copy(p).addScaledVector(v,f);
 slider.value=Math.round(u*100);document.querySelector('#pct').textContent=slider.value+'%';render();requestAnimationFrame(frame);
 }frame();
}
