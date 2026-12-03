// Load the renderer only for a visible, motion-enabled main cover.
export function initLivingCovers(signal){
 const cover=document.querySelector('[data-living-cover]');if(!cover)return;
 const root=cover.closest('[data-journal],[data-article]');if(!root)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let visible=false,loading=false,attempted=false,scene=null,dead=false;
 const allowed=()=>!dead&&!signal.aborted&&!reduced.matches&&root.dataset.motion==='playing'&&visible&&!document.hidden;
 const refresh=()=>{
   const playing=allowed();cover.dataset.playing=String(playing);
   if(scene){scene.setPlaying(playing);if(reduced.matches)cover.dataset.renderer='static';else if(cover.dataset.frameReady==='true')cover.dataset.renderer='three';return}
   if(!playing){if(reduced.matches)cover.dataset.renderer='static';return}
   cover.dataset.renderer='vector';
   if(loading||attempted)return;
   attempted=true;loading=true;
   import('./instagram-scene.js').then(({createInstagramScene})=>{
      if(dead||signal.aborted)return;
      if(reduced.matches){attempted=false;return}
      scene=createInstagramScene(cover,signal,()=>{scene=null;if(!dead)cover.dataset.renderer=reduced.matches?'static':'vector';});
      if(scene){if(cover.dataset.frameReady==='true')cover.dataset.renderer='three';scene.setPlaying(allowed())}
   }).catch(()=>{if(!dead)cover.dataset.renderer=reduced.matches?'static':'vector'}).finally(()=>{loading=false});
 };
 const observer=new MutationObserver(refresh);observer.observe(root,{attributes:true,attributeFilter:['data-motion']});
 const io='IntersectionObserver'in window?new IntersectionObserver(es=>{visible=es[0].isIntersecting;refresh()},{threshold:.08}):null;
 if(io)io.observe(cover);else visible=true;
 const onReduced=()=>refresh();if(reduced.addEventListener)reduced.addEventListener('change',onReduced);else reduced.addListener(onReduced);
 document.addEventListener('visibilitychange',refresh,{signal});
 signal.addEventListener('abort',()=>{dead=true;observer.disconnect();io?.disconnect();if(reduced.removeEventListener)reduced.removeEventListener('change',onReduced);else reduced.removeListener(onReduced);scene?.dispose();},{once:true});
 refresh();
}
