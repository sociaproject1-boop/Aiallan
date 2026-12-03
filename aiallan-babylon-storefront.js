/* Aiallan Babylon.js spatial storefront layer. No data/auth/storage mutations. */
(function(){
'use strict';
const host=document.querySelector('.v-hero');
if(!host||host.dataset.aiallanBabylon==='ready')return;
host.dataset.aiallanBabylon='ready';
const stage=document.createElement('div');stage.className='aiallan-babylon-stage';stage.setAttribute('aria-hidden','true');
const canvas=document.createElement('canvas');canvas.id='aiallanBabylonCanvas';canvas.setAttribute('aria-hidden','true');stage.appendChild(canvas);host.appendChild(stage);
let engine=null,scene=null,observer=null,featureEngine=null,featureObserver=null,disposed=false;
function loadBabylon(){
 return new Promise((resolve,reject)=>{
  if(window.BABYLON){resolve(window.BABYLON);return;}
  const existing=document.querySelector('script[data-aiallan-babylon-loader]');
  if(existing){existing.addEventListener('load',()=>resolve(window.BABYLON),{once:true});existing.addEventListener('error',reject,{once:true});return;}
  const s=document.createElement('script');s.src='https://cdn.babylonjs.com/babylon.js';s.async=true;s.dataset.aiallanBabylonLoader='1';s.onload=()=>window.BABYLON?resolve(window.BABYLON):reject(new Error('Babylon.js unavailable'));s.onerror=reject;document.head.appendChild(s);
 });
}
function mat(B,name,color,metallic,roughness,alpha){
 const m=new B.StandardMaterial(name,scene);m.diffuseColor=B.Color3.FromHexString(color);m.specularColor=new B.Color3(.45,.45,.4);m.metallic=metallic;m.roughness=roughness;if(alpha!==undefined)m.alpha=alpha;return m;
}
function build(B){
 engine=new B.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:true,alpha:true,adaptToDeviceRatio:true});
 scene=new B.Scene(engine);scene.clearColor=new B.Color4(0,0,0,0);scene.environmentIntensity=.75;
 const camera=new B.ArcRotateCamera('storefront-camera',-Math.PI/2.25,Math.PI/2.55,12,new B.Vector3(0,1.7,0),scene);
 camera.fov=.72;camera.lowerRadiusLimit=10;camera.upperRadiusLimit=14;camera.lowerBetaLimit=1.05;camera.upperBetaLimit=1.6;camera.panningSensibility=0;camera.wheelPrecision=100;camera.inputs.clear();camera.attachControl(canvas,true);
 const hemi=new B.HemisphericLight('softbox-fill',new B.Vector3(0,1,0),scene);hemi.intensity=.9;hemi.groundColor=B.Color3.FromHexString('#777b70');
 const key=new B.DirectionalLight('warm-key',new B.Vector3(-.6,-1,.5),scene);key.position=new B.Vector3(-5,9,-4);key.intensity=1.25;
 const rim=new B.PointLight('olive-rim',new B.Vector3(5,4,4),scene);rim.diffuse=B.Color3.FromHexString('#c4cbb4');rim.intensity=48;rim.range=18;
 const stone=mat(B,'warm limestone','#c9c5b8',.08,.82),dark=mat(B,'dark olive metal','#596453',.72,.28),cream=mat(B,'porcelain','#e6e2d7',.18,.24),brass=mat(B,'brushed brass','#a68e65',.82,.3),glass=mat(B,'smoked glass','#9ba69a',.35,.16,.45);
 const ground=B.MeshBuilder.CreateGround('gallery floor',{width:28,height:22},scene);ground.position.y=-.12;ground.material=mat(B,'floor','#aaa99d',.12,.9);
 const plinth=(name,x,z,w,h,d,material)=>{const p=B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);p.position.set(x,h/2-.1,z);p.material=material;return p;};
 plinth('hero display island',0,0,8.8,.28,5.2,stone);
 plinth('left sculptural pedestal',-2.55,-.15,1.45,1.35,1.45,cream);
 plinth('center low pedestal',-.25,.05,1.8,.62,1.8,dark);
 plinth('right tall pedestal',2.15,-.2,1.3,1.9,1.3,stone);
 plinth('rear product riser',.45,-1.5,2.4,.24,1.2,brass);
 const arch=B.MeshBuilder.CreateTorus('architectural arch',{diameter:3.6,thickness:.12,tessellation:96},scene);arch.scaling.x=.76;arch.scaling.y=1.18;arch.position.set(.1,2.65,-1.5);arch.rotation.x=Math.PI/2;arch.material=dark;
 const orb=B.MeshBuilder.CreateSphere('porcelain sculpture',{diameter:1.05,segments:48},scene);orb.position.set(-2.55,2.15,-.15);orb.scaling.set(.78,1.28,.72);orb.material=cream;
 const vase=B.MeshBuilder.CreateCylinder('modern vessel',{height:1.35,diameterTop:.34,diameterBottom:.86,tessellation:64},scene);vase.position.set(2.15,2.55,-.2);vase.material=glass;
 const vesselRim=B.MeshBuilder.CreateTorus('vessel rim',{diameter:.36,thickness:.045,tessellation:48},scene);vesselRim.position.set(2.15,3.23,-.2);vesselRim.material=brass;
 const block=B.MeshBuilder.CreateBox('floating design object',{size:1.05},scene);block.position.set(.15,2.2,.12);block.rotation.set(.35,.5,.2);block.material=brass;
 const ring=B.MeshBuilder.CreateTorus('thin brass orbit',{diameter:2.25,thickness:.025,tessellation:100},scene);ring.position.set(.15,2.05,.1);ring.rotation.set(.9,.15,.25);ring.material=brass;
 const small=B.MeshBuilder.CreateBox('small stone object',{width:.55,height:.55,depth:.55},scene);small.position.set(2.15,2.1,.55);small.rotation.set(.2,.4,.25);small.material=cream;
 const accent=B.MeshBuilder.CreateCylinder('minimal accent',{height:.1,diameter:1.1,tessellation:64},scene);accent.position.set(-.25,.27,.05);accent.material=brass;
 const shadows=[orb,vase,block,small];shadows.forEach(m=>{m.receiveShadows=true;});
 const glow=new B.GlowLayer('subtle edge glow',scene,{blurKernelSize:24});glow.intensity=.18;
 let t=0;
 scene.onBeforeRenderObservable.add(()=>{
  const dt=engine.getDeltaTime()/1000;t+=dt;
  block.rotation.y+=dt*.16;small.rotation.y-=dt*.1;orb.rotation.y=Math.sin(t*.22)*.08;
  arch.rotation.z=Math.sin(t*.16)*.035;
  camera.alpha=-Math.PI/2.25+Math.sin(t*.12)*.045;
 });
 const resize=()=>{if(engine&&!disposed)engine.resize();};window.addEventListener('resize',resize,{passive:true});
 engine.runRenderLoop(()=>{if(scene&&!disposed)scene.render();});
 observer=new IntersectionObserver(entries=>{const visible=entries.some(e=>e.isIntersecting);if(engine)engine.setHardwareScalingLevel(visible?1:1.5);},{threshold:.01});observer.observe(host);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)engine?.stopRenderLoop();else if(engine&&!disposed)engine.runRenderLoop(()=>scene?.render());});
}

function buildFeature(B){
 const host=document.querySelector('.v-feature-media');
 if(!host||host.dataset.aiallanFeature3d==='ready')return;
 host.dataset.aiallanFeature3d='ready';
 const canvas=document.createElement('canvas');canvas.className='aiallan-feature-canvas';canvas.setAttribute('aria-hidden','true');host.appendChild(canvas);
 featureEngine=new B.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:true,alpha:true,adaptToDeviceRatio:true});
 const sc=new B.Scene(featureEngine);sc.clearColor=new B.Color4(0,0,0,0);
 const cam=new B.ArcRotateCamera('feature-camera',-Math.PI/2.15,Math.PI/2.45,8,new B.Vector3(0,1.2,0),sc);cam.inputs.clear();cam.fov=.8;
 const fill=new B.HemisphericLight('feature-fill',new B.Vector3(0,1,0),sc);fill.intensity=1.05;
 const key=new B.DirectionalLight('feature-key',new B.Vector3(-.5,-1,.4),sc);key.position=new B.Vector3(-4,8,-4);key.intensity=1.3;
 const material=(name,color,metal,rough)=>{const m=new B.StandardMaterial(name,sc);m.diffuseColor=B.Color3.FromHexString(color);m.specularColor=new B.Color3(.5,.5,.45);m.metallic=metal;m.roughness=rough;return m;};
 const limestone=material('feature limestone','#c9c5b8',.08,.8),olive=material('feature olive','#596453',.68,.3),brass=material('feature brass','#a68e65',.85,.26),porcelain=material('feature porcelain','#e6e2d7',.16,.23);
 const floor=B.MeshBuilder.CreateGround('feature ground',{width:18,height:12},sc);floor.position.y=-.08;floor.material=material('feature floor','#d8d5ca',.05,.9);
 const base=B.MeshBuilder.CreateBox('feature monolith',{width:5.8,height:.32,depth:3.5},sc);base.position.y=.08;base.material=limestone;
 const p1=B.MeshBuilder.CreateCylinder('feature pedestal one',{height:1.35,diameter:1.25,tessellation:64},sc);p1.position.set(-1.55,.9,0);p1.material=olive;
 const p2=B.MeshBuilder.CreateBox('feature pedestal two',{width:1.4,height:.72,depth:1.4},sc);p2.position.set(.35,.55,-.1);p2.material=porcelain;
 const p3=B.MeshBuilder.CreateCylinder('feature pedestal three',{height:1.8,diameter:1.05,tessellation:64},sc);p3.position.set(1.85,1.12,-.1);p3.material=limestone;
 const sculpture=B.MeshBuilder.CreateSphere('feature sculptural form',{diameter:1.25,segments:48},sc);sculpture.position.set(-1.55,2.05,0);sculpture.scaling.set(.75,1.3,.75);sculpture.material=porcelain;
 const ring=B.MeshBuilder.CreateTorus('feature brass halo',{diameter:2.5,thickness:.045,tessellation:96},sc);ring.position.set(.35,1.45,-.1);ring.rotation.set(1.05,.1,.15);ring.material=brass;
 const vessel=B.MeshBuilder.CreateCylinder('feature vessel',{height:1.15,diameterTop:.32,diameterBottom:.72,tessellation:64},sc);vessel.position.set(1.85,2.58,-.1);vessel.material=olive;
 const orb=B.MeshBuilder.CreateSphere('feature brass orb',{diameter:.5,segments:32},sc);orb.position.set(.35,1.45,.45);orb.material=brass;
 let elapsed=0;sc.onBeforeRenderObservable.add(()=>{const dt=featureEngine.getDeltaTime()/1000;elapsed+=dt;sculpture.rotation.y=Math.sin(elapsed*.25)*.12;ring.rotation.y+=dt*.06;vessel.rotation.y=Math.sin(elapsed*.18)*.08;cam.alpha=-Math.PI/2.15+Math.sin(elapsed*.1)*.035;});
 featureEngine.runRenderLoop(()=>{if(!disposed)sc.render();});
 const resize=()=>featureEngine&&featureEngine.resize();window.addEventListener('resize',resize,{passive:true});
 featureObserver=new IntersectionObserver(entries=>featureEngine.setHardwareScalingLevel(entries.some(e=>e.isIntersecting)?1:1.5),{threshold:.01});featureObserver.observe(host);
}

loadBabylon().then(B=>{if(!disposed){build(B);buildFeature(B);}}).catch(err=>{stage.style.display='none';console.warn('[Aiallan] Babylon scene unavailable; storefront remains fully usable.',err);});
window.addEventListener('pagehide',()=>{disposed=true;observer?.disconnect();featureObserver?.disconnect();engine?.stopRenderLoop();engine?.dispose();featureEngine?.stopRenderLoop();featureEngine?.dispose();},{once:true});
})();
