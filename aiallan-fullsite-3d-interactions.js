/* Site-wide 3D interaction layer. Works with dynamically rendered product cards. */
(function(){
 'use strict';
 const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const touch=window.matchMedia&&window.matchMedia('(hover: none)').matches;
 if(reduce||touch)return;
 const selectors='.v-home-card,.v-grid-card,.v-home-category-card,.v-product-thumb';
 function bind(root){
  (root||document).querySelectorAll(selectors+':not([data-af-3d])').forEach(el=>{
   el.dataset.af3d='1';
   el.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    const rx=(.5-y)*8,ry=(x-.5)*10;
    el.classList.add('is-3d-hover');
    el.style.transform='perspective(1100px) rotateX('+rx.toFixed(2)+'deg) rotateY('+ry.toFixed(2)+'deg) translateY(-5px) translateZ(0)';
    el.style.boxShadow='0 28px 58px rgba(24,30,21,.17)';
    el.style.setProperty('--af-pointer-x',(x*100)+'%');el.style.setProperty('--af-pointer-y',(y*100)+'%');
   },{passive:true});
   el.addEventListener('pointerleave',()=>{
    el.classList.remove('is-3d-hover');el.style.transform='';el.style.boxShadow='';
   },{passive:true});
  });
 }
 bind(document);
 const mo=new MutationObserver(records=>records.forEach(rec=>rec.addedNodes.forEach(n=>{if(n.nodeType===1){if(n.matches?.(selectors))bind(n.parentNode||document);bind(n);}})));
 mo.observe(document.body,{childList:true,subtree:true});
 document.addEventListener('click',e=>{
  const card=e.target.closest('.v-home-card,.v-grid-card,.v-home-category-card');
  if(card&&!e.target.closest('button,a'))card.animate([{transform:'scale(.985)'},{transform:'scale(1)'}],{duration:220,easing:'ease-out'});
 });
 window.addEventListener('pagehide',()=>mo.disconnect(),{once:true});
})();
