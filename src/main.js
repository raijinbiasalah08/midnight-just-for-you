import * as T from "three";
import {plaza} from './plaza.js';
import {pedestal,glass,charms,fireflies} from "./glass.js";

const world=document.getElementById("world"),mount=document.querySelector(".star-map"),canvas=document.getElementById("globe");
const buttons=Array.from(mount.querySelectorAll(".star")),hint=document.querySelector(".orbit-hint");
const motion=matchMedia("(prefers-reduced-motion: reduce)");
const mobile=matchMedia("(max-width: 820px), (max-aspect-ratio: 11/10)");
const keyViews=["memory","wish"];
const TAU=Math.PI*2;
function init(){
  const gl=canvas.getContext("webgl2",{alpha:true,antialias:true,powerPreference:"low-power",premultipliedAlpha:true});
  if(!gl){mount.dataset.renderer="still";return}
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  renderer.setClearColor(0x000000,0);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(26.6,1,.5,42);
  camera.position.set(0,1.64,15);camera.lookAt(0,0,0);camera.updateMatrixWorld();
  const density={value:1};
  scene.add(new T.HemisphereLight(0xfff6fe,0xd7abc0,1.63));
  const main=new T.DirectionalLight(0xffe2c5,2.16);
  main.position.set(-4,7,4);main.castShadow=true;
  Object.assign(main.shadow.camera,{left:-3.5,right:3.5,top:3.5,bottom:-3.5,near:1,far:17});
  main.shadow.mapSize.set(1024,1024);
  main.shadow.bias=-.0006;main.shadow.normalBias=.013;scene.add(main);
  const rim=new T.DirectionalLight(0x8cbaff,2.24);rim.position.set(2,2,-5);scene.add(rim);
  const fill=new T.DirectionalLight(0xa7c5ff,.89);fill.position.set(4,3,2);scene.add(fill);
  const bounce=new T.DirectionalLight(0xffd6c2,.66);bounce.position.set(0,-1,6);scene.add(bounce);
  const town=plaza(scene,density);
  scene.add(main.target);
  pedestal(scene);
  const tilt=glass(scene),charms3d=charms(scene,density);
  const sparks=fireflies(scene,density);
  const connection=mount.querySelector(".constellation");
  const route=connection.querySelector("path");
  connection.setAttribute("viewBox","0 0 1000 1000");
  const positions=charms3d.map(({mount:g})=>{
    const p=g.position.clone().project(camera);return [(p.x+1)*500,(1-p.y)*500];
  });
  for(const [i,[x,y]] of positions.entries()){
    buttons[i].style.left=x/10+"%";buttons[i].style.top=y/10+"%";
  }
  const nodes=[positions[0],[326,244],[409,266],positions[1],[590,263],[676,228],positions[2]];
  route.setAttribute("d","M"+nodes.map(p=>p.join(" ")).join(" L"));
  for(const [x,y] of [nodes[1],nodes[2],nodes[4],nodes[5]]){
    const dot=document.createElementNS("http://www.w3.org/2000/svg","circle");
    dot.setAttribute("cx",x);dot.setAttribute("cy",y);dot.setAttribute("r",5);connection.append(dot);
  }
  let t=0,last=0,az=0,goal=0,velocity=0,drag=null,hov=-1,request=0;
  let hidden=false,failed=false,zoom=1,storyAngle=0,scaleStars=1,needsLayout=true;
  function draw(now) {
    request=0;
    if(hidden||document.hidden||failed)return;
    if(!needsLayout&&!motion.matches&&now-last<26){schedule();return}
    if(needsLayout){
      const size=Math.round(Math.min(1400,Math.max(4,mount.clientWidth*Math.min(2,devicePixelRatio||1))));
      if(canvas.width!==size){renderer.setSize(size,size,false);density.value=size}
      needsLayout=false;
    }
    const step=Math.max(0,Math.min((now-last)/1000,.067));last=now;
    const smooth=motion.matches?1:1-Math.exp(-step*8);
    const active=world.dataset.view==="sky",complete=mount.classList.contains("connected");
    t=motion.matches?0:t+step;
    if(!drag&&Math.abs(velocity)>.002&&!motion.matches&&active){
      goal+=velocity*step;
      velocity*=Math.exp(-step*5.2);
    }
    az+= (goal-az)*(drag||motion.matches?1:1-Math.exp(-step*12));
    const targetAngle=active?az:({memory:-.30,wish:.26}[world.dataset.view]||0)+Math.round(az/TAU)*TAU;
    storyAngle+=(targetAngle-storyAngle)*(drag?1:smooth);
    const angle=storyAngle+Math.sin(t*.52)*.067+tilt.x*.055;
    if(Math.abs(town.rotation.y-angle)>.08)renderer.shadowMap.needsUpdate=true;
    town.rotation.y=angle;
    // The light and its shadow pattern follow the rotating plaza.
    main.position.set(-4,7,4).applyAxisAngle(T.Object3D.DEFAULT_UP,angle);
    main.shadow.camera.position.copy(main.position);
    main.shadow.camera.lookAt(0,0,0);
    if (Math.abs(angle-(main.userData.last||0))>.035){renderer.shadowMap.needsUpdate=true;main.userData.last=angle}
    sparks.time.value=t;
    sparks.angle.value=motion.matches?0:storyAngle*.5+.05*Math.sin(t);
    scaleStars+=((active?1:.66)-scaleStars)*smooth;
    for(const star of charms3d){
      const i=star.index,button=buttons[i],opened=button.classList.contains("opened");
      const over=active&&(i===hov||button.matches(":focus-visible"));
      star.over+=((over?1:0)-star.over)*smooth;
      star.mat.uniforms.caught.value+=((opened&&!complete?1:0)-star.mat.uniforms.caught.value)*smooth;
      star.mount.position.y=star.y+(complete||motion.matches?0:.058*Math.sin(t*1.67+i*2.36));
      const phase=motion.matches?0:t;
      star.mesh.rotation.set(-.092+.12*Math.sin(phase*1.12+2*i),.22*Math.cos(phase*.94+i*2.2)+.48*star.over+.16*tilt.x,[.18,-.045,-.19][i]+.057*Math.sin(phase*1.32+2*i));
      star.mesh.scale.setScalar(star.base*scaleStars*(1+star.over*.155)*(opened&&!complete?.84:1));
      star.shine.rotation.z=i*2+phase*.103;
      star.shine.material.uniforms.alpha.value=1+.2*Math.sin(t*2+i)+star.over*.3;
    }
    zoom+=((active?1:1.012)-zoom)*smooth;
    scene.scale.setScalar(zoom);
    renderer.render(scene,camera);
    if(!motion.matches)schedule();
  }
  function schedule(){if(!request)request=requestAnimationFrame(draw)}
  function refresh(){
    const mode=world.dataset.view;
    hidden=mode!=="sky"&&(mobile.matches||!keyViews.includes(mode));
    if(mode!=="sky"){hov=-1;velocity=0;tilt.set(0,0)}
    if(!hidden){last=0;needsLayout=true;schedule()}
  }
  new MutationObserver(refresh).observe(world,{attributes:true,attributeFilter:["data-view"]});
  new MutationObserver(schedule).observe(mount,{attributes:true,subtree:true,attributeFilter:["class"]});
  if(window.ResizeObserver)new ResizeObserver(()=>{needsLayout=true;schedule()}).observe(mount);
  else window.addEventListener("resize",refresh);
  document.addEventListener("visibilitychange",refresh);
  motion.addEventListener?.("change",()=>{tilt.set(0,0);velocity=0;refresh()});
  mobile.addEventListener?.("change",refresh);
  buttons.forEach((button,i)=>{
    button.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"){hov=i;schedule()}});
    button.addEventListener("pointerleave",()=>{hov=-1;schedule()});
    button.addEventListener("focus",schedule);
    button.addEventListener("blur",schedule);
  });
  mount.addEventListener("pointerdown",e=>{
    if(e.button!==0||!e.isPrimary||e.target.closest("button")||world.dataset.view!=="sky")return;
    drag={x:e.clientX,last:e.timeStamp,id:e.pointerId};goal=az;velocity=0;
    mount.setPointerCapture(e.pointerId);mount.classList.add("turning");
  });
  mount.addEventListener("pointermove",e=>{
    if(!motion.matches&&e.pointerType==="mouse"){
      const b=mount.getBoundingClientRect();
      tilt.set((e.clientX-b.left)/b.width*2-1,(e.clientY-b.top)/b.height*2-1);
    }
    if(!drag||e.pointerId!==drag.id)return;
    const increment=(e.clientX-drag.x)/mount.clientWidth*5.45;
    goal+=increment;
    velocity=T.MathUtils.clamp(increment*1000/Math.max(e.timeStamp-drag.last,12),-4.2,4.2);
    drag.x=e.clientX;drag.last=e.timeStamp;schedule();
  });
  for(const name of ["pointerup","lostpointercapture","pointercancel"])mount.addEventListener(name,e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(e.timeStamp-drag.last>95||motion.matches||name==="pointercancel")velocity=0;
    drag=null;mount.classList.remove("turning");schedule();
  });
  mount.addEventListener("pointerleave",()=>{tilt.set(0,0)});
  document.addEventListener("keydown",e=>{
    if(world.dataset.view!=="sky"||!["ArrowLeft","ArrowRight","Home"].includes(e.key)||e.ctrlKey||e.metaKey||e.altKey)return;
    e.preventDefault();velocity=0;
    if(e.key==="Home")goal=Math.round(az/TAU)*TAU;
    else goal+=e.key==="ArrowLeft"?-.33:.33;schedule();
  });
  canvas.addEventListener("webglcontextlost",e=>{
    e.preventDefault();failed=true;hint.hidden=true;mount.dataset.renderer="still";
  });
  canvas.addEventListener("webglcontextrestored",()=>{
    failed=false;renderer.shadowMap.needsUpdate=true;mount.dataset.renderer="three";hint.hidden=false;refresh();
  });
  draw(performance.now());
  mount.dataset.renderer="three";hint.hidden=false;
}
try {init()}catch(error){console.error("Globe rendering",error);mount.dataset.renderer="still";hint.hidden=true}

import {meetInTheMiddle} from "./lovebirds.js";
meetInTheMiddle();
import {nightAtThePlaza} from "./watch.js";
nightAtThePlaza();
