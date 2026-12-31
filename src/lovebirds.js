import * as T from "three";
import {couple,seat} from "./couple.js";
import {group,assemble} from "./models.js";

export function meetInTheMiddle(){
  const ice=document.getElementById("ice"),canvas=document.getElementById("rink");
  const world=document.getElementById("world");
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  let renderer,camera,scene,pair,frame=0,size=0,from=0,to=0,began=0,active=false;
  function build(){
    if(renderer||ice.classList.contains("no3d"))return;
    const gl=canvas.getContext("webgl2",{alpha:true,antialias:true,powerPreference:"low-power"});
    if(!gl){ice.classList.add("no3d");return}
    renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
    renderer.setClearColor(0x000000,0);
    camera=new T.OrthographicCamera(-2.22,2.22,1.134,-1.134,.1,20);
    camera.position.set(0,1.66,6);camera.lookAt(0,.951,0);
    scene=new T.Scene();
    const warm=new T.DirectionalLight(0xffdfc5,2.25);warm.position.set(-3,6,5);
    const rim=new T.DirectionalLight(0xc8d4ff,3.33);rim.position.set(2,4,-3);
    const bounce=new T.DirectionalLight(0xffbdd3,.64);bounce.position.set(3,2,4);
    scene.add(warm,rim,bounce,new T.HemisphereLight(0xe8f2ff,0xb9b4ec,1.82));
    const bench=group(scene);seat(bench,3.95);assemble(bench);
    pair=couple(scene);
    canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();ice.classList.add("no3d")});
    canvas.addEventListener("webglcontextrestored",()=>{ice.classList.remove("no3d");show()});
    if(window.ResizeObserver)new ResizeObserver(()=>{if(active)render()}).observe(canvas);
  }
  function pose(progress,jump){
    pair.forEach((holder,i)=>{
      const side=i?1:-1;
      const x=side*(1.35-progress*.319);
      holder.position.set(x,jump*.046,0);
      holder.rotation.y=-side*(.245-.081*progress);
      holder.rotation.z=side*.028*jump;
    });
  }
  function render(now=performance.now()){
    if(!active||!renderer||!canvas.clientWidth||ice.classList.contains("no3d"))return;
    const width=Math.min(1400,Math.round(canvas.clientWidth*Math.min(2.5,devicePixelRatio||1)*1.3));
    if(size!==width){size=width;renderer.setSize(width,Math.round(width*1.88/3.68),false)}
    const elapsed=motion.matches?1:T.MathUtils.clamp((now-began)/460,0,1);
    const p=elapsed*elapsed*(3-2*elapsed);
    pose(from+(to-from)*p,Math.sin(elapsed*Math.PI));
    renderer.render(scene,camera);
    cancelAnimationFrame(frame);
    if(elapsed<1)frame=requestAnimationFrame(render);
  }
  function show(){
    active=world.dataset.view==="joke";
    if(!active){cancelAnimationFrame(frame);return}
    try{
      build();from=to=Number(ice.dataset.hearts);began=-500;render();
    }catch(ex){ice.classList.add("no3d");console.warn("Using the bench illustration.",ex.message)}
  }
  new MutationObserver(show).observe(world,{attributes:true,attributeFilter:["data-view"]});
  ice.addEventListener("hearts",e=>{
    const now=performance.now();
    const elapsed=T.MathUtils.clamp((now-began)/460,0,1);
    from=from+(to-from)*elapsed*elapsed*(3-2*elapsed);to=e.detail;began=now;
    render();
  });
  show();
}