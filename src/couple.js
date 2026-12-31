import {PI,TAU,group,ball,box,rod,line,ring,tube,loft,surface,light,lacquer,assemble} from "./models.js";
const silver=0xe5e9f3, gold=0xf4c270, black=0x101019, blue=0xb1deff,white=0xfff3e4;
const dark=0x1e121c, ebony=0x140f1a, cherry=0xa52e45;

function glasses(h){
  const g=group(h,0,.011,.31);
  for(const s of [-1,1]){
    const lens=group(g,s*.139,0,0);
    lens.rotation.y=s*.38;
    lens.rotation.z=s*.10;
    ball(lens,0x0c0a16,0,0,0,.146,.115,.031,lacquer);
    ball(lens,0x232038,0,-.004,.014,.13,.097,.023,lacquer);
    tube(lens,0x111018,[[-.136,.038,.014],[-.11,.084,.012],[0,.099,.026],[.112,.084,.012],[.136,.038,.014]],.016);
    tube(lens,0x9796b9,[[.046,.078,.026],[.092,.068,.033],[.117,.045,.027]],.007);
    line(lens,0x686881,[.022,.067,.034],[-.069,-.036,.035],.006);
    ball(lens,silver,s*.117,.06,.028,.009);
    tube(h,0x1d1724,[[s*.247,.059,.265],[s*.289,.05,.2],[s*.325,.02,-.043]],.014);
  }
  tube(g,black,[[-.046,.041,.012],[0,.061,.047],[.046,.041,.012]],.018);
}
function hair(h,her,watching) {
  const col=her?dark:ebony;
  surface(h,col,64,22,(u,v)=>{
    const a=u*TAU;
    let end=1.75-.70*Math.cos(a)+.045*Math.cos(5*a);
    if(!her)end+=.057*Math.sin(9*a)+.035*Math.sin(15*a);
    if(her)end+=.096*Math.exp(-Math.pow(Math.sin(a)*8,2));
    const theta=v*end;
    return [.355*Math.sin(theta)*Math.sin(a),.389*Math.cos(theta)+.015,.336*Math.sin(theta)*Math.cos(a)-.014];
  });
  if(her){
    // Center part, tucked sides and long hair behind the shoulders.
    ball(h,dark,0,-.19,-.168,.366,.546,.197);
    for(const s of [-1,1]){
      const lock=ball(h,dark,s*.275,-.318,-.149,.092,.478,.145);lock.rotation.z=s*.014;
      for(let i=0;i<4;i++){
        const d=.01*i;
        tube(h,i===1?0x301823:dark,[[s*(.024+d),.347,.126],[s*(.094+d),.283,.21],[s*(.217+d),.187,.192],[s*(.295+d),.075,.104],[s*(.313+d),-.137,-.052],[s*(.303+d),-.51,-.105]],.026);
      }
      for(let j=0;j<3;j++){
        const x=s*(.19+j*.044);
        tube(h,j===1?0x361c21:0x2c1521,[[x,.117,-.295],[x,-.27,-.349],[x*.92,-.58,-.272]],.012);
      }
    }
    tube(h,0x693934,[[0,.188,.271],[0,.296,.208],[0,.39,.07],[0,.393,-.049]],.0055);
  }else{
    for(const side of [-1,1])ball(h,ebony,side*.271,.144,-.055,.093,.175,.204);
    for(let i=0;i<7;i++){
      const x=(i-3)*.077,y=.299-.068*(x/.24)**2;
      const lock=ball(h,i%3===1?0x1d1420:ebony,x,y,.131,.125,.132+.02*Math.cos(i),.147);
      lock.rotation.z=i<=3?-.62:.44;
    }
    if(watching){
      ball(h,ebony,0,.077,-.031,.368,.367,.337);
      for(let j=-3;j<=3;j++){
        const x=.075*j;
        const curl=ball(h,j%2?0x1b1421:ebony,x,.269-.055*Math.abs(j/3),-.148+.08*Math.abs(j/3),.113,.133,.133);
        curl.rotation.z=-.38;
      }
    }else ball(h,ebony,0,.324,-.044,.291,.133,.233);
    const wave=ball(h,0x1d131d,-.093,.249,.228,.17,.082,.065);wave.rotation.z=.35;
    for(let s of [-1,1]){
      tube(h,0x231624,[[s*.13,.29,.26],[s*.218,.259,.206],[s*.33,.14,.077]],.038);
    }
  }
}
function face(head,her,skin,watching){
  const h=head;
  // Blend the forehead into the cheeks with a continuous profile.
  surface(h,skin,54,38,(u,v)=>{
    const y=.0005-.3685*Math.cos(PI*v),theta=TAU*u;
    const top=Math.sqrt(Math.max(0,1-((y-.01)/.359)**2));
    const chin=Math.sqrt(Math.max(0,1-((y+.095)/.273)**2));
    const mix=Math.min(1,Math.max(0,(y+.184)/.22));
    const w=mix*mix*(3-2*mix);
    return [Math.sin(theta)*(.338*top*w+.307*chin*(1-w)),y,.016*(1-w)+Math.cos(theta)*(.313*top*w+.282*chin*(1-w))];
  });
  for(let s of [-1,1]){
    ball(h,skin,.318*s,-.053,-.003,.061,.082,.052);
    ball(h,0xc87557,.348*s,-.055,.033,.022,.046,.016);
    ball(h,silver,.336*s,-.132,.031,her?.029:.018,her?.029:.018,her?.029:.018,lacquer);
    const cheek=ball(h,her?0xfa9185:0xe48870,s*.183,-.108,.25,.046,.019,.010);cheek.rotation.y=s*.59;
  }
  hair(h,her,watching);
  ball(h,her?0xf4ac89:0xe99972,0,-.071,.306,.025,.025,.023);
  if(her){
    for(const s of [-1,1]){
      tube(h,dark,[[s*.057,.088,.29],[s*.117,.114,.274],[s*.181,.112,.25],[s*.209,.098,.22]],.011);
    }
    const eye=group(h,-.129,-.014,.288);eye.rotation.y=-.41;
    ball(eye,0x251624,0,0,0,.045,.063,.024,lacquer);
    ball(eye,0x693737,.002,-.023,.017,.028,.023,.008);
    ball(eye,0xffffff,-.011,.018,.024,.014,.014,.006,light);
    tube(eye,0x21111e,[[.036,.024,.01],[0,.056,.012],[-.047,.028,0],[-.067,.044,0]],.009);
    const wink=group(h,.126,-.015,.292);wink.rotation.y=.4;
    tube(wink,dark,[[-.056,-.001,.002],[-.014,.018,.01],[.024,.017,.012],[.055,0,0],[.078,.019,-.006]],.012);
    tube(h,0xad424c,[[-.093,-.157,.277],[-.056,-.177,.28],[0,-.188,.281],[.061,-.174,.279],[.091,-.152,.272]],.012);
    ball(h,0xf97d7f,0,-.188,.279,.048,.012,.006);
  }else{
    glasses(h);
    const mouth=group(h,.011,-.167,.282);mouth.rotation.z=.036;
    ball(mouth,0x621c29,0,0,0,.084,.048,.012);
    ball(mouth,white,0,.024,.01,.066,.013,.008);
    ball(mouth,0xf67580,.01,-.029,.016,.044,.033,.017);
  }
}
function arm(p,skin,points,hand,w=.059) {
  tube(p,skin,points,w);
  const a=points.at(-1);
  ball(p,skin,...a,w,w,w);
  if(hand[1]<1)ball(p,skin,...hand,.072,.044,.077);
  tube(p,skin,[a,hand],.042);
}
function dress(p,skin,watching) {
  // The skirt turns at the knees and hangs toward her ankles.
  loft(p,blue,[[.108,.212,.082,.439,-.068],[.163,.223,.083,.452,-.064],[.325,.222,.089,.49,-.027],[.476,.228,.116,.47,-.01],[.539,.234,.186,.391,0],[.566,.239,.301,.275,0],[.584,.226,.264,.236,0],[.605,.205,.18,.144,0],[.694,.162,.123,.02,0],[.81,.163,.132,.009],[.875,.193,.147,.007],[.924,.18,.126,0],[.949,.153,.097]],.04);
  loft(p,skin,[[.893,.159,.113,0],[.961,.191,.104],[.993,.157,.091],[1.041,.078,.06],[1.106,.067,.07]]);
  for(const s of [-1,1]){
    tube(p,blue,[[s*.135,.914,.103],[s*.157,.991,.047],[s*.155,.998,-.011],[s*.139,.921,-.086]],.0145);
    const ax=s*.102-.06;
    tube(p,skin,[[ax,.27,.437],[ax,.064,.443]],.053);
    const heel=ball(p,0xffddcf,ax,.065,.469,.069,.045,.13);
    heel.rotation.y=-.16;
    box(p,0xf0bbb1,ax,.037,.386,.031,.068,.033);
    line(p,0xffe7da,[ax-.061,.071,.501],[ax+.048,.082,.517],.012);
  }
  tube(p,gold,[[-.096,1.021,.029],[0,.948,.111],[.093,1.022,.026]],.006);
  ball(p,gold,0,.942,.116,.016);
  if(watching){
    loft(p,blue,[[.111,.213,.084,.417,-.064],[.261,.223,.103,.426,-.059],[.39,.225,.11,.423,-.034]],.033);
    arm(p,skin,[[-.16,.93,0],[-.23,.81,.02],[-.229,.68,.1],[-.18,.584,.334]],[-.14,.581,.408],.054);
  }else{
  // Mirroring her wave from the reference.
  arm(p,skin,[[-.162,.923,0],[-.237,.816,.084],[-.298,.762,.185],[-.326,.874,.237],[-.343,1.076,.216]],[-.345,1.135,.207],.054);
  const palm=group(p,-.355,1.149,.211);palm.rotation.z=.32;
  ball(palm,skin,0,.026,.01,.066,.087,.034);
  for(let k=0;k<4;k++){
    const a=(k-1.5)*.027;
    tube(palm,skin,[[a,.065,.008],[a*1.3,.117,.015],[a*1.56,.154+.021*Math.sin(k),.01]],.0135);
    ball(palm,skin,a*1.56,.154+.021*Math.sin(k),.01,.0135);
  }
  tube(palm,skin,[[.046,.013,0],[.086,.063,.017]],.017);
  }
  arm(p,skin,[[.159,.928,0],[.215,.86,.095],[.229,.737,.169],[.255,.67,.27],[.325,.633,.369]],[.386,.62,.415],.055);
  const watch=ring(p,silver,.285,.651,.318,.058,.011,lacquer);
  watch.rotation.set(.33,.618,0);
  ball(p,silver,.285,.705,.336,.027,.02,.025,lacquer);
}
function clothes(p,skin){
  const denim=0x637ba4;
  for(const s of [-1,1]){
    const x=s*.167;
    tube(p,denim,[[s*.096,.531,.007],[s*.132,.523,.254],[x,.493,.456],[x,.337,.497],[x,.133,.521]],.112);
    ball(p,denim,x,.485,.437,.113,.118,.119);
    rod(p,0x748bb0,x,.146,.52,.115,.055);
    line(p,0x929fc2,[x+s*.109,.154,.54],[x+s*.106,.47,.484],.005);
    const shoe=group(p,x,.075,.557);shoe.rotation.y=s*.19;
    ball(shoe,white,0,.002,0,.105,.069,.167);box(shoe,0xf6f0e6,0,-.039,.015,.21,.048,.32,true);
    for(let k=0;k<3;k++)line(shoe,0xb9c1d0,[-.054,.071-k*.008,k*.03],[.054,.071-k*.008,k*.03],.008);
  }
  ball(p,denim,0,.51,.14,.182,.07,.135);
  loft(p,black,[[.479,.209,.157,.035],[.531,.249,.165,.016],[.662,.218,.15],[.93,.242,.15],[1.009,.242,.114],[1.044,.165,.099],[1.053,.086,.087]]);
  rod(p,skin,0,1.084,0,.079,.17);
  tube(p,black,[[.097,1.048,.051],[.019,.959,.142],[-.092,1.046,.068]],.014);
  for(let k=0;k<2;k++)ball(p,0x46434e,.012,.945-.049*k,.156,.009);
  tube(p,silver,[[-.102,1.058,.054],[-.065,1.017,.119],[0,.991,.144],[.079,1.019,.111],[.096,1.057,.046]],.007);
  for(const s of [-1,1]){
    const sleeve=ball(p,black,s*.217,.9,.04,.098,.174,.11);sleeve.rotation.z=s*.35;
    line(p,black,[s*.204,.943,.033],[s*.28,.795,.097],.091);
  }
  arm(p,skin,[[-.269,.817,.069],[-.275,.718,.154],[-.239,.664,.312],[-.296,.627,.378]],[-.343,.596,.419],.065);
  arm(p,skin,[[.268,.814,.077],[.285,.715,.1],[.225,.679,.279],[.193,.637,.394]],[.174,.62,.445],.066);
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const x=(s<0?-.343:.172)+(j-1)*.03;
    line(p,skin,[x,.613,.46],[x,.596,.506],.016);
  }
}
export function person(parent,her,watching=false){
  const root=group(parent),pose=group(root),skin=her?0xf4b18b:0xe7a078;
  if(her)dress(pose,skin,watching);else clothes(pose,skin);
  const head=group(pose,her?.045:-.044,her?1.358:1.423,.015);
  head.rotation.z=her?-.118:.126;head.rotation.y=her?.125:-.175;
  if(watching){
    head.rotation.x=-.24;head.rotation.y=her?.28:-.19;
    head.rotation.z=her?-.22:.13;head.position.y-=her?.038:0;
  }
  face(head,her,skin,watching);
  if(watching){head.name="watching";assemble(head)}
  assemble(root);
  return root;
}
export function seat(g,width=2.21,rows=4){
  const iron=0x213647;
  for(let i=0;i<5;i++)box(g,i%2?0xa95028:0xc6753e,0,.423,i*.105-.179,width,.057,.099,true);
  for(let j=0;j<rows;j++)box(g,j%2?0xb95932:0xd07a40,0,.545+j*.12,-.234-j*.013,width,.101,.065,true);
  for(const s of [-1,1]){
    const a=s*(width*.5-.114);
    line(g,iron,[a,.032,-.179],[a,.935-(4-rows)*.12,-.293],.034);
    line(g,iron,[a,.025,.198],[a,.4,.169],.04);
    box(g,iron,a,.374,.008,.079,.066,.557,true);
    tube(g,iron,[[a,.369,.191],[a,.631,.19],[a,.674,.113],[a,.674,-.244]],.033);
    box(g,0xbb6432,a,.7,-.02,.095,.027,.419,true);
    for(let j=0;j<rows;j++)ball(g,0xd5a142,a,.55+j*.12,-.2-j*.013,.011);
  }
}
export function couple(parent,watching=false){
  const a=person(parent,true,watching),b=person(parent,false,watching);
  a.position.x=-.393;b.position.x=.393;return [a,b];
}
