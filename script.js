const $=s=>document.querySelector(s);
const viewer=$('model-viewer'),rotation=$('#rotation'),variants=$('#variants'),parts=$('#parts');
const homeOrbit=viewer.getAttribute('camera-orbit');
const hotspots=[...viewer.querySelectorAll('.Hotspot')];
const toDeg=180/Math.PI;
/* Finish names and swatch colours, keyed by the variant names inside Furniture.glb */
const FINISH={V1:['Oak','#c9a275'],V2:['Dark oak','#4a3426'],v3:['Birch','#e6d6b6']};
const NOTES={'Shoe platform':'Keeps shoes off the floor','Mirror swivel':'Turns on its frame','Hanger beam':'For jackets and shirts'};
let finishes=[],idx=0,n=0;

function setRotation(on){viewer.autoRotate=on;rotation.setAttribute('aria-pressed',String(on))}
function selectPart(sel){hotspots.forEach((s,i)=>{const p=String(s===sel);s.setAttribute('aria-pressed',p);parts.children[i].setAttribute('aria-pressed',p)})}
function focusPart(spot){
  const cur=viewer.queryHotspot(spot.slot);
  const [x,y,z]=cur?[cur.normal.x,cur.normal.y,cur.normal.z]:spot.dataset.normal.split(/\s+/).map(parseFloat);
  setRotation(false);viewer.resetTurntableRotation();
  viewer.cameraTarget=cur?[cur.position.x,cur.position.y,cur.position.z].map(v=>v+'m').join(' '):spot.dataset.position;
  viewer.cameraOrbit=Math.atan2(x,z)*toDeg+'deg '+Math.acos(y)*toDeg+'deg 0.45m';
  selectPart(spot);
}
function resetView(orbit){
  setRotation(false);selectPart(null);viewer.resetTurntableRotation();
  viewer.cameraTarget='auto auto auto';viewer.fieldOfView='30deg';viewer.cameraOrbit=orbit;
}
hotspots.forEach(spot=>{
  const name=spot.textContent.trim(),b=document.createElement('button');
  b.innerHTML=`${name}<small>${NOTES[name]||''}</small>`;
  spot.setAttribute('aria-label',name);
  b.onclick=spot.onclick=()=>focusPart(spot);parts.append(b);
});
selectPart(null);

function setFinish(i){
  idx=(i+finishes.length)%finishes.length;
  const name=finishes[idx];viewer.variantName=name;
  [...variants.children].forEach((b,j)=>b.setAttribute('aria-checked',String(j===idx)));
  $('#cur').textContent=String(idx+1).padStart(2,'0');
  $('#fname').textContent=(FINISH[name]||[name])[0];
  $('#rail').style.cssText=`top:${idx*100/finishes.length}%;height:${100/finishes.length}%`;
}
$('#prev').onclick=()=>setFinish(idx-1);$('#next').onclick=()=>setFinish(idx+1);

rotation.onclick=()=>setRotation(!viewer.autoRotate);
$('#reset').onclick=()=>{resetView(homeOrbit);setRotation(true)};
document.querySelectorAll('[data-orbit]').forEach(b=>b.onclick=()=>resetView(b.dataset.orbit));

viewer.addEventListener('load',()=>{
  $('#status').textContent='';
  const anims=$('#animations');anims.replaceChildren();
  for(const name of viewer.availableAnimations){
    const b=document.createElement('button');b.textContent='Play '+name.toLowerCase();
    b.onclick=()=>{setRotation(false);viewer.pause();viewer.animationName=name;viewer.play({repetitions:1});viewer.currentTime=0};
    anims.append(b);
  }
  finishes=[...viewer.availableVariants].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
  variants.replaceChildren();
  finishes.forEach((name,i)=>{
    const [label,color]=FINISH[name]||[name,'#999'],b=document.createElement('button');
    b.style.background=color;b.setAttribute('role','radio');b.setAttribute('aria-label',label);
    b.onclick=()=>setFinish(i);variants.append(b);
  });
  setFinish(0);
});
viewer.addEventListener('progress',e=>{
  const p=e.detail.totalProgress;
  viewer.querySelector('.progress-bar').classList.toggle('hide',p>=1);
  viewer.querySelector('.update-bar').style.width=p*100+'%';
});
viewer.addEventListener('error',()=>{$('#status').textContent='Model could not load. Serve this folder from a web server (or GitHub Pages) and reload.'});

$('#add').onclick=()=>{
  n++;$('#cartN').textContent=n;$('#cartN').classList.add('on');
  $('#cart').setAttribute('aria-label',`Cart, ${n} item${n>1?'s':''}`);
  const b=$('#add');b.textContent='Added';b.classList.add('done');
  setTimeout(()=>{b.textContent='Add to cart';b.classList.remove('done')},1600);
};
$('#heart').onclick=e=>{const b=e.currentTarget;b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')};
