(() => {
  "use strict";
  function frost(canvas,card,button,reveal,resetCopy){
    const pen=canvas.getContext("2d");
    let open=false,held=null,previous=null,tracks=[];
    function clear(){
      if(open)return;
      open=true;held=null;previous=null;
      card.classList.add('melted');
      reveal();
    }
    function erase(point,last){
      const w=canvas.width,h=canvas.height;
      const r=Math.max(w*.115,Math.min(w,h)*.185);
      const a=last||point;
      pen.save();
      pen.globalCompositeOperation="destination-out";
      pen.strokeStyle=pen.fillStyle="#000";
      pen.lineCap="round";
      pen.lineWidth=r*2;
      pen.beginPath();pen.moveTo(a[0]*w,a[1]*h);pen.lineTo(point[0]*w,point[1]*h);
      pen.stroke();
      pen.beginPath();pen.arc(point[0]*w,point[1]*h,r,0,Math.PI*2);pen.fill();
      pen.restore();
    }
    function paint(){
      if(open||!pen||!canvas.clientWidth)return;
      const ratio=Math.min(2,devicePixelRatio||1);
      const w=canvas.width=Math.round(canvas.clientWidth*ratio);
      const h=canvas.height=Math.round(canvas.clientHeight*ratio);
      const g=pen.createLinearGradient(0,0,w,h);
      g.addColorStop(0,"#352662");g.addColorStop(.34,"#643e86");g.addColorStop(.57,"#524494");g.addColorStop(1,"#d05e8c");
      pen.fillStyle=g;pen.fillRect(0,0,w,h);
      let seed=227;
      const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
      for(let i=0;i<48;i++){
        const x=w*rand(),y=h*rand(),r=rand()*.39*w;
        const g=pen.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,"#ffbed21b");g.addColorStop(1,"#faefff00");
        pen.fillStyle=g;pen.fillRect(x-r,y-r,2*r,2*r);
      }
      for(let i=0;i<10500;i++){
        const x=w*rand(),y=h*rand(),s=rand()*ratio;
        pen.fillStyle=i%2?"#ffffff56":"#ffc18278";
        pen.fillRect(x,y,s,s);
      }
      for(let i=0;i<114;i++){
        const x=w*rand(),y=h*rand(),r=(rand()**4*.043+.004)*w;
        if(Math.hypot(x-w*.5,y-h*.5)<w*.206)continue;
        pen.save();pen.translate(x,y);pen.rotate(rand()*.38-.19);
        pen.globalAlpha=.54+.46*rand();pen.shadowColor="#ffb454";pen.shadowBlur=2*r;
        pen.fillStyle=i%2?"#ffdb79":"#fff4e2";pen.beginPath();
        const n=i%4===1?5:4;
        for(let j=0;j<2*n;j++){
          const a=j*Math.PI/n,m=j%2?r*(n===5?.5:.24):r;
          pen.lineTo(Math.sin(a)*m,-Math.cos(a)*m);
        }
        pen.closePath();pen.fill();pen.restore();
      }
      pen.save();pen.translate(w/2,h/2);pen.scale(w*.0027,w*.0027);pen.rotate(-.094);
      pen.beginPath();pen.moveTo(-2,41);pen.bezierCurveTo(-103,-34,-29,-64,-1,-19);pen.bezierCurveTo(37,-70,96,-19,-2,41);
      pen.lineWidth=8;pen.lineCap="round";pen.shadowColor="#ff9e43";pen.shadowBlur=13;pen.shadowOffsetY=2;
      pen.strokeStyle="#fff4c1";pen.stroke();pen.restore();
      card.classList.add("painted");
      let last=null;
      for(const point of tracks){if(point)erase(point,last);last=point}
    }
    // The scratch map is sampled at low resolution so overlaps count only once.
    const map=document.createElement("canvas");map.width=38;map.height=24;
    const check=map.getContext("2d",{willReadFrequently:true});
    function rub(e){
      if(open||held!==e.pointerId)return;
      const rect=canvas.getBoundingClientRect();
      const p=[(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height];
      tracks.push(p);erase(p,previous);previous=p;
      check.clearRect(0,0,38,24);check.drawImage(canvas,0,0,38,24);
      const pixels=check.getImageData(0,0,38,24).data;
      let cleared=0;
      for(let j=3;j<pixels.length;j+=4)if(pixels[j]<125)cleared++;
      if(cleared>=235)clear();
    }
    canvas.addEventListener("pointerdown",e=>{
      if(!e.isPrimary||open||e.button!==0||!pen)return;
      held=e.pointerId;previous=null;tracks.push(null);canvas.setPointerCapture(held);rub(e);
    });
    canvas.addEventListener("pointermove",rub);
    canvas.addEventListener("lostpointercapture",()=>{held=null;previous=null});
    button.addEventListener("click",clear);
    if(window.ResizeObserver)new ResizeObserver(paint).observe(canvas);
    else window.addEventListener("resize",paint);
    return {resize:paint,reset(){open=false;held=null;previous=null;tracks=[];card.classList.remove('melted','painted');resetCopy();paint()}};
  }

  window.keepSakes={frost};
})();
