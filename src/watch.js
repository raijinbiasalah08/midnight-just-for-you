import * as T from 'three';
import {PI,group,box,rod,ball,gleam,gem,assemble,glints,tube,surface,light} from './models.js';
import {seat,couple} from './couple.js';
import {palm,lantern} from './plaza.js';

// The ground, lamps and couple are seen through a low camera from behind the bench.
// Keep the sky clear so the same firework shells can light the hair and the water.
function distantBank(scene,density) {
  const shore=group(scene);
  let seed=297;
  const next=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  for (let i=0;i<3;i++){
    const z=-19+i*4;
    const color=[0x53518c,0x3e3976,0x272954][i];
    const h=x=>1.66-i*.52+.56*Math.sin(.61*x+2*i)+.28*Math.cos(x*1.446+i)+.085*Math.sin(x*5)+.042*Math.cos(x*12);
    surface(shore,color,640,1,(u,v)=>{
      const x=(u-.5)*70;return [x,-.45+v*(.45+h(x)),z];
    },new T.MeshBasicMaterial({side:T.DoubleSide,fog:false}));
  }
  box(shore,0x191b40,0,.053,-9.38,64,.48,.86,false,light);
  for(let i=0;i<250;i++){
    const x=(next()-.5)*46,z=-9-next()*.85;
    const tall=.22+Math.pow(next(),3)*.5;
    box(shore,i%2?0x27234c:0x211f45,x,tall*.5,z,.136+next()*.32,tall,.44,false,light);
    const col=[0xffe29d,0xff9d78,0xb696e6,0xffd993][i%4];
    const y=.1+next()*(tall-.12);
    gem(shore,col,x,y,z+.36,.018+next()*.021);
    if(i%2===0)gleam(shore,x,y,z+.4,col,.3+next()*.36);
    if(i%6===0)for(let n=0;n<6;n++){
      const pos=z+.88+n*.23;
      box(shore,col,x*(1-.014*n)+.083*next(),-.104,pos,next()*.135+.06,.007,.032+next()*.028,false,light);
    }
  }
  glints(shore,assemble(shore),density);
}
function lagoon(scene) {
  const uniforms={time:{value:0},flash:{value:new T.Color(0x000000)},place:{value:0}};
  const lake=new T.Mesh(new T.PlaneGeometry(68,9.5),new T.ShaderMaterial({
    uniforms,
    vertexShader:`varying vec3 p;
     void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 p;uniform float time,place;uniform vec3 flash;
    float noise(vec2 t){return fract(sin(dot(t,vec2(12.9,79.7)))*4236.235);}
    void main(){
      float t=time*.55, z=p.y, x=p.x;
      float q=noise(floor(vec2(x*3.+sin(z*21.+t*.1),z*17.+t)));
      float v=sin(z*28.+sin(x*4.+z*14.+t)+t*.54)*.5+.5;
      float shimmer=pow(v,3.)*(.19+.81*q);
      vec3 color=mix(vec3(.061,.097,.207),vec3(.36,.29,.56),smoothstep(-5.,5.,z));
      color+=shimmer*vec3(.13,.115,.18);
      color+=vec3(.84,.51,.21)*shimmer*.38*pow(.5+.5*sin(x*3.32+q*.8),10.);
      color+=flash*shimmer*.65*exp(-abs(x-place+q-.5)*.68);
      gl_FragColor=vec4(color,1.);
    }`
  }));
  lake.rotation.x=-PI/2;lake.position.set(0,-.11,-5.68);scene.add(lake);
  return uniforms;
}
function terrace(scene){
  const path=group(scene);
  box(path,0x432f3d,0,-.108,1.03,21,.185,4.87);
  const paving=[0x85493b,0x985840,0xad6950,0x8b5043,0x764042,0x7a4850];
  for(let j=0;j<20;j++)for(let i=-16;i<=16;i++){
    box(path,paving[Math.abs(i*7+j*19+(i%3)*j)%paving.length],(i+(j%2)*.5)*.455,-.036,j*.234-1.18,.444,.073,.221);
  }
  box(path,0xfbba87,0,.024,-1.34,22,.102,.159);
  for(let i=-11;i<=11;i++){
    box(path,0x212137,i,.23,-1.34,.065,.38,.065);
    gem(path,0xffcd87,i,.475,-1.34,.032);
  }
  box(path,0x312637,0,.434,-1.34,22,.042,.049);
  box(path,0x392938,0,.23,-1.34,22,.025,.036);
  const bench=group(path);bench.rotation.y=PI;
  seat(bench,2.285,3);
  for(const s of [-1,1]) for(let j=0;j<3;j++)ball(bench,0xcf9350,s*.99,.545+j*.12,-.272-j*.013,.0135);
  assemble(path);
  const persons=group(scene,0,.001,-.102);
  persons.rotation.y=PI;
  const heads=couple(persons,true).map(body=>body.getObjectByName("watching"));
  const map=document.createElement('canvas');map.width=map.height=192;
  const c=map.getContext("2d"),fade=c.createRadialGradient(96,96,6,96,96,94);
  fade.addColorStop(0,'#140a24fa');fade.addColorStop(.54,'#10081cb6');fade.addColorStop(1,'#0a061000');
  c.fillStyle=fade;c.fillRect(0,0,192,192);
  const shadow=new T.Mesh(new T.PlaneGeometry(3.58,1.65),new T.MeshBasicMaterial({map:new T.CanvasTexture(map),transparent:true,depthWrite:false}));
  shadow.rotation.x=-PI/2;shadow.position.set(0,.006,.04);scene.add(shadow);
  return heads;
}
function edgeGarden(scene,side,density){
  const edge=group(scene);
  const bed=group(edge,0,1.608,0);
  lantern(bed,0,-1.012,1.94);
  palm(bed,side,.79,-1.11,2.83,1.05);
  palm(bed,side,2.12,-.74,2.23,.779);
  const pts=[];
  for(let n=0;n<17;n++){
    const d=n/16;
    const p=[side*(.07+d*2.14),1.87-.58*Math.sin(PI*d)+.22*d,-1.014];
    pts.push(p);
    if(!(n%2)){gem(edge,n%4?0xffbe69:0xfff0b1,...p,.034);gleam(edge,...p,0xffbb74,.31)}
  }
  tube(edge,0x261929,pts,.009);
  for(let i=0;i<22;i++){
    const x=side*(.15+Math.sin(i*2.78)*.212+(i%7)*.32),z=Math.cos(i*2.35)*.456-.24;
    const h=.16+.125*(1+Math.sin(i*.94));
    ball(edge,[0x1d594b,0x216647,0x376448,0x18483f][i%4],x,.115,z,.27,h,.264);
    for(let j=0;j<4;j++){
      const fx=x+.12*Math.cos(j*1.83),fz=z+.14*Math.sin(j*1.83),y=h+.095+.04*Math.sin(i+j);
      ball(edge,[0xff748e,0xffca6c,0xff7256,0xffa7cf][i%4],fx,y,fz,.052,.048,.05);
      gem(edge,0xffc96b,fx,y+.014,fz+.04,.013);
    }
    if(i%2===0){
      gem(edge,0xffec91,x,h+.22,z,.017);
      gleam(edge,x,h+.22,z+.01,0xffc264,.255);
    }
  }
  const glow=assemble(edge);glints(edge,glow,density);
  const bulb=new T.PointLight(0xffa048,2.4,4.8,1.8);bulb.position.set(0,2.065,-.68);edge.add(bulb);
  return edge;
}
export function nightAtThePlaza(){
  const world=document.getElementById("world"),stage=document.getElementById("watch"),canvas=stage.querySelector("canvas");
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  let heads,look=0,aim=0;
  let renderer,scene,camera,active=false,raf=0,start=0,time=0,flash,water,edges,half,last=0;
  const density={value:1};
  function prepare(){
    if(renderer||stage.classList.contains("flat"))return;
    const context=canvas.getContext("webgl2",{alpha:true,antialias:true,powerPreference:"low-power"});
    if(!context){stage.classList.add("flat");return}
    renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:true});
    renderer.setClearColor(0,0);
    scene=new T.Scene();
    camera=new T.PerspectiveCamera(33,1,.05,60);
    scene.add(new T.HemisphereLight(0xc4c5ff,0x966180,1.052));
    const rim=new T.DirectionalLight(0xffbc8f,2.87);rim.position.set(-1,2.27,-4.32);scene.add(rim);
    const key=new T.DirectionalLight(0xaca3ff,.75);key.position.set(3.7,4,3.2);scene.add(key);
    flash=new T.DirectionalLight(0xff839f,0);flash.position.set(1,2,-4);scene.add(flash);
    distantBank(scene,density);water=lagoon(scene);heads=terrace(scene);
    edges=[edgeGarden(scene,-1,density),edgeGarden(scene,1,density)];
    canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();stage.classList.add("flat")});
    canvas.addEventListener("webglcontextrestored",()=>{stage.classList.remove("flat");refresh()});
  }
  function resize(){
    if(!renderer||!active||!canvas.clientWidth||!canvas.clientHeight)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const ratio=Math.min(1.8,devicePixelRatio||1,1800/w,1200/h);
    renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
    density.value=canvas.height;
    camera.aspect=w/h;
    const height=Math.max(camera.aspect>1.6?3.2:3.42,2.62/camera.aspect);
    camera.fov=2*Math.atan(height/11.4)*180/PI;
    camera.updateProjectionMatrix();
    half=height*camera.aspect*.5;
    const offset=Math.max(1.265,Math.min(half*.943,3.04));
    edges[0].position.x=-offset;edges[1].position.x=offset;
  }
  function render(now=performance.now()){
    raf=0;
    if(!active||!renderer||stage.classList.contains("flat")||document.hidden)return;
    const fixed=motion.matches;
    if(!fixed&&now-last<33){raf=requestAnimationFrame(render);return}
    const elapsed=Math.min(.1,(now-last)/1000);last=now;
    const t=fixed?7:Math.max(0,(now-start)/1000);
    const move=1-Math.pow(1-Math.min(1,t/7.4),3);
    camera.position.set((1-move)*Math.min(.55,half*.17),1.358+(1-move)*.155,5.7+(1-move)*.68);
    camera.lookAt(0,1.348,0);
    // The heads turn gently as an individual shell blooms to the left or right.
    look=fixed?0:look+(aim-look)*(1-Math.exp(-4.5*elapsed));
    heads[0].rotation.y=.225+look*.68;heads[1].rotation.y=-.15+look;
    heads[0].rotation.x=-.23+(fixed?0:.033*Math.cos(1.67*t));
    heads[1].rotation.x=-.235+(fixed?0:.04*Math.sin(1.55*t));
    const decay=fixed?.4:Math.exp(-Math.max(0,(now-time)/385));
    flash.intensity=decay*4.15;
    water.flash.value.copy(flash.color).multiplyScalar(decay);
    water.time.value=t;
    renderer.render(scene,camera);
    if(!fixed&&t<8.2)raf=requestAnimationFrame(render);
  }
  function refresh(){
    cancelAnimationFrame(raf);
    active=world.dataset.view==="celebration";
    if(!active)return;
    try{
      prepare();resize();last=0;render();
    }catch(e){stage.classList.add("flat");console.warn("Using the illustrated plaza.",e.message)}
  }
  world.addEventListener("midnight-show",()=>{
    look=aim=0;start=performance.now();time=start-2000;refresh();
  });
  world.addEventListener("sky-burst",e=>{
    if(!active||!flash||motion.matches)return;
    const {x,color}=e.detail;
    aim=(x-.5)*.37;
    flash.color.set(color);flash.position.set((x-.5)*9,3.4,-3.6);
    water.place.value=(x-.5)*half*3.4;
    time=performance.now();
  });
  new MutationObserver(()=>{
    if(world.dataset.view==="countdown"){
      try {prepare()} catch(e){stage.classList.add("flat")}
    }
    if(world.dataset.view!=="celebration"){active=false;cancelAnimationFrame(raf)}
  }).observe(world,{attributes:true,attributeFilter:["data-view"]});
  if(window.ResizeObserver)new ResizeObserver(refresh).observe(stage);
  else window.addEventListener("resize",refresh);
  document.addEventListener("visibilitychange",refresh);
  motion.addEventListener?.("change",refresh);
}