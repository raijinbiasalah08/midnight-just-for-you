import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const PI=Math.PI, TAU=PI*2;

const paint=new T.MeshStandardMaterial({roughness:.78});
const lacquer=new T.MeshStandardMaterial({roughness:.37,metalness:.12});
const light=new T.MeshBasicMaterial();
const bulbGeometry=new T.SphereGeometry(1,9,7);
const sphereGeometry=new T.SphereGeometry(1,24,15);
const boxGeometry=new T.BoxGeometry();
const roundBox=new RoundedBoxGeometry(1,1,1,2,.12);
const cylinder=new T.CylinderGeometry(1,1,1,24);

let seed=4901;
export function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
export function group(parent,x=0,y=0,z=0) {
  const g=new T.Group(); parent.add(g);g.position.set(x,y,z);return g;
}
function shape(root,geometry,color,x,y,z,sx=1,sy=1,sz=1,material=paint){
  const m=new T.Mesh(geometry,material);
  m.userData.paint=color;m.position.set(x,y,z);m.scale.set(sx,sy,sz);
  root.add(m);return m;
}
function ball(p,c,x,y,z,r,ry=r,rz=r,mat){return shape(p,sphereGeometry,c,x,y,z,r,ry,rz,mat)}
function box(p,c,x,y,z,w,h,d,round=false,m){return shape(p,round?roundBox:boxGeometry,c,x,y,z,w,h,d,m)}
function rod(p,c,x,y,z,r,h,m){return shape(p,cylinder,c,x,y,z,r,h,r,m)}
function ring(p,c,x,y,z,r,t,m){return shape(p,new T.TorusGeometry(r,t,8,36),c,x,y,z,1,1,1,m)}
function gem(p,c,x,y,z,r){return shape(p,bulbGeometry,c,x,y,z,r,r,r,light)}
function gleam(p,x,y,z,color,size){
  const marker=group(p,x,y,z);marker.userData.halo={color,size};return marker;
}
function line(p,c,a,b,r,m) {
  const u=new T.Vector3(...a),v=new T.Vector3(...b),center=u.clone().lerp(v,.5);
  const mesh=rod(p,c,...center.toArray(),r,u.distanceTo(v),m);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());
  return mesh;
}
// Fix each miniature in its local pose, then instance all repeated shapes in one draw per material.
export function assemble(root) {
  const sets=new Map(),parts=[],halos=[];
  root.updateWorldMatrix(true,true);
  const fromWorld=root.matrixWorld.clone().invert();
  root.traverse(o=>{
    if(o.userData.halo){
      const v=new T.Vector3().setFromMatrixPosition(o.matrixWorld).applyMatrix4(fromWorld);
      halos.push({...o.userData.halo,v}); return;
    }
    if(o.userData.paint===undefined)return;
    const id=o.material.uuid+o.geometry.uuid;
    if(!sets.has(id))sets.set(id,[]);
    sets.get(id).push(o);parts.push(o);
  });
  const clr=new T.Color(),m=new T.Matrix4();
  const merged=new Map();
  for(const list of sets.values()){
    if(list.length===1){
      const source=list[0],mat=source.material;
      let g=source.geometry.index?source.geometry.toNonIndexed():source.geometry.clone();
      g.deleteAttribute('uv');
      g.applyMatrix4(m.multiplyMatrices(fromWorld,source.matrixWorld));
      const colors=new Float32Array(g.getAttribute("position").count*3);
      clr.setHex(source.userData.paint);
      for(let j=0;j<colors.length;j+=3)clr.toArray(colors,j);
      g.setAttribute("color",new T.BufferAttribute(colors,3));
      if(!merged.has(mat))merged.set(mat,[]);
      merged.get(mat).push(g);continue;
    }
    const {geometry,material}=list[0],batch=new T.InstancedMesh(geometry,material,list.length);
    batch.castShadow=material!==light;batch.receiveShadow=material!==light;
    list.forEach((obj,i)=>{
      batch.setColorAt(i,clr.setHex(obj.userData.paint));
      batch.setMatrixAt(i,m.multiplyMatrices(fromWorld,obj.matrixWorld));
    });
    root.add(batch);
  }
  for(const [material,geos] of merged) {
    const mat=material.clone();mat.vertexColors=true;
    const mesh=new T.Mesh(mergeGeometries(geos,false),mat);
    mesh.castShadow=mesh.receiveShadow=material!==light;root.add(mesh);
    geos.forEach(g=>g.dispose());
  }
  parts.forEach(obj=>obj.removeFromParent());
  return halos;
}

export function glints(parent,items,density) {
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(items.flatMap(i=>i.v.toArray()),3));
  g.setAttribute('radius',new T.Float32BufferAttribute(items.map(i=>i.size),1));
  g.setAttribute('tint',new T.Float32BufferAttribute(items.flatMap(i=>new T.Color(i.color).convertLinearToSRGB().toArray()),3));
  const mat=new T.ShaderMaterial({depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    uniforms:{density,alpha:{value:1}},
    vertexShader:`attribute vec3 tint;attribute float radius;uniform float density;varying vec3 c;
    void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(radius*density*projectionMatrix[1][1]/(-2.*p.z),1.,220.);}`,
    fragmentShader:`varying vec3 c;uniform float alpha;
    void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-r),2.75);
    gl_FragColor=vec4(c,a*alpha*.87);}`});
  const points=new T.Points(g,mat);points.renderOrder=4;parent.add(points);return points;
}


export {PI,TAU,paint,lacquer,light,shape,ball,box,rod,ring,line,gem,gleam};
export const velvet=new T.MeshStandardMaterial({roughness:.7,side:T.DoubleSide});
export function tube(p,c,pts,r,m=paint,rings=8) {
  const path=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));
  const g=new T.TubeGeometry(path,Math.max(7,pts.length*3),r,rings,false);
  return shape(p,g,c,0,0,0,1,1,1,m);
}
export function surface(p,c,nu,nv,fn,m=velvet) {
  const a=[],ids=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    a.push(...fn(i/nu,j/nv));const q=j*(nu+1)+i;
    if(i<nu&&j<nv)ids.push(q,q+1,q+nu+1,q+1,q+nu+2,q+nu+1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(a,3));g.setIndex(ids);g.computeVertexNormals();
  return shape(p,g,c,0,0,0,1,1,1,m);
}
export function loft(p,color,rings,folds=0) {
  return surface(p,color,48,rings.length-1,(u,v)=>{
    const [y,rx,rz,z=0,x=0]=rings[Math.round(v*(rings.length-1))],a=TAU*u;
    const f=1+folds*Math.sin(12*a+v)*Math.pow(1-v,1.2);
    return [x+rx*f*Math.sin(a),y,z+rz*f*Math.cos(a)];
  });
}
