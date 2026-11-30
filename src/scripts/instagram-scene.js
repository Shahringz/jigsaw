import * as THREE from 'three';
import {gsap} from 'gsap';
// Real meshes and light, not a translated flat poster. All resources belong to this one scene.
export function createInstagramScene(cover,signal,onLost){
 const host=cover.querySelector('[data-living-canvas]');
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
 let context;
 try{context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})}catch{return null}
 if(!context)return null;
 let renderer;try{renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true})}catch{return null}
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-3,3,3,-3,.1,100);
 camera.position.set(0,0,12);camera.lookAt(0,0,0);
 renderer.setClearColor(0x000000,0);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 scene.add(new THREE.HemisphereLight(0xffffff,0x80724d,2.4));
 const key=new THREE.DirectionalLight(0xffffff,3);key.position.set(-4,6,8);scene.add(key);
 const fill=new THREE.DirectionalLight(0xf5bd13,1.2);fill.position.set(4,-2,3);scene.add(fill);
 const stage=new THREE.Group();scene.add(stage);
 const ink=0x22221f,yellow=0xf5bd13,red=0xae373a,white=0xffffff,paper=0xf1efe8;
 const mats=new Map();
 function material(color,flat=false){const k=color+':'+flat;if(!mats.has(k))mats.set(k,flat?new THREE.MeshBasicMaterial({color}):new THREE.MeshStandardMaterial({color,roughness:.52,metalness:.08}));return mats.get(k)}
 function box(parent,w,h,d,x,y,z,color,flat=false){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(color,flat));mesh.position.set(x,y,z);parent.add(mesh);return mesh}
 function rounded(parent,w,h,d,r,color,z){
   const s=new THREE.Shape(),x=-w/2,y=-h/2;
   s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
   const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:3,curveSegments:10,steps:1});
   const m=new THREE.Mesh(g,material(color));m.position.z=z;parent.add(m);return m;
 }
 const shadowMat=new THREE.MeshBasicMaterial({color:ink,transparent:true,opacity:.13,depthWrite:false});
 const shadow=new THREE.Mesh(new THREE.CircleGeometry(1,48),shadowMat);shadow.scale.set(1.78,.28,1);shadow.position.set(.1,-2.18,-.8);stage.add(shadow);
 const phone=new THREE.Group();stage.add(phone);phone.rotation.set(.10,-.29,-.16);
 rounded(phone,2.38,3.95,.24,.24,ink,-.18);
 rounded(phone,2.23,3.78,.06,.20,red,-.23);
 rounded(phone,2.13,3.66,.025,.17,paper,.11);
 box(phone,.62,.07,.03,0,1.65,.17,ink,true);
 box(phone,.52,.04,.02,0,-1.65,.17,ink,true);
 const profile=new THREE.Group();phone.add(profile);profile.position.set(0,1.12,.20);
 box(profile,1.83,.43,.05,0,0,0,white,true);
 const icon=rounded(profile,.30,.30,.025,.055,red,.035);icon.position.set(-.69,0,.035);
 const lens=new THREE.Mesh(new THREE.TorusGeometry(.078,.016,8,24),material(white,true));lens.position.set(-.69,0,.09);profile.add(lens);
 box(profile,.89,.045,.015,.03,.08,.042,ink,true);box(profile,.63,.035,.015,-.10,-.07,.042,ink,true);
 const panel=box(phone,1.83,1.66,.04,0,-.07,.18,red,true);
 const disk=new THREE.Mesh(new THREE.CircleGeometry(.64,48),material(ink,true));disk.position.set(0,-.07,.218);phone.add(disk);
 for(let i=0;i<3;i++)box(phone,1.48-i*.23,.045,.025,-.12-i*.04,-1.12-i*.13,.17,ink,true);
 const lock=new THREE.Group();stage.add(lock);lock.position.set(.08,-.10,1.04);lock.rotation.set(.06,-.12,.10);
 const body=rounded(lock,1.11,.82,.29,.11,yellow,-.10);
 const shackle=new THREE.Group();lock.add(shackle);
 const hoop=new THREE.Mesh(new THREE.TorusGeometry(.36,.075,12,32,Math.PI),material(white));hoop.position.set(0,.46,0);shackle.add(hoop);
 box(shackle,.15,.28,.15,-.36,.33,0,white);box(shackle,.15,.28,.15,.36,.33,0,white);
 const keyhole=new THREE.Mesh(new THREE.CylinderGeometry(.084,.084,.016,20),material(ink,true));keyhole.rotation.x=Math.PI/2;keyhole.position.set(0,.03,.24);lock.add(keyhole);box(lock,.063,.16,.022,0,-.07,.24,ink,true);
 const tiles=new THREE.Group();stage.add(tiles);tiles.position.set(1.42,-1.12,.66);tiles.rotation.z=-.15;
 box(tiles,.91,.91,.13,0,0,0,white);
 [[-.21,.21,yellow],[.21,.21,red],[-.21,-.21,ink],[.21,-.21,yellow]].forEach(([x,y,c])=>box(tiles,.33,.33,.05,x,y,.09,c,true));
 const check1=box(tiles,.13,.046,.02,.16,-.23,.127,ink,true);check1.rotation.z=-.7;
 const check2=box(tiles,.19,.046,.02,.26,-.20,.127,ink,true);check2.rotation.z=.8;
 const motion={float:0,tiltX:0,tiltY:0,scroll:0};let running=false,disposed=false,raf=0,rendered=0;
 const tl=gsap.timeline({paused:true,repeat:-1,repeatDelay:.5,defaults:{ease:'power2.inOut'}});
 tl.to(phone.position,{y:.17,duration:1.6},0).to(phone.rotation,{y:.13,duration:1.6},0)
   .to(lock.position,{z:1.42,y:.22,duration:1.2},.15).to(shackle.rotation,{y:.72,duration:.75},.25)
   .to(profile.position,{x:.36,z:.63,y:1.32,duration:.9},.5).to(profile.scale,{x:.75,y:.75,duration:.9},.5)
   .to(shackle.rotation,{y:0,duration:.45},1.45).to(lock.position,{z:1.10,y:-.04,duration:.7},1.45)
   .to(tiles.position,{x:1.70,y:-.83,z:.9,duration:1},1.55).to(tiles.rotation,{z:.12,duration:1},1.55)
   .to(profile.position,{x:0,z:.2,y:1.12,duration:1.4},2.65).to(profile.scale,{x:1,y:1,duration:1.4},2.65)
   .to(phone.position,{y:0,duration:1.4},2.65).to(phone.rotation,{y:-.29,duration:1.4},2.65)
   .to(lock.position,{z:1.04,y:-.10,duration:1.4},2.65).to(tiles.position,{x:1.42,y:-1.12,z:.66,duration:1.4},2.65).to(tiles.rotation,{z:-.15,duration:1.4},2.65);
 // Separate input-driven layer; no page scroll interception.
 let targetX=0,targetY=0;
 const area=cover.closest('[data-living-art]');
 const onPointer=e=>{if(e.pointerType==='touch')return;const b=area.getBoundingClientRect();targetY=((e.clientX-b.left)/Math.max(1,b.width)-.5)*.22;targetX=((e.clientY-b.top)/Math.max(1,b.height)-.5)*.15};
 const reset=()=>{targetX=targetY=0};
 area.addEventListener('pointermove',onPointer,{passive:true,signal});area.addEventListener('pointerleave',reset,{signal});
 function draw(){if(disposed)return;renderer.render(scene,camera);rendered++;if(rendered===1){cover.dataset.frameReady='true';if(!matchMedia('(prefers-reduced-motion: reduce)').matches)cover.dataset.renderer='three'}}
 function resize(){if(disposed)return;const w=host.clientWidth,h=host.clientHeight;if(w<2||h<2)return;const aspect=w/h;const vertical=Math.max(5.15,5.4/aspect);camera.left=-vertical*aspect/2;camera.right=vertical*aspect/2;camera.top=vertical/2;camera.bottom=-vertical/2;camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw()}
 function tick(){if(!running||disposed)return;const b=area.getBoundingClientRect();const scroll=Math.max(-1,Math.min(1,(b.top+b.height/2-innerHeight/2)/Math.max(1,innerHeight/2)));stage.rotation.x+=(targetX+scroll*.065-stage.rotation.x)*.075;stage.rotation.y+=(targetY-stage.rotation.y)*.075;stage.position.y+=(scroll*.18-stage.position.y)*.075;draw();raf=requestAnimationFrame(tick)}
 function setPlaying(value){if(disposed||running===value)return;running=value;cover.dataset.playing=String(value);if(value){tl.play();raf=requestAnimationFrame(tick)}else{tl.pause();cancelAnimationFrame(raf);draw()}}
 const ro='ResizeObserver'in window?new ResizeObserver(resize):null;
 function dispose(){if(disposed)return;disposed=true;running=false;cancelAnimationFrame(raf);tl.kill();ro?.disconnect();window.removeEventListener('resize',resize);area.removeEventListener('pointermove',onPointer);area.removeEventListener('pointerleave',reset);canvas.removeEventListener('webglcontextlost',lost);scene.traverse(o=>o.geometry?.dispose());for(const m of mats.values())m.dispose();shadowMat.dispose();renderer.dispose();canvas.remove();delete cover.dataset.frameReady}
 function lost(e){e.preventDefault();dispose();onLost()}
 canvas.addEventListener('webglcontextlost',lost);host.append(canvas);ro?.observe(host);window.addEventListener('resize',resize,{passive:true});resize();
 return {setPlaying,dispose};
}
