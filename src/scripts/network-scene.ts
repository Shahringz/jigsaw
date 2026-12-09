type Three = typeof import('three');
type Destination = 'sbc' | 'namshiran' | 'tethonic';

const isDestination = (value: string | undefined): value is Destination =>
  value === 'sbc' || value === 'namshiran' || value === 'tethonic';

function makeScene(T: Three, host: HTMLElement) {
  const renderer = new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0,0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.45));
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-hidden','true');
  host.appendChild(canvas);
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,100);
  camera.position.z=10;
  scene.add(new T.HemisphereLight(0xfff0bb,0x806418,2));
  const key=new T.DirectionalLight(0xfff5dc,2.1);
  key.position.set(-3,4,5);scene.add(key);

  // The hero routes remain SVG; Three only gives the small shared junction depth.
  const shape=new T.Shape();
  shape.moveTo(-.69,.06);shape.lineTo(-.05,.94);shape.lineTo(.69,.06);shape.lineTo(-.09,-.94);shape.closePath();
  const geometry=new T.ExtrudeGeometry(shape,{depth:.15,steps:1,bevelEnabled:false});
  const materials=[
    new T.MeshStandardMaterial({color:0xf5bd13,emissive:0xf5bd13,emissiveIntensity:.24,roughness:.72,metalness:.04}),
    new T.MeshStandardMaterial({color:0xb78908,roughness:.72,metalness:.04}),
  ];
  const diamond=new T.Mesh(geometry,materials);
  scene.add(diamond);
  let width=0,height=0;
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h||w===width&&h===height)return;
    width=w;height=h;
    camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);
    const scale=Math.min(w*37/390,h*49/315)*.48;
    diamond.scale.setScalar(scale);
    diamond.position.set((181/390-.5)*w,(.5-180/315)*h,0);
  }
  return {
    canvas,resize,
    draw(phase:number,selected:Destination){
      const offset=selected==='sbc'?0:selected==='namshiran'?-.11:.14;
      diamond.rotation.set(.03+Math.sin(phase*.47)*.13,.14+Math.sin(phase*.43)*.35,offset);
      renderer.render(scene,camera);
    },
    dispose(){geometry.dispose();for(const m of materials)m.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();}
  };
}

let cleanup:(()=>void)|undefined;
function init() {
  const root=document.querySelector<HTMLElement>('[data-network-scene]');
  if(!root || root.dataset.ntInitialized)return;
  const host=root.querySelector<HTMLElement>('[data-nt-scene]');
  const pause=root.querySelector<HTMLButtonElement>('.nt-pause');
  const announce=root.querySelector<HTMLElement>('[data-nt-announcer]');
  if(!host || !pause || !announce)return;
  root.dataset.ntInitialized='true';
  const controls=[...root.querySelectorAll<HTMLAnchorElement>('.nt-pin')];
  const mapLabels=[...root.querySelectorAll<HTMLAnchorElement>('[data-nt-map-node]')];
  const cards=[...root.querySelectorAll<HTMLElement>('[data-detail]')];
  const routes=[...root.querySelectorAll<SVGElement>('[data-route]')];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const signal=new AbortController();
  const eventOptions={signal:signal.signal};
  let selected:Destination='sbc', stopped=reduce.matches, visible=false, phase=0, last=0, raf=0;
  let loading=false, lost=false, failed=false, disposed=false;
  let scene:ReturnType<typeof makeScene>|undefined;

  const replace=(target:Destination,speak=false)=>{
    selected=target;
    for(const button of controls){
      if(button.dataset.id===target)button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
    }
    for(const label of mapLabels)label.classList.toggle('nt-map-active',label.dataset.id===target);
    for(const card of cards)card.hidden=card.dataset.detail!==target;
    for(const route of routes)route.classList.toggle('nt-live-route',route.dataset.route===target);
    if(speak){
      const current=cards.find(card=>card.dataset.detail===target);
      announce.textContent=current?.textContent?.trim().replace(/\s+/g,' ')||'';
    }
    draw();
  };
  const initial=()=>{
    const hash=window.location.hash;
    if(hash==='#ventures')replace('namshiran');
    else if(hash==='#partners' || hash==='')replace('sbc');
    else if(hash.startsWith('#network-detail-')){
      const target=hash.slice('#network-detail-'.length);
      if(isDestination(target))replace(target);
    }
  };
  for(const control of [...controls,...mapLabels])control.addEventListener('click',event=>{
    if(event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !isDestination(control.dataset.id))return;
    event.preventDefault();
    replace(control.dataset.id,true);
  },eventOptions);
  window.addEventListener('hashchange',initial,eventOptions);
  window.addEventListener('popstate',initial,eventOptions);
  initial();
  // A direct link such as #partnership must still initialize a single detail.
  if(!controls.some(el=>el.hasAttribute('aria-current')))replace('sbc');

  const pauseLabel=()=>{
    pause.textContent=(stopped?pause.dataset.play:pause.dataset.pause)||'';
    pause.setAttribute('aria-pressed',String(stopped));
  };
  const suspend=()=>{cancelAnimationFrame(raf);raf=0;last=0;};
  const canPlay=()=>!!scene&&!disposed&&!lost&&visible&&!document.hidden&&!stopped;
  function draw(){if(scene&&!disposed&&!lost){scene.draw(phase,selected);}}
  function animate(now:number){
    raf=0;
    if(!canPlay())return;
    if(last)phase+=Math.min(now-last,45)/2400;
    last=now;
    draw();
    raf=requestAnimationFrame(animate);
  }
  function wake(){
    if(!canPlay()){suspend();return;}
    if(!raf)raf=requestAnimationFrame(animate);
  }
  function update(){
    if(stopped&&!scene)pause.hidden=true;
    wake();
    if(visible&&!reduce.matches)void load();
  }
  async function load(){
    if(loading||scene||failed||disposed||document.hidden||!window.WebGL2RenderingContext)return;
    loading=true;
    try{
      const T=await import('three');
      if(disposed||reduce.matches)return;
      scene=makeScene(T,host);
      scene.resize();
      draw();
      host.classList.add('nt-rendered');
      pause.hidden=false;pauseLabel();
      scene.canvas.addEventListener('webglcontextlost',event=>{
        event.preventDefault();lost=true;suspend();host.classList.remove('nt-rendered');if(scene)scene.canvas.hidden=true;pause.hidden=true;
      },eventOptions);
      scene.canvas.addEventListener('webglcontextrestored',()=>{
        lost=false;if(scene)scene.canvas.hidden=false;draw();host.classList.add('nt-rendered');pause.hidden=false;wake();
      },eventOptions);
      wake();
    }catch{
      failed=true;
      scene?.dispose();scene=undefined;
      host.querySelector('canvas')?.remove();
      host.classList.remove('nt-rendered');pause.hidden=true;
    }finally{loading=false;}
  }
  const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();},{threshold:.03});
  const resize=new ResizeObserver(()=>{scene?.resize();draw();});
  intersection.observe(host);resize.observe(host);
  pause.addEventListener('click',()=>{stopped=!stopped;pauseLabel();wake();},eventOptions);
  reduce.addEventListener('change',()=>{stopped=reduce.matches;pauseLabel();update();},eventOptions);
  document.addEventListener('visibilitychange',update,eventOptions);
  cleanup=()=>{
    disposed=true;signal.abort();intersection.disconnect();resize.disconnect();suspend();scene?.dispose();
  };
}

init();
document.addEventListener('astro:page-load',init);
document.addEventListener('astro:before-swap',()=>{cleanup?.();cleanup=undefined;});
