import * as T from 'three';
import {PI,TAU,group,shape,ball,box,rod,line,ring,tube,surface,loft,gem,gleam,assemble,glints,rand,light,lacquer} from './models.js';
import {seat,couple} from './couple.js';

const floor=-1.608,ivory=0xffe6b8,brick=0xb85836,iron=0x153249,brass=0xd89236;
const gold=0xffd15b;
function signMap(back){
  const paper=document.createElement("canvas");
  paper.width=1536;paper.height=270;
  const f=paper.getContext("2d");f.textBaseline="middle";f.textAlign="center";
  if(!back){
    f.font='bold 216px Georgia, "Times New Roman", serif';
    f.fillStyle='#673119';
    f.fillText("Plaza de Bansud",768,141,1317);
  }else{
    f.font='900 193px Arial, sans-serif';
    f.lineWidth=4;
    [..."#I♥BANSUD"].forEach((letter,i)=>{
      const x=92+168*i,col=["#71ff94","#60dbff","#ff476f","#ffda41","#55f0ae","#fc6fab","#74d1fc","#ffc64b","#e0a7ff"][i];
      f.shadowColor=col;f.shadowBlur=24;f.fillStyle=col;
      f.fillText(letter,x,157);f.strokeStyle='#fff4dd';f.strokeText(letter,x,157);
    });
  }
  const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
}
function arch(g){
  const a=group(g,0,0,-.695);
  const curve=x=>1.072-.306*x*x;
  const path=(x,u,z)=>[x,curve(x)+u,z];
  const archShape=new T.Shape();
  archShape.moveTo(-1.49,curve(1.49)-.248);
  archShape.quadraticCurveTo(0,2*curve(0)-curve(1.49)-.248,1.49,curve(1.49)-.248);
  archShape.lineTo(1.49,curve(1.49)+.248);
  archShape.quadraticCurveTo(0,2*curve(0)-curve(1.49)+.248,-1.49,curve(1.49)+.248);
  archShape.closePath();
  shape(a, new T.ExtrudeGeometry(archShape,{depth:.255,bevelThickness:.018,bevelSize:.018,bevelSegments:2,curveSegments:32}),ivory,0,0,-.145);
  for(const z of [.145,-.181]){
    const plaque=new T.PlaneGeometry(2.96,.485,60,1);
    const v=plaque.attributes.position;
    for(let i=0;i<v.count;i++)v.setY(i,v.getY(i)+curve(v.getX(i)));
    const inscription=new T.Mesh(plaque,signMap(false));
    inscription.position.z=z;if(z<0)inscription.rotation.y=PI;a.add(inscription);
    for(const dir of [-1,1]){
      tube(a,dir===1?0xc25b37:brass,Array.from({length:30},(_,i)=>path((i/29-.5)*3,.254*dir,z)),dir===1?.037:.022);
    }
  }
  for(let i=-10;i<=10;i++){
    const x=i*.136,[,y]=path(x,-.307,.16);
    gem(a,0xfff4b8,x,y,.15,.028);
    gleam(a,x,y,.19,0xffbd3a,.29);
  }
  for(const s of [-1,1]){
    const p=group(a,1.395*s,floor,0);
    box(p,0xa9512b,0,.94,0,.308,1.88,.315);
    for(let i=0;i<15;i++){
      const y=.24+i*.106;
      box(p,i%3===0?0xd07244:0xc75e38,0,y,0,.339,.097,.339);
      box(p,0x91432c,i%2===0?.065:-.065,y,.17,.008,.098,.008);
    }
    for(const [y,w,h] of [[.135,.463,.27],[.283,.4,.051],[1.792,.399,.125],[1.9,.469,.094],[2,.403,.1]]){
      box(p,ivory,0,y,0,w,h,w,true);
    }
    box(p,0xab4329,0,2.078,0,.47,.065,.452,true);
    box(p,0xf0cc83,0,2.135,0,.216,.062,.249,true);
    ball(p,ivory,0,2.229,0,.088);
  }
}
export function palm(parent,s,x,z,h,spread){
  const g=group(parent,s*x,floor,z);g.rotation.y=s*.25;
  const X=t=>s*.123*Math.sin(PI*.94*t);
  for(let i=0;i<17;i++){
    const a=i/17,b=(i+1)/17;
    line(g,i%2?0x934928:0xb36535,[X(a),a*h,0],[X(b),b*h,0],.057+.036*(1-a));
  }
  const crown=group(g,X(1),h,0);
  for(let i=0;i<13;i++){
    const angle=i*2.4,r=(.82+.21*rand())*spread,lift=(i<6?.24:.095)*spread;
    const frond=group(crown);
    frond.rotation.y=angle;
    const pos=(t,q=0)=>[r*t,(4*lift*t*(1-t)-(i<6?.068:.49)*spread*t*t)-.063*Math.abs(q)*Math.sin(t*PI),.126*q*Math.sin(t*PI)**.65];
    const col=[0x0e856d,0x208756,0x448e50,0x7eb946,0x116748][i%5];
    for(const side of [-1,1]){
      surface(frond,col,24,2,(t,u)=>{
        const q=u*side*(Math.round(24*t)%2?1:.79);
        const a=pos(t,q);a[0]+=.061*u*Math.sin(t*PI);return a;
      });
    }
    tube(frond,i%3===1?0xaccd4a:0x479849,[0,.23,.5,.74,1].map(t=>pos(t)),.009,undefined,5);
  }
  for(let j=0;j<3;j++)ball(crown,0x9e642e,.111*(j-1),-.074,.058,.087,.107,.091);
  const pts=[];
  for(let i=0;i<64;i++){
    const t=.05+i/72,a=t*29;
    const dot=[X(t)+.091*Math.sin(a),t*h,.094*Math.cos(a)];pts.push(dot);
    if(i%2===0)gem(g,0xffdd8c,...dot,.019);
  }
  tube(g,0x905536,pts,.007,undefined,4);
}
export function lantern(g,x,z,height=1.31){
  const lamp=group(g,x,floor,z);
  rod(lamp,iron,0,height*.5,0,.032,height);
  for(const [y,r,h] of [[.081,.098,.162],[.184,.077,.069],[height-.1,.055,.168],[height,.106,.056]]){
    rod(lamp,iron,0,y,0,r,h);
    rod(lamp,brass,0,y+h*.5,0,r+.008,.019);
  }
  ball(lamp,0xfff8bf,0,height+.125,0,.122,.162,.122,light);
  for(const s of [-1,1])line(lamp,iron,[s*.079,height,.07],[s*.118,height+.253,.084],.011);
  loft(lamp,iron,[[height+.24,.174,.174],[height+.27,.182,.182],[height+.338,.074,.074],[height+.4,0,0]]);
  gem(lamp,gold,0,height+.386,0,.033);
  gleam(lamp,0,height+.142,.131,0xffab41,1.07);
}
function paving(g){
  shape(g,new T.CylinderGeometry(2.17,2.23,.218,96),0x386944,0,floor-.127,0);
  const tiles=[0xbb623b,0xcf794d,0xe8975d,0xd28763,0xc77c51];
  for(let j=-12;j<=11;j++)for(let i=-6;i<=6;i++){
    const z=(j+.5)*.173,x=(i+.5*(j%2))*.325;
    if(Math.hypot(Math.abs(z)+.075,Math.abs(x)+.14)>2.163||Math.abs(x)>1.4)continue;
    box(g,tiles[Math.floor(rand()*5)],x,floor-.022,z,.316,.054,.166);
  }
  for(const s of [-1,1]){
    for(let j=0;j<21;j++){
      const a=.346+j*.116;
      box(g,j%2?0xe3b589:0xffdfab,s*2.09*Math.sin(a),floor-.016,2.09*Math.cos(a),.235,.109,.144,true).rotation.y=s*a;
    }
    for(let i=0;i<36;i++){
      const a=.484+rand()*2.177,r=1.78+rand()*.204;
      const x=s*r*Math.sin(a),z=r*Math.cos(a);
      if(Math.abs(x)<1.4&&Math.abs(z)<1.53 || Math.abs(x)<.858&&z>0)continue;
      ball(g,[0x277537,0x439534,0x65aa38,0x247855][i%4],x,floor+.071,z,.19,.158+.11*rand(),.181);
      for(let j=0;j<3;j++){
        const x1=x+.139*rand()-.06,z1=z+rand()*.196-.094,y=floor+.235+rand()*.116;
        const c=[0xff4767,0xff9d68,0xff5989,0xffd244,0xffb7d2][i%5];
        ball(g,c,x1,y,z1,.052,.056,.061);gem(g,0xffef8b,x1,y+.03,z1+.047,.022);
      }
    }
  }
}
function neonSign(g){
  const sign=group(g,0,floor+.429,-1.474);
  sign.rotation.y=PI;
  box(sign,0x143347,0,0,0,2.87,.541,.078,true);
  for(const s of [-1,1]){
    box(sign,brass,s*1.04,-.324,0,.062,.208,.085);
    box(sign,brass,0,s*.248,.044,2.793,.014,.025);
  }
  const panel=new T.Mesh(new T.PlaneGeometry(2.798,.484),signMap(true));panel.position.z=.043;sign.add(panel);
  for(let i=-4;i<=4;i++)gleam(sign,.311*i,.02,.091,[0x66ccff,0xff7171,0xffd53b][(i+4)%3],.58);
}
export function plaza(parent,density){
  const town=group(parent);paving(town);arch(town);neonSign(town);
  for(const side of [-1,1]){
    palm(town,side,1.992,-.224,1.965,.709);
    palm(town,side,1.68,-1.002,1.39,.594);
    lantern(town,1.464*side,.57,1.272);
    const cord=[];
    for(let j=0;j<=24;j++){
      const t=j/24;
      const a=[side*(1.409+.594*t),.301+.043*t-.773*Math.sin(PI*t),-.448+.286*t];
      cord.push(a);
      if(j%3===0){gem(town,0xffe593,...a,.031);gleam(town,...a,0xffb344,.27)}
    }
    tube(town,0x534033,cord,.012);
  }
  const bench=group(town,0,floor+.009,.466);
  bench.scale.setScalar(1.139);
  seat(bench,2.169);
  const halos=assemble(town);glints(town,halos,density);
  couple(bench);
  return town;
}