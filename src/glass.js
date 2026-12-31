import * as T from "three";
import {group,glints,rand} from "./models.js";
const pi=Math.PI,turn=2*pi;
const surface=`
varying vec3 p,n,v;
void main(){
  p=position;
  n=normalize(normalMatrix*normal);
  vec4 q=modelViewMatrix*vec4(position,1.);
  v=normalize(-q.xyz);
  gl_Position=projectionMatrix*q;
}`;
function finish(fragment,options={}){
  return new T.ShaderMaterial({vertexShader:surface,fragmentShader:'varying vec3 p,n,v;\n'+fragment,...options});
}
function model(parent,geometry,material,y){
  const o=new T.Mesh(geometry,material);o.position.y=y;parent.add(o);return o;
}
export function pedestal(scene) {
  const root=group(scene);
  const gold=finish(`
   void main(){
    vec3 N=normalize(n);float k=max(0.,dot(normalize(v),N));
    float a=sin(N.x*15.+N.y*1.2);
    float band=smoothstep(-.25,.6,N.y);
    vec3 c=mix(vec3(.42,.17,.063),vec3(1.,.725,.298),.32+.43*band+.14*a);
    c+=vec3(.46,.46,.39)*pow(max(0.,1.-abs(N.y-.315)),8.);
    c+=vec3(.46,.41,.32)*pow(.5+.5*cos(N.x*14.+.6),14.);
    c+=vec3(.3,.21,.114)*pow(1.-k,2.);
    gl_FragColor=vec4(c,1.);
   }`);
  const enamel=finish(`
    void main(){
      vec3 N=normalize(n);float d=clamp(dot(normalize(v),N),0.,1.);
      float a=atan(p.x,p.z);
      float stripe=pow(.5+.5*cos(N.x*15.+1.1),7.);
      float rib=.5+.5*sin(a*116.);
      vec3 c=mix(vec3(.017,.03,.107),vec3(.082,.16,.32),.6+.38*N.y);
      c+=vec3(.070,.11,.17)*(stripe+.64*pow(1.-d,2.)+.35*max(0.,N.y));
      c+=vec3(.088,.13,.14)*rib*smoothstep(.65,.8,abs(a));
      c+=vec3(.27,.18,.125)*pow(max(0.,N.y),3.);
      gl_FragColor=vec4(c,1.);
    }`);
  function band(profile,material) {
    model(root,new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),112),material,0);
  }
  band([[0,-2.8],[2.21,-2.8],[2.35,-2.756],[2.44,-2.715],[2.451,-2.63],[2.38,-2.58],[2.328,-2.535],[2.30,-2.48],[2.28,-2.446],[2.28,-2.073],[2.305,-2.014],[2.367,-1.982],[2.38,-1.902],[2.343,-1.85],[2.15,-1.84],[0,-1.84]],enamel);
  for(const [radius,y,r] of [[2.435,-2.691,.029],[2.364,-2.565,.046],[2.29,-2.474,.016],[2.298,-2.043,.021],[2.368,-1.936,.047],[2.295,-1.837,.057],[2.245,-1.79,.028]]){
    const rim=model(root,new T.TorusGeometry(radius,r,12,116),gold,y);
    rim.rotation.x=pi/2;
  }
  band([[2.14,-1.902],[2.323,-1.88],[2.33,-1.856],[2.25,-1.76],[2.08,-1.75]],gold);
  // Foil year and laurel leaves printed on the curved, enamelled front face.
  const face=document.createElement("canvas");face.width=1260;face.height=174;
  const f=face.getContext("2d"),foil=f.createLinearGradient(0,28,0,149);
  foil.addColorStop(0,"#ffc463");foil.addColorStop(.55,"#fff3b7");foil.addColorStop(1,"#df9342");f.fillStyle=f.strokeStyle=foil;
  f.font="bold 148px Georgia,serif";f.textAlign="center";
  [..."2027"].forEach((letter,i)=>f.fillText(letter,630+(i-1.5)*98,139));
  for(const mirror of [1,-1]){
    f.save();f.translate(630,84);f.scale(mirror,1);
    f.lineWidth=4;f.beginPath();f.moveTo(262,1);f.quadraticCurveTo(454,34,556,-17);f.stroke();
    for(let j=0;j<6;j++){
      const d=296+j*45,y=10-Math.pow(j-1.8,2)*2;
      for(const side of [-1,1]){
        f.save();f.translate(d,y);f.rotate(.53*side-j*.055);f.beginPath();f.ellipse(14,side*7,23,6.7,0,0,turn);f.fill();f.restore();
      }
    }
    f.beginPath();f.arc(225,-1,8,0,turn);f.fill();f.restore();
  }
  const map=new T.CanvasTexture(face);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  model(root,new T.CylinderGeometry(2.285,2.285,.377,62,1,true,-.606,1.212),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),-2.264);
  return root;
}
export function glass(scene) {
  const shell=new T.SphereGeometry(3.09,128,85,0,turn,0,Math.acos(-2.037/3.09));
  // Soft cobalt interior, then the outer glass with several narrow soft-box reflections.
  const inside=finish(`
   void main(){
    float edge=pow(1.-abs(dot(normalize(n),normalize(v))),2.);
    float t=smoothstep(-1.4,2.9,p.y);
    vec3 c=mix(vec3(.57,.30,.56),vec3(.036,.068,.249),t);
    c+=vec3(.075,.16,.24)*edge;
    gl_FragColor=vec4(c,.92);
   }`,{side:T.BackSide,transparent:true,depthWrite:false});
  const sky=model(scene,shell,inside,.213);sky.renderOrder=-5;
  const mat=finish(`
    uniform vec2 tilt;
    float bell(float n,float w){float m=n/w;return exp(-m*m);}
    float arc(float phi,float width,float length,float a,float r,float dist){
      float diff=atan(sin(a-phi),cos(a-phi));
      return bell(diff,length)*bell(dist-r,width);
    }
    void main(){
      vec3 N=normalize(n);
      float d=max(0.,dot(N,normalize(v)));
      float a=atan(N.y,N.x)+tilt.x*.036;
      float k=1.-d;
      float fres=pow(k,2.9);
      float s=arc(2.36,.074,.36,a,.40,d)+.61*arc(2.85,.044,.11,a,.43,d);
      s+=.51*arc(2.27,.018,.31,a,.57,d);
      s+=.64*arc(.36,.055,.44,a,.322,d);
      s+=.36*arc(.59,.017,.28,a,.423,d);
      s+=.64*arc(-.4,.045,.18,a,.34,d)+.33*arc(-2.68,.045,.28,a,.47,d);
      s+=.85*arc(1.44,.028,.42,a,.19,d);
      s+=.6*arc(-3.06,.026,.3,a,.184,d);
      s+=.11*arc(.99,.26,.77,a,.4,d);
      vec3 rim=mix(vec3(.31,.59,1.),vec3(.99,.96,1.),.4+sin(a*7.)*.36);
      vec3 color=mix(rim,vec3(.97,.995,1.),min(1.,1.55*s));
      float alpha=.023+.57*fres+.47*bell(d-.09,.044)+s*.87;
      gl_FragColor=vec4(color,clamp(alpha,0.,.998));
    }`,{transparent:true,depthWrite:false,uniforms:{tilt:{value:new T.Vector2()}}});
  const pane=model(scene,shell,mat,.213);pane.renderOrder=10;
  return mat.uniforms.tilt.value;
}
function plushStar(){
  // A rounded star contour with a series of convex rings on both sides.
  const outline=new T.Shape(),corners=[];
  for(let i=0;i<10;i++){
    const a=i*turn/10,r=i%2?.545:1;
    corners.push(new T.Vector2(Math.sin(a)*r,Math.cos(a)*r));
  }
  corners.forEach((p,i)=>{
    const start=p.clone().lerp(corners[(i+9)%10],i%2?.17:.21);
    const end=p.clone().lerp(corners[(i+1)%10],i%2?.17:.21);
    if(i===0)outline.moveTo(start.x,start.y);else outline.lineTo(start.x,start.y);
    outline.quadraticCurveTo(p.x,p.y,end.x,end.y);
  });
  outline.closePath();
  const ring=outline.getPoints(7);ring.pop();
  const pos=[],indices=[];
  const curves=[[.001,-.416],[.47,-.337],[.84,-.221],[.964,-.139],[1,-.034],[1,.047],[.977,.135],[.88,.229],[.715,.301],[.415,.373],[.001,.414]];
  const k=ring.length;
  for(let i=0;i<curves.length;i++){
    const [r,z]=curves[i];
    for(let j=0;j<k;j++){
      const pt=ring[j],q=.7*(1-Math.pow(r,2.2))+.3*(1-r);
      const radius=r*(1+q*(.615/pt.length()-1));
      pos.push(pt.x*radius,pt.y*radius,z);
      if(i===0)continue;
      const a=(i-1)*k+j,b=(i-1)*k+(j+1)%k;
      indices.push(a,a+k,b,b,a+k,b+k);
    }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();
  return g;
}
export function charms(scene,density) {
  const geo=plushStar();
  const positions=[[-1.675,1.24,.67],[0,2.18,.61],[1.666,1.29,.67]];
  return positions.map(([x,y,z],i)=>{
    const mount=group(scene,x,y,z);
    const mat=finish(`
      uniform float caught;
      void main(){
        vec3 N=normalize(n),V=normalize(v);
        float rim=1.-max(0.,dot(N,V));
        vec3 key=normalize(vec3(-.56,.88,.74));
        float diff=dot(N,key);
        float shine=pow(max(0.,dot(N,normalize(key+V))),22.);
        float shine2=pow(max(0.,dot(N,normalize(vec3(.64,.31,.72)))),33.);
        float line=exp(-pow(abs(N.y+.33*N.x-.28)*13.,2.));
        vec3 hot=mix(vec3(1.,.664,.087),vec3(1.,.389,.461),caught);
        vec3 body=mix(hot*.68,hot*1.13+vec3(.22,.16,.19),smoothstep(-.6,.99,diff));
        body+=vec3(.34,.125,.034)*(1.-rim);
        body+=vec3(.35,.36,.51)*pow(1.-rim,3.);
        body+=vec3(.74,.79,.9)*(shine+.73*shine2+.17*line);
        body+=vec3(.81,.57,.34)*pow(rim,2.);
        gl_FragColor=vec4(body,1.);
      }`,{uniforms:{caught:{value:0}}});
    const mesh=model(mount,geo,mat,0);
    const rays=[{v:new T.Vector3(0,0,-.15),color:0xffa735,size:2.63}];
    for(let j=0;j<12;j++){
      const angle=rand()*turn,r=.565+rand()*.2;
      rays.push({v:new T.Vector3(Math.cos(angle)*r,Math.sin(angle)*r,rand()*.16),color:0xffdb69,size:.031+rand()*.096});
    }
    const shine=glints(mount,rays,density);
    return {mount,mesh,shine,mat,index:i,y,base:i===1?.628:.562,over:0};
  });
}
export function fireflies(scene,density) {
  const points=[],speeds=[];
  for(let i=0;i<220;i++){
    const a=rand()*turn,r=Math.sqrt(rand())*2.9;
    const ceiling=Math.sqrt(9-r*r);
    const floor=-Math.min(ceiling,1.96);
    points.push(r*Math.cos(a),floor+rand()*(ceiling-floor)+.21,r*Math.sin(a));
    speeds.push(.072+rand()*.19,1.0+rand()*2.8,rand()*100);
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(points,3));
  g.setAttribute("rate",new T.Float32BufferAttribute(speeds,3));
  const uniforms={density,time:{value:0},angle:{value:0}};
  const m=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    vertexShader:`
    uniform float time,angle,density; attribute vec3 rate;varying float fade;
    void main(){
      vec3 q=position;
      float high=sqrt(max(.02,9.-dot(q.xz,q.xz)));
      float low=-min(high,1.96),span=high-low;
      float t=time*rate.x;
      q.y=low+mod(q.y-low+.30*t,span)+.21;
      float rot=angle*(.75+.2*sin(rate.z))+.082*sin(t+rate.z);
      q.xz=mat2(cos(rot),sin(rot),-sin(rot),cos(rot))*q.xz;
      vec4 mv=modelViewMatrix*vec4(q,1.);
      gl_PointSize=max(1.1,density/660.*rate.y*(1.+q.z*.12));
      gl_Position=projectionMatrix*mv;
      fade=.21+.56*abs(sin(time*.63+rate.z));
    }`,
    fragmentShader:`varying float fade;
    void main(){float a=1.-smoothstep(.03,.49,length(gl_PointCoord-.5));gl_FragColor=vec4(1.,.887,.585,fade*a);}`});
  const snow=new T.Points(g,m);scene.add(snow);snow.renderOrder=3;return uniforms;
}