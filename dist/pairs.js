(() => {
  "use strict";
  const byId=id=>document.getElementById(id);
  const art=content=>'<svg viewBox="0 0 100 100" focusable="false" aria-hidden="true">'+content+'</svg>';
  const crescent=art(
    '<g fill="#ffdb8a"><path d="M57 13c-24 17-7 53 21 47a32 32 0 1 1-21-47Z"/>'+
    '<path d="M69 22q2 11 11 12-9 1-11 12-2-11-11-12 9-1 11-12ZM25 10q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7ZM70 76q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8Z"/>'+
    '<circle cx="87" cy="52" r="2"/><circle cx="16" cy="71" r="1.7"/><circle cx="85" cy="15" r="1.55"/></g>'+
    '<path d="M44 20q-27 9-19 40-1-28 19-40Z" fill="#fff7d0"/><path d="M29 67q25 22 49-7-15 35-49 7Z" fill="#eeb057"/>'
  );
  const drawings=[
    {name:"Love letter",art:art(
      '<g transform="rotate(-10 50 50)" stroke="#81394a" stroke-width="2.2" stroke-linejoin="round">'+
      '<rect x="9" y="23" width="82" height="58" rx="7" fill="#ffc490"/>'+
      '<path d="m11 79 36-32q3-3 6 0l36 32Z" fill="#fff0c8"/>'+
      '<path d="M11 27q0-4 6-4h66q6 0 6 4L53 57q-3 3-6 0Z" fill="#fff7df"/>'+
      '<circle cx="50" cy="55" r="15" fill="#ce354e"/><circle cx="50" cy="55" r="12" stroke="#ff9480" fill="#ed5263"/>'+
      '<path d="M50 63c-18-12-6-18 0-11 6-7 18-1 0 11Z" fill="#ffe8c0" stroke="none"/></g>')},
    {name:"Rose",art:art(
      '<g stroke="#285745" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+
      '<path d="M54 46Q45 62 39 91" fill="none" stroke-width="4"/>'+
      '<path d="M44 75Q44 50 13 54Q19 82 44 75Zm3-5Q73 77 85 51Q64 43 47 70Z" fill="#32895e"/>'+
      '<path d="m42 74-17-12m24 7 23-11" stroke="#a1d880"/><path d="M56 57 24 40l28 4 25-5Z" fill="#288a55"/></g>'+
      '<g transform="rotate(13 55 33)" stroke="#882948" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+
      '<path d="M28 32Q28 11 49 12Q64 1 76 21L64 48Z" fill="#f74b69"/>'+
      '<path d="M44 25q4-13 17-8 11 6-1 13l-7-7" fill="#ffb19a"/>'+
      '<path d="M53 56Q23 53 26 21q37 3 39 27Z" fill="#ff8291"/>'+
      '<path d="M42 50Q48 25 81 19Q82 59 53 56Z" fill="#f14d67"/>'+
      '<path d="M56 45q11-2 17-13" stroke="#ffab9f" fill="none"/></g>')},
    {name:"Two hearts",art:art(
      '<g stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">'+
      '<g transform="rotate(17 64 45)"><path d="M64 70C8 30 48 6 64 27 81 6 119 30 64 70Z" fill="#ffb34b" stroke="#aa4b3f"/>'+
      '<path d="M74 25q11-4 13 5" stroke="#ffedb0" fill="none" stroke-width="4"/></g>'+
      '<g transform="rotate(-17 35 58)"><path d="M36 86C-23 43 17 14 36 38 53 14 95 44 36 86Z" fill="#fa637e" stroke="#952b51"/>'+
      '<path d="M13 47c2-7 8-10 12-8" stroke="#ffeae1" fill="none" stroke-width="5"/>'+
      '<path d="M24 72Q49 68 63 47Q62 67 36 84Z" fill="#d93a5e"/></g></g>')}
  ];
  const seal='<svg aria-hidden="true" viewBox="0 0 28 28"><circle cx="14" cy="14" r="13" fill="#285754" stroke="#fff6da" stroke-width="2"/><path d="m8 14 4 4 8-9" fill="none" stroke="#fff6da" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const heart='<svg viewBox="0 0 32 30" aria-hidden="true"><path d="M16 28C-13 8 9-5 16 7 23-5 45 8 16 28Z"/></svg>';

  window.createPairs=({sound,win,returnToSky,isActive})=>{
    const deck=byId("deck"),progress=byId("pair-count"),comment=byId("pair-comment"),pips=byId("pair-pips");
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let cards=[],first=null,found=0,locked=false,timer,winning=false;
    pips.innerHTML=heart.repeat(3);

    function progressText(){
      progress.textContent=found+" of 3 pairs";
      Array.from(pips.children).forEach((item,i)=>item.classList.toggle("filled",i<found));
    }
    function paint(card,state) {
      const {button,num,kind}=card;
      card.state=state;
      button.dataset.state=state;
      const visible=state!=="back";
      button.setAttribute("aria-label","Card "+(num+1)+" of 6, "+(visible?drawings[kind].name:"face down")+(state==="matched"?", matched":""));
      button.setAttribute("aria-disabled",String(visible));
      button.tabIndex=state==="matched"?-1:0;
    }
    function finish(){
      if(!winning)return;
      clearTimeout(timer);winning=false;
      if(isActive())returnToSky();
    }
    function turn(card){
      if(!isActive()||locked||card.state!=="back")return;
      paint(card,"front");
      sound.play("paper");
      if(!first){
        first=card;comment.textContent=drawings[card.kind].name+"! Find the other one.";
        return;
      }
      const other=first;
      first=null;
      if(other.kind!==card.kind){
        locked=true;
        comment.textContent="Almost! Try another pair.";
        timer=setTimeout(()=>{
          paint(card,"back");paint(other,"back");
          comment.textContent="Tap two cards to turn them over.";
          locked=false;
        },930);
        return;
      }
      paint(card,"matched");paint(other,"matched");
      found++;progressText();
      sound.play("star");
      comment.textContent=["","A match! Two pairs to go.","Just one more pair!","All three pairs! Your star is shining."][found];
      if(found===3){
        locked=true;winning=true;win();
        timer=setTimeout(finish,reduced.matches?640:1050);
      }else if(card.button.matches(":focus-visible")){
        cards.find(c=>c.state==="back").button.focus({preventScroll:true});
      }
    }
    function reset(){
      clearTimeout(timer);
      first=null;found=0;locked=false;winning=false;
      progressText();comment.textContent="Tap two cards to turn them over.";
      const order=[0,0,1,1,2,2];
      for(let i=order.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [order[i],order[j]]=[order[j],order[i]];
      }
      cards=order.map((kind,num)=>{
        const button=document.createElement("button");
        button.type="button";button.className="pair-card";
        const card={button,kind,num};
        button.innerHTML='<span class="turn-card" aria-hidden="true"><span class="card-side card-night"><span class="edge"></span>'+crescent+'</span>'+
          '<span class="card-side card-day art-'+kind+'">'+drawings[kind].art+'<span class="matched-seal">'+seal+'</span></span></span>';
        paint(card,"back");
        button.addEventListener("click",()=>turn(card));
        return card;
      });
      deck.replaceChildren(...cards.map(c=>c.button));
    }
    deck.addEventListener("keydown",e=>{
      const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[e.key];
      if(!step||e.target.parentNode!==deck)return;
      e.preventDefault();
      const start=cards.findIndex(c=>c.button===e.target);
      for(let i=1;i<7;i++){
        const next=cards[(start+step*i+18)%6];
        if(next.state!=="matched"){next.button.focus();break}
      }
    });
    reset();
    return {reset,finished:()=>found===3,leave(){if(winning){winning=false;clearTimeout(timer)}}};
  };
})();