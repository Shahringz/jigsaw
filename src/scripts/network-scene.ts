import { studioPuzzleCommands } from '../data/studio-shapes';

type Three = typeof import('three');
type Destination = 'sbc' | 'namshiran' | 'tethonic';

const offsets: Record<Destination, [number, number, number, number]> = {
  sbc: [.77,.25,.67,.491],
  namshiran: [.19,.69,.316,.463],
  tethonic: [.81,.67,.682,.49],
};
const isDestination = (value: string | undefined): value is Destination =>
  !!value && Object.prototype.hasOwnProperty.call(offsets, value);

function makeScene(T: Three, host: HTMLElement) {
  const renderer = new T.WebGLRenderer({alpha:true, antialias:true, powerPreference:'low-power'});
  renderer.setClearColor(0,0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden','true');
  host.appendChild(canvas);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(42,1,.1,80);
  camera.position.set(0,0,9);
  const model = new T.Group();
  scene.add(model, new T.HemisphereLight(0xfff7df,0x544d42,2.12));
  const light = new T.DirectionalLight(0xfff0cc,3.8);
  light.position.set(-4,5,4);
  const rim = new T.PointLight(0xffd77e,15,16);
  rim.position.set(3,-2,2);
  scene.add(light,rim);

  let seed=31;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};
  for(let layer=0;layer<2;layer++){
    const points=[];
    for(let i=0;i<60+layer*32;i++)points.push((rand()-.5)*18,(rand()-.5)*14,rand()*4-6-layer*.9);
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
    const material=new T.PointsMaterial({color:[0xbdb6a2,0xe5cba7][layer],size:[.022,.038][layer],opacity:[.42,.24][layer],transparent:true,depthWrite:false});
    scene.add(new T.Points(geometry,material));
  }

  const orbits=new T.Group();
  orbits.rotation.set(.93,0,.4);
  model.add(orbits);
  [1.67,2.38,3.05].forEach((radius,i)=>{
    const points=[];
    for(let j=0;j<180;j++){const a=j*Math.PI/90;points.push(new T.Vector3(radius*Math.cos(a),radius*Math.sin(a),0));}
    const properties={color:0xc5c2b7,transparent:true,opacity:.22};
    const material=i===1 ? new T.LineDashedMaterial({...properties,dashSize:.043,gapSize:.085}) : new T.LineBasicMaterial(properties);
    const ring=new T.LineLoop(new T.BufferGeometry().setFromPoints(points),material);
    ring.computeLineDistances();
    orbits.add(ring);
  });

  const puzzle=new T.Shape();
  const x = (n:number)=>(n-114)/151;
  const y = (n:number)=>(139-n)/151;
  for(const [op,...raw] of studioPuzzleCommands){
    const c=raw as number[];
    if(op==='M')puzzle.moveTo(x(c[0]),y(c[1]));
    if(op==='L')puzzle.lineTo(x(c[0]),y(c[1]));
    if(op==='C')puzzle.bezierCurveTo(x(c[0]),y(c[1]),x(c[2]),y(c[3]),x(c[4]),y(c[5]));
    if(op==='Z')puzzle.closePath();
  }
  const block=new T.Mesh(new T.ExtrudeGeometry(puzzle,{depth:.26,bevelEnabled:true,bevelThickness:.038,bevelSize:.038,bevelSegments:4,steps:1,curveSegments:18}),[
    new T.MeshStandardMaterial({color:0xf5bd13,metalness:.18,roughness:.43,emissive:0xf5bd13,emissiveIntensity:.16}),
    new T.MeshStandardMaterial({color:0xa47820,metalness:.36,roughness:.44}),
  ]);
  const globe=new T.Group();
  block.position.z=-.1;
  globe.add(block);
  model.add(globe);

  const group=new T.Group();
  scene.add(group);
  const routes=new Map<Destination, ReturnType<typeof makeRoute>>();
  function makeRoute([x,y,cx,cy]:[number,number,number,number]) {
    const position=(px:number,py:number,z:number)=>{
      const height=2*(camera.position.z-z)*Math.tan(camera.fov*Math.PI/360);
      return new T.Vector3((px-.5)*height*camera.aspect,(.5-py)*height,z);
    };
    const curve=new T.CubicBezierCurve3(position(.5,.5,-.35),position(.5+(x-.5)*.49,.5-(y-.5)*.27,.1),position(cx,cy+(y-.5)*.42,.65),position(x,y,.2));
    const tube=(width:number,color:number,opacity:number)=>new T.Mesh(
      new T.TubeGeometry(curve,48,width,6,false),new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false})
    );
    const inactive=tube(.011,0xc5c2b7,.31);
    const lit=tube(.021,0xf5bd13,.97);
    const halo=tube(.05,0xf5bd13,.13);
    const bead=new T.Mesh(new T.SphereGeometry(.052,14,9),new T.MeshBasicMaterial({color:0xfff0b4}));
    const endpoint=new T.Mesh(new T.SphereGeometry(.05,15,10),new T.MeshBasicMaterial({color:0xa9a498}));
    endpoint.position.copy(curve.getPoint(1));
    group.add(inactive,halo,lit,bead,endpoint);
    return {curve,lit,halo,bead,endpoint};
  }
  function release(node: typeof scene | typeof group) {
    node.traverse(obj=>{
      const item=obj as typeof block;
      item.geometry?.dispose();
      if(Array.isArray(item.material)) for(const m of item.material)m.dispose();
      else item.material?.dispose();
    });
  }
  let lastWidth=0,lastHeight=0;
  function resize() {
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h||w===lastWidth&&h===lastHeight)return;
    lastWidth=w;lastHeight=h;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    release(group);group.clear();routes.clear();
    for(const key of Object.keys(offsets) as Destination[]) routes.set(key,makeRoute(offsets[key]));
  }
  return {
    canvas,resize,
    draw(phase:number,selected:Destination){
      model.scale.setScalar(host.clientWidth<440?1.12:1.23);
      globe.rotation.set(.19+Math.sin(phase*.38)*.1,Math.sin(phase*.36)*.31,-.24);
      for(const [key,{curve,lit,halo,bead,endpoint}] of routes){
        const active=key===selected;
        lit.visible=halo.visible=bead.visible=active;
        endpoint.material.color.setHex(active?0xf5bd13:0xa9a498);
        endpoint.scale.setScalar(active?1.55:1);
        if(active)bead.position.copy(curve.getPoint(.29+(phase*.51)%.63));
      }
      renderer.render(scene,camera);
    },
    dispose(){release(scene);renderer.dispose();renderer.forceContextLoss();canvas.remove();}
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
  for(const control of controls)control.addEventListener('click',event=>{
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
