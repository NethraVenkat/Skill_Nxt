import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {RotateCcw, RotateCw} from 'lucide-react';
import {guides} from './learning';

// Deliberately built as complete meshes rather than cropped image-sheet sprites.
const environments = {
 bag:['#123d30','#84582e','#d3a64f'],
 dog:['#1b4434','#8e6437','#c39b50'],
 cat:['#1b4434','#8e6437','#c39b50'],
 crow:['#1b4434','#8e6437','#c39b50'],
 moon:['#1d2b46','#765637','#c2a360'],
 pencil:['#194335','#93683d','#d4ab59'],
 shoe:['#302945','#755137','#d3a956'],
 clock:['#302945','#755137','#d3a956'],
 umbrella:['#183b45','#775937','#e0b559'],
 flashlight:['#14283f','#755837','#e0b559'],
 teacup:['#3c2845','#805a47','#e0b559'],
 key:['#19382b','#765437','#e0b559'],
 star:['#123c30','#876136','#d3aa53'],
};

export default function LearningScene({appearance,object,variation=0,acting=0,reaction,talking,thinking,motion,onCharacter,onObject,preview=false}){
 const host=useRef(null),live=useRef({});const [failed,setFailed]=useState(false);
 const viewAngle=useRef(0);
 live.current={talking,thinking,motion,onCharacter,onObject,acting,reaction};
 useEffect(()=>{
  let renderer,frame,observer,visibilityObserver;let visible=true,renderNeeded=true;const resources=[];setFailed(false);
  const cleanup=()=>{
   cancelAnimationFrame(frame);
   observer?.disconnect();
   visibilityObserver?.disconnect();
   resources.forEach(resource=>resource.dispose());
   if(renderer){
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
    renderer=null;
   }
  };
  try{
   const [background,floor,accent]=environments[object] ?? ['#e8ddea','#c9b7d0','#82698c'];
   const scene=new THREE.Scene();scene.background=new THREE.Color(background);
   const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(0,2.1,preview?5.8:8.8);camera.lookAt(0,1.25,0);
   renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.outputColorSpace=THREE.SRGBColorSpace;host.current.appendChild(renderer.domElement);
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
   renderer.domElement.setAttribute('aria-hidden','true');
   scene.add(new THREE.HemisphereLight(0xffffff,0x695d6d,2.1));const light=new THREE.DirectionalLight(0xffefda,2.7);light.position.set(-3,6,5);light.castShadow=true;light.shadow.normalBias=.035;scene.add(light);resources.push(light.shadow);
   const mesh=(parent,geometry,color,x,y,z,sx=1,sy=1,sz=1)=>{const material=new THREE.MeshStandardMaterial({color,roughness:.67,metalness:.02});resources.push(geometry,material);const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};
   const ball=(p,c,x,y,z,sx,sy=sx,sz=sx)=>mesh(p,new THREE.SphereGeometry(1,32,24),c,x,y,z,sx,sy,sz);
   const box=(p,c,x,y,z,sx,sy,sz)=>mesh(p,new THREE.BoxGeometry(1,1,1),c,x,y,z,sx,sy,sz);
   const cyl=(p,c,x,y,z,r,h)=>mesh(p,new THREE.CylinderGeometry(r,r,h,32),c,x,y,z);
   const ground=cyl(scene,floor,0,-.085,0,3.2,.16);ground.castShadow=false;
   cyl(scene,accent,0,-.19,0,3.22,.07);
   if(!preview){
    for(const side of [-1,1]) {
     box(scene,accent,side*2.25,.55,-1.65,.24,1.1,.24);
     ball(scene,floor,side*2.25,1.18,-1.65,.17);
    }
    if(object==='moon'||object==='star')for(let i=0;i<9;i++)ball(scene,'#fff2b9',-2.4+i*.58,1.7+(i*7%5)*.2,-2.6,.035);
    if(object==='pencil')for(let i=0;i<4;i++)box(scene,i%2?floor:accent,1.9,.08+i*.09,-1.1,.61,.08,.35);
    if(object==='clock')for(let i=0;i<3;i++)cyl(scene,accent,-1.6+i*.31,.15,-1.2,.11,.3);
   }
   const guide=new THREE.Group();guide.position.set(preview?0:-1.2,0,0);scene.add(guide);const g=guides.find(g=>g.id===appearance.guide)||guides[0];
   const skin=appearance.skin||g.skin,hair=appearance.hairColor||g.hair;
   const suit=appearance.color;
   const dog=g.pet==='dog',owl=g.pet==='owl',pet=dog||owl;
   const arms=[],legs=[];
   for(const side of [-1,1]){
    const leg=new THREE.Group();leg.position.set(side*.19,pet?.48:.76,dog?-.33:0);guide.add(leg);legs.push(leg);
    const arm=new THREE.Group();arm.position.set(side*(dog?.22:owl?.39:.38),pet?.90:1.37,dog?.42:0);arm.rotation.z=side*.15;guide.add(arm);arms.push(arm);
    if(dog){
     ball(leg,skin,0,-.18,0,.17,.26,.18);ball(leg,'#f2dcc0',0,-.40,.05,.136,.08,.17);
     ball(arm,skin,0,-.36,0,.12,.43,.12);ball(arm,'#f2dcc0',0,-.80,.05,.135,.08,.18);
    }else if(owl){
     cyl(leg,'#c98a4f',0,-.26,0,.056,.38);
     for(let i=-1;i<=1;i++)ball(leg,'#ddad64',i*.053,-.41,.095,.041,.052,.12);
     ball(arm,skin,0,-.16,0,.17,.42,.205);
     for(let i=0;i<4;i++)ball(arm,hair,0,-.31-i*.034,i*.071-.09,.099,.24-i*.025,.054);
    }else{
     cyl(leg,'#34465c',0,-.32,0,.117,.67);ball(leg,'#283343',0,-.65,.08,.143,.103,.23);
     ball(arm,suit,0,-.1,0,.13,.23,.13);cyl(arm,suit,0,-.31,0,.104,.3);ball(arm,skin,0,-.51,.025,.096,.135,.084);
     ball(arm,skin,-side*.065,-.49,.085,.042,.071,.035);
    }
   }
   const tail=new THREE.Group();
   if(dog){
    ball(guide,skin,0,.70,-.11,.32,.36,.68);
    ball(guide,suit,0,.81,.33,.34,.23,.26);
    tail.position.set(0,.75,-.65);guide.add(tail);
    const tip=ball(tail,skin,0,.2,-.16,.09,.34,.10);tip.rotation.x=-.62;
   }else if(owl){
    ball(guide,skin,0,.77,0,.49,.55,.36);
    ball(guide,suit,0,.74,.23,.34,.377,.20);
    for(let i=-1;i<=1;i++)ball(guide,'#e6cc9c',i*.13,.80,.403,.045,.031,.018);
   }else{
    ball(guide,suit,0,1.14,0,.39,.50,.255);cyl(guide,skin,0,1.68,0,.117,.23);
   }
   if(appearance.outfit==='teacher')box(guide,'#fff6d7',0,pet?.9:1.3,dog?.59:owl?.427:.28,.12,pet?.21:.47,.035);
   if(appearance.outfit==='explorer'){
    for(const side of [-1,1])box(guide,'#dcb575',side*.18,pet?.78:1.06,dog?.54:owl?.42:.25,.105,.11,.045);
   }
   if(appearance.outfit==='astronaut'&&!pet){
    box(guide,'#f4ede0',0,1.19,.245,.27,.22,.055);
    box(guide,'#e99153',0,1.21,.28,.13,.045,.02);
   }
   const head=new THREE.Group();head.position.set(0,dog?1.28:owl?1.44:1.99,dog?.43:0);guide.add(head);
   const profile={mira:[.31,.36,.306],leo:[.289,.37,.295],zuri:[.322,.35,.29],kai:[.303,.353,.32],pip:[.38,.36,.325],olive:[.46,.376,.29]}[g.id];
   ball(head,skin,0,0,0,...profile);
   ball(head,hair,0,.23,-.04,profile[0]+.02,.175,.303);
   if(appearance.hair==='long')ball(head,hair,0,-.07,-.20,.355,.43,.195);
   if(appearance.hair==='curly')for(let i=0;i<11;i++){const a=i/10*Math.PI;ball(head,hair,Math.cos(a)*.28,.18+Math.sin(a)*.145,.042,.10)}
   if(appearance.hair==='short')for(let i=0;i<4;i++)ball(head,hair,-.17+i*.10,.235-i*.015,.187,.108,.083,.103);
   const eyes=[],brows=[];
   for(const side of [-1,1]){
    if(dog){
     const ear=ball(head,hair,side*.33,-.02,-.032,.13,.278,.145);ear.rotation.z=side*.29;
    }else if(owl){
     const tuft=mesh(head,new THREE.ConeGeometry(.134,.30,18),hair,side*.31,.275,-.04);tuft.rotation.z=-side*.37;
     ball(head,'#eed9b4',side*.155,.037,.223,.192,.188,.102);
    }else ball(head,skin,side*(profile[0]-.01),-.027,0,.068,.095,.065);
    const eye=new THREE.Group();eye.position.set(side*(owl?.155:.11),.025,profile[2]+(owl?.025:-.018));head.add(eye);eyes.push(eye);
    if(owl)eye.scale.setScalar(1.43);
    ball(eye,'#fff4e7',0,0,0,.052,.037,.024);ball(eye,'#362c2d',0,0,.019,.024,.025,.015);ball(eye,'#fff',-.007,.008,.032,.007);
    brows.push(ball(head,hair,side*.11,.091,profile[2]-.018,.05,.013,.02));
   }
   if(dog){
    ball(head,'#efd4ab',0,-.11,.30,.186,.136,.124);ball(head,'#352a27',0,-.061,.411,.086,.047,.049);
   }else if(owl){
    const beak=mesh(head,new THREE.ConeGeometry(.065,.135,24),'#c98647',0,-.055,.324);beak.rotation.z=Math.PI;
   }else ball(head,skin,0,-.043,profile[2],.048,.06,.06);
   const mouth=ball(head,'#713a41',0,-.153,dog?.412:owl?.328:profile[2]-.016,.067,.019,.02);
   if(appearance.accessory==='glasses'){
    for(const side of [-1,1])mesh(head,new THREE.TorusGeometry(owl?.10:.077,.009,10,24),'#3c3b52',side*(owl?.155:.11),.027,profile[2]+(owl?.082:.017));
    box(head,'#3c3b52',0,.027,profile[2]+.017,.074,.012,.018);
   }
   if(appearance.accessory==='cap'){ball(head,appearance.color,0,.35,0,.43,.19,.36);ball(head,appearance.color,0,.31,.32,.36,.035,.23)}
   if(appearance.outfit==='astronaut'){const helmet=mesh(head,new THREE.SphereGeometry(.53,32,24),'#b4e8ed',0,0,0);helmet.material.transparent=true;helmet.material.opacity=.16;helmet.material.depthWrite=false}
   const prop=new THREE.Group();prop.position.set(1.2,.19,0);if(object)scene.add(prop);
   const face=(p,y,z)=>{for(const s of [-1,1])ball(p,'#243744',s*.16,y,z,.04);ball(p,'#794740',0,y-.15,z,.08,.025,.02)};
   if(object==='bag'){
    ball(prop,'#328777',0,.7,0,.58,.72,.27);box(prop,'#e3b16c',0,.43,.26,.72,.4,.14);
    const pocket=new THREE.Group();pocket.position.set(0,.64,.33);prop.add(pocket);
    box(pocket,'#f1cc6c',0,0,0,.7,.045,.05);box(pocket,'#8a5e31',.28,-.03,.035,.042,.1,.035);
    prop.userData.pocket=pocket;
    cyl(prop,'#4d91cc',.34,.43,.34,.094,.41);cyl(prop,'#adc7d9',.34,.66,.34,.078,.06);
    mesh(prop,new THREE.TorusGeometry(.2,.045,12,32),'#285f58',0,1.4,0);face(prop,.99,.254);
   }else if(object==='clock'){
    const dial=cyl(prop,'#ca9555',0,.85,0,.68,.17);dial.rotation.x=Math.PI/2;const front=cyl(prop,'#fff9df',0,.85,.11,.59,.03);front.rotation.x=Math.PI/2;
    for(let i=0;i<12;i++){const a=i*Math.PI/6;ball(prop,'#435968',Math.sin(a)*.49,.85+Math.cos(a)*.49,.15,.024)}
    const hand=new THREE.Group();hand.position.set(0,.85,.18);prop.add(hand);box(hand,'#2c555c',0,.2,0,.035,.4,.03);prop.userData.hand=hand;box(prop,'#976239',0,.1,0,.85,.13,.35);
   }else if(object==='umbrella'){
    mesh(prop,new THREE.SphereGeometry(.67,40,20,0,Math.PI*2,0,Math.PI/2),'#1a9b9e',0,1.12,0);
    const rim=mesh(prop,new THREE.TorusGeometry(.66,.025,12,48),'#f2bc5c',0,1.12,0);
    rim.rotation.x=Math.PI/2;
    cyl(prop,'#c99247',0,.70,0,.045,.86);
    const handle=mesh(prop,new THREE.TorusGeometry(.15,.045,12,24,Math.PI),'#dd8145',.15,.28,0);
    handle.rotation.z=Math.PI;
    ball(prop,'#f3c15f',0,1.79,0,.07);
    face(prop,1.33,.62);
   }else if(object==='flashlight'){
    cyl(prop,'#213f64',0,.72,0,.22,1.16);
    cyl(prop,'#bf9354',0,1.30,0,.34,.22);
    cyl(prop,'#ffe5a0',0,1.43,0,.27,.055);
    box(prop,'#d9ab58',0,.76,.22,.10,.18,.045);
    face(prop,1.04,.218);
   }else if(object==='teacup'){
    cyl(prop,'#cbb0df',0,.12,0,.59,.075);
    mesh(prop,new THREE.CylinderGeometry(.43,.29,.63,40),'#a786c4',0,.52,0);
    cyl(prop,'#7a5140',0,.837,0,.389,.016);
    mesh(prop,new THREE.TorusGeometry(.22,.058,12,32),'#ad8bcc',.47,.56,0);
    const lip=mesh(prop,new THREE.TorusGeometry(.42,.02,12,40),'#e0b55f',0,.846,0);
    lip.rotation.x=Math.PI/2;
    face(prop,.59,.38);
   }else if(object==='key'){
    cyl(prop,'#bc8839',0,.60,0,.078,.96);
    mesh(prop,new THREE.TorusGeometry(.25,.09,12,32),'#daa94d',0,1.29,0);
    box(prop,'#d7a649',.14,.29,0,.32,.14,.14);
    box(prop,'#d7a649',.10,.43,0,.24,.12,.14);
    ball(prop,'#f2ca72',0,1.04,0,.13);
    face(prop,1.05,.112);
   }else if(object==='pencil'){
    mesh(prop,new THREE.CylinderGeometry(.18,.18,1.3,6),'#efbf4d',0,.85,0);
    box(scene,'#9aafbc',1.8,.2,.12,.37,.43,.35);
    const tip=mesh(prop,new THREE.ConeGeometry(.18,.35,6),'#ddb894',0,.025,0);tip.rotation.z=Math.PI;
    const lead=mesh(prop,new THREE.ConeGeometry(.06,.13,24),'#3c4346',0,-.13,0);lead.rotation.z=Math.PI;cyl(prop,'#bdcbd0',0,1.47,0,.19,.13);ball(prop,'#de9291',0,1.59,0,.18,.13,.18);face(prop,1.05,.17);
   }else if(object==='shoe'){
    ball(prop,'#f2f3e9',0,.3,0,.85,.12,.39);ball(prop,'#ce7556',.1,.55,0,.73,.29,.36);box(prop,'#ce7556',-.38,.75,0,.4,.4,.57);
    for(let i=0;i<3;i++)box(prop,'#fff8e6',-.12+i*.16,.79-i*.045,.12,.055,.035,.4);
    for(const s of [-1,1])for(let i=0;i<3;i++)ball(prop,'#fbf9ee',-.5-i*.13,.6+i*.12,s*(.32+i*.11),.35-i*.06,.07,.14);
   }else if(['dog','cat','crow'].includes(object)){
    const color=object==='dog'?'#bc8858':object==='cat'?'#c6a17c':'#364757';ball(prop,color,0,.5,0,.48,.42,.32);ball(prop,color,0,1.03,.08,.4,.38,.34);
    for(const s of [-1,1]){ball(prop,color,s*.27,.16,.12,.12,.22,.14);if(object==='cat'){const ear=mesh(prop,new THREE.ConeGeometry(.16,.3,24),color,s*.27,1.41,.04)}else ball(prop,color,s*.32,1.13,0,.12,.3,.13)}
    if(object==='crow'){const beak=mesh(prop,new THREE.ConeGeometry(.11,.34,24),'#e1b665',0,.98,.46);beak.rotation.x=Math.PI/2;ball(prop,color,-.4,.6,0,.12,.3,.22)}else{ball(prop,'#e8c6a0',0,.91,.36,.2,.14,.13);ball(prop,'#34383b',0,.98,.47,.07,.05,.04)}face(prop,1.13,.38);
   }else if(object==='moon'){
    ball(prop,'#f3d995',0,.85,0,.67);for(const [x,y,r]of [[-.25,1.1,.13],[.3,.75,.1],[-.18,.5,.08]])ball(prop,'#d4b776',x,y,.59,r,r,.025);face(prop,.95,.65);
   }else{
    const shape=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.32:.67;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?shape.lineTo(x,y):shape.moveTo(x,y)}shape.closePath();mesh(prop,new THREE.ExtrudeGeometry(shape,{depth:.18,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3,steps:1}),'#dfb54e',0,.85,0);face(prop,.9,.25);
   }
   const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
   const canvas=renderer.domElement;
   let drag=null,moved=false;
   canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    drag=event.clientX;moved=false;
    canvas.setPointerCapture(event.pointerId);
   });
   canvas.addEventListener('pointermove',event=>{
    if(drag===null)return;
    const distance=event.clientX-drag;
    if(!moved&&Math.abs(distance)<4)return;
    moved=true;drag=event.clientX;
    viewAngle.current+=distance*.012;
    renderNeeded=true;
   });
   canvas.addEventListener('lostpointercapture',()=>{drag=null});
   canvas.addEventListener('click',e=>{
    if(moved||preview)return;
    const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
    ray.setFromCamera(pointer,camera);
    const hit=ray.intersectObjects([guide,prop],true)[0];
    if(!hit)return;
    let node=hit.object;while(node.parent&&node.parent!==scene)node=node.parent;
    if(node===guide)live.current.onCharacter?.();else live.current.onObject?.();
   });
   observer=new ResizeObserver(()=>{if(!host.current)return;const {width,height}=host.current.getBoundingClientRect();renderer.setSize(width,height);renderNeeded=true;camera.aspect=width/height;camera.updateProjectionMatrix()});observer.observe(host.current);
   const start=performance.now();let previousAct=live.current.acting,actStart=-10;
   visibilityObserver=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;renderNeeded=true});visibilityObserver.observe(host.current);
   const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
   let previousMotion, previousAngle, previousThinking, previousTalking;
   const render=()=>{
    frame=requestAnimationFrame(render);
    const t=(performance.now()-start)/1000,l=live.current,moving=l.motion&&!reduced.matches;
    const changed=previousAct!==l.acting||previousMotion!==moving||previousAngle!==viewAngle.current||previousThinking!==l.thinking||previousTalking!==l.talking;
    if(!visible||(!moving&&!renderNeeded&&!changed))return;
    if(previousAct!==l.acting){actStart=t;previousAct=l.acting}
    previousMotion=moving;previousAngle=viewAngle.current;previousThinking=l.thinking;previousTalking=l.talking;
    renderNeeded=false;
    const pulse=moving?Math.max(0,1-(t-actStart)/1.3):0;
    const response=pulse?l.reaction:'';
    const mode=preview&&!l.talking&&!l.thinking?appearance.animation:'';
    const celebrate=moving&&(mode==='celebrate'||response==='celebrate');
    const thinking=moving&&(l.thinking||mode==='think'||response==='confused');
    const wave=moving&&mode==='wave',walk=moving&&mode==='walk',talk=moving&&l.talking;
    const turn=viewAngle.current;
    guide.rotation.y=turn;
    guide.position.y=moving?Math.sin(t*1.5)*.009+(celebrate?Math.abs(Math.sin(t*6))*.06:0):0;
    head.rotation.z=thinking?Math.sin(t*2)*.09:0;
    head.rotation.x=thinking?.075:0;
    const blink=moving&&t%4.7<.13;
    eyes.forEach(eye=>{eye.scale.y=blink?.10:1});
    brows.forEach((brow,i)=>{brow.rotation.z=thinking?(i===0?.2:-.2):0;brow.position.y=celebrate?.11:.091});
    mouth.scale.x=celebrate?.087:.067;mouth.scale.y=talk?.026+Math.abs(Math.sin(t*13))*.028:.019;
    tail.rotation.y=moving?Math.sin(t*5)*(celebrate?.62:.28):0;
    arms.forEach((arm,i)=>{
     const side=i===0?-1:1;
     arm.rotation.z=side*(celebrate?(dog?.36:2.3):wave&&i===1?(dog?.38:2.35)+Math.sin(t*7)*.25:talk&&!dog? .5+Math.sin(t*4+i)*.14:dog?.02:.15);
     arm.rotation.x=walk?Math.sin(t*5+i*Math.PI)*.37:thinking&&i===1?-1.08:0;
     legs[i].rotation.x=walk?Math.sin(t*5+i*Math.PI)*-.34:0;
    });
    if(object){
     const jump=Math.sin(pulse*Math.PI);
     prop.position.y=(object==='pencil'?.20:object==='clock'?.05:object==='bag'?.03:.17)+(object==='clock'?0:jump*(object==='shoe'?.62:.24));
     prop.rotation.y=turn+jump*(variation%2===0?.42:-.42);
     prop.rotation.z=object==='pencil'?jump*.30:object==='shoe'?jump*.21:0;
     if(prop.userData.hand)prop.userData.hand.rotation.z=(l.acting%12)*Math.PI/6-pulse*Math.PI/6;
     if(prop.userData.pocket)prop.userData.pocket.rotation.x=jump*.9;
    }
    renderer.render(scene,camera);
   };render();
  }catch{setFailed(true);cleanup()}
  return cleanup;
 },[appearance,object,variation,preview]);
 return <div className="learning-viewport">
  <div ref={host} className="learning-canvas"/>
  {failed?<div className="scene-fallback">3D is unavailable on this device.</div>:<>
   {!preview&&<span className="scene-hint">Drag to rotate · Select the object to explore</span>}
   {!talking&&<div className="scene-rotation">
    <button className="lab-button subtle" aria-label="Rotate left" onClick={()=>{viewAngle.current-=Math.PI/6}}><RotateCcw size={15}/></button>
    <button className="lab-button subtle" aria-label="Rotate right" onClick={()=>{viewAngle.current+=Math.PI/6}}><RotateCw size={15}/></button>
   </div>}
  </>}
 </div>;
}
