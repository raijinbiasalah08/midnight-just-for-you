(() => {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const pick = (low, high) => low + Math.random() * (high - low);
  const world = document.getElementById("world");
  const dust = document.getElementById("dust");
  const canvas = document.getElementById("fireworks");
  const dots = dust.getContext("2d");
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, dpr = 1;

  // Only an explicit tap on the sound control can create the audio context.
  // These are short interface effects, synthesized on demand. No backing track.
  const sound = (() => {
    let audio, volume, noise, on = false;
    function envelope(source, amplitude, decay, destination, peak = .006) {
      const gain = audio.createGain();
      const t = audio.currentTime;
      gain.gain.setValueAtTime(.00001, t);
      gain.gain.exponentialRampToValueAtTime(amplitude, t + peak);
      gain.gain.exponentialRampToValueAtTime(.00001, t + decay);
      destination.connect(gain).connect(volume);
      source.start(t);
      source.stop(t + decay);
    }
    function thud(high, low, length, amplitude) {
      const osc = audio.createOscillator();
      osc.frequency.setValueAtTime(high,audio.currentTime);
      osc.frequency.exponentialRampToValueAtTime(low,audio.currentTime + length * .47);
      envelope(osc,amplitude,length,osc);
    }
    function hiss(frequency, length, amplitude, attack) {
      const source = audio.createBufferSource();
      source.buffer = noise;
      const filter = audio.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = frequency;
      filter.Q.value = .69;
      source.connect(filter);
      envelope(source,amplitude,length,filter,attack);
    }
    function play(action) {
      if (!on || !audio) return;
      switch (action) {
        case "star":
          thud(1150,1142,.83,.115);
          thud(2876,2865,.32,.034);
          break;
        case "paper": hiss(2800,.32,.148,.067);break;
        case "soft": thud(580,380,.2,.112);break;
        case "pulse": thud(195,95,.35,.24);break;
        case "firework":
          thud(124,43,.72,.23);
          hiss(180,.91,.45,.025);
          hiss(4200,1.3,.058,.14);
          break;
      }
    }
    async function toggle() {
      try {
        if (!audio) {
          const Context = window.AudioContext || window.webkitAudioContext;
          if (!Context) return null;
          audio = new Context();
          volume = audio.createGain();
          volume.gain.value = 0;
          volume.connect(audio.destination);
          noise = audio.createBuffer(1,Math.ceil(audio.sampleRate * 1.5),audio.sampleRate);
          const samples = noise.getChannelData(0);
          for (let i=0;i<samples.length;i++) samples[i] = pick(-1,1);
        }
        if (audio.state !== "running") await audio.resume();
        on = !on;
        volume.gain.setTargetAtTime(on ? .64 : 0,audio.currentTime,.007);
        if (on) play("star");
        return on;
      } catch { on = false; return null; }
    }
    return {play,toggle};
  })();

  // A stable scattering of pinpricks keeps the same positions during resize.
  function seed(value) {
    return () => {
      value = (Math.imul(1664525,value) + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }
  function drawBokeh(next) {
    for(let i=0; i<65; i++){
      const x=next()*w, y=next()*h;
      if(x>w*.15&&x<w*.83&&y>h*.2&&y<h*.78)continue;
      const r=Math.min(39,w*.042)*(.18+next()*.82);
      const haze=dots.createRadialGradient(x,y,0,x,y,r);
      const color=i%3===0?"#ffaa80":i%3===1?"#d2cfff":"#86bbff";
      haze.addColorStop(0,color);haze.addColorStop(.55,color+"65");haze.addColorStop(1,color+"00");
      dots.globalAlpha=.045+next()*.15;dots.fillStyle=haze;dots.fillRect(x-r,y-r,2*r,2*r);
      if(r<12){dots.fillStyle="#ffefce";dots.globalAlpha=.4;dots.beginPath();dots.arc(x,y,r*.17,0,Math.PI*2);dots.fill();}
    }
  }
  function dustLayer() {
    if (!dots) return;
    const next = seed(2027);
    dots.clearRect(0,0,w,h);
    const count = Math.min(800, Math.max(145, Math.floor(w*h/3150)));
    for (let i=0;i<count;i++) {
      const x = next()*w;
      const y = next()*h;
      const dim = x < w*.53 && y > h*.2 && y<h*.73;
      const size = .3 + Math.pow(next(),4) * 1.52;
      dots.fillStyle = next() > .48 ? "#fff0c5":"#d2e8ff";
      dots.globalAlpha = (.28 + next()*.67)*(dim ? .57:1);
      if (size > 1.1) {
        dots.shadowColor = dots.fillStyle;
        dots.shadowBlur = 6 * dpr;
      }
      dots.beginPath();
      dots.arc(x,y,size,0,Math.PI*2);
      dots.fill();
      dots.shadowBlur = 0;
    }
    drawBokeh(next);
    dots.globalAlpha = 1;
  }
  document.querySelectorAll(".twinkle").forEach((star, index) => {
    const next = seed(index * 57 + 42);
    for (let i=0;i<26;i++) {
      const point = document.createElement("i");
      const theta = next()*Math.PI*2;
      const radius = 45 + next()*38;
      point.className = "fleck" + (i < 3 ? " spark" : "");
      point.style.left = 50+Math.sin(theta)*radius+"%";
      point.style.top = 50+Math.cos(theta)*radius+"%";
      point.style.setProperty("--w", (i<3 ? (6+next()*5) : (1+next()*2.3))+"%");
      point.style.setProperty("--delay",(-next()*4)+"s");
      point.style.setProperty("--beat",(1.8+next()*2.7)+"s");
      point.setAttribute("aria-hidden","true");
      star.append(point);
    }
  });

  // Bursts use drag, gravity and a short fading tail. Draw only while active.
  const palette = ["#ff86b7","#ffb1c3","#ffcfe0","#ff9dab","#ffdc94","#fff1bb"];
  let particles = [], launches = [], bloom = [], frame, stillTimer, startTime, reading;
  function reset() {
    cancelAnimationFrame(frame);
    clearTimeout(stillTimer);
    particles.length = 0;
    bloom.length = 0;
    launches.length = 0;
    if (ctx) ctx.clearRect(0,0,w,h);
  }
  function makeBurst({x,y,scale,shade,heart=false,time=0}, age = 0) {
    const unit = (reading?Math.min(w*.4,h*.33,315):Math.min(w*.43,h*.272,310)) * scale;
    if(!reading)world.dispatchEvent(new CustomEvent("sky-burst",{detail:{x,color:palette[shade]}}));
    if(!reading)bloom.push({x:x*w,y:y*h,r:unit*1.28,color:palette[shade],time});
    const amount = Math.round((w < 530 ? 90:125) * (heart ? 1.25 : 1));
    const offset = Math.random();
    for (let i=0; i<amount; i++) {
      const a = i/amount * Math.PI*2 + offset;
      const velocity = unit * (i%3 ? pick(.88,1.12) : pick(.24,.91));
      let vx = Math.cos(a)*velocity;
      let vy = Math.sin(a)*velocity;
      if (heart) {
        vx = unit * Math.pow(Math.sin(a),3)*pick(.95,1.04);
        vy = -unit * (13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16;
      }
      particles.push({
        x:w*x,y:h*y,vx,vy,g:unit*.34,age,birth:time,life:pick(1.48,2.35),
        color:i%7 === 0 ? palette[5] : palette[shade + (i%3 === 0 && shade < 4 ? 1:0)],
        width:pick(.9,2.2),phase:pick(0,6.28)
      });
    }
  }
  function pointAt(p,t) {
    const drag = (1-Math.exp(-1.23*t))/1.23;
    return [p.x+p.vx*drag,p.y+p.vy*drag+.5*p.g*t*t];
  }
  function draw(now) {
    const t = (now - startTime)/1000;
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation = "lighter";
    while (launches.length && launches[0].time <= t) {
      const shell = launches.shift();
      makeBurst(shell,t-shell.time);
      if(t-shell.time < .36) sound.play("firework");
    }
    for(const b of bloom){
      const duration=reduce.matches?.7:t-b.time;
      if(duration>=1.66)continue;
      const glow=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r);
      glow.addColorStop(0,b.color);glow.addColorStop(1,b.color+"00");
      ctx.globalAlpha=.275*Math.exp(-duration*1.24);ctx.fillStyle=glow;
      ctx.fillRect(b.x-b.r,b.y-b.r,b.r*2,b.r*2);
    }
    ctx.lineCap = "round";
    if (!reduce.matches) for (const shell of launches) {
      const left = shell.time - t;
      if (left > .68) continue;
      const progress = 1 - left/.68;
      const sx = w*shell.x;
      const sy = h*(shell.y + (.84-shell.y)*Math.pow(1-progress,1.47));
      const length = Math.min(46,h*.1);
      const gradient = ctx.createLinearGradient(sx,sy,sx,sy+length);
      gradient.addColorStop(0,"#fff4c0");gradient.addColorStop(1,"#ffae6900");
      ctx.globalAlpha = .78;
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.6;
      ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx,sy+length);ctx.stroke();
    }
    for (const p of particles) {
      const age = reduce.matches ? p.age : t - p.birth;
      if (age >= p.life) continue;
      const [px,py] = pointAt(p,age);
      const tail = reduce.matches ? .35 : Math.min(age*.56,.25);
      const [tx,ty] = pointAt(p,age-tail);
      const alpha = Math.min(1,(p.life-age)/.85)*(.82+.18*Math.cos(p.phase+age*11));
      ctx.strokeStyle = ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha*.59;
      ctx.lineWidth = p.width*.82;
      ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(px,py);ctx.stroke();
      const [fx,fy] = pointAt(p,Math.max(0,age-tail*1.54));
      ctx.globalAlpha = alpha*.19;
      ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(tx,ty);ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.beginPath();ctx.arc(px,py,p.width*.68,0,Math.PI*2);ctx.fill();
      ctx.globalAlpha = alpha*.16;
      ctx.beginPath();ctx.arc(px,py,p.width*2.6,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    if (reduce.matches) return;
    particles = particles.filter(p => t - p.birth < p.life);
    if (particles.length || launches.length) frame = requestAnimationFrame(draw);
    else reset();
  }
  function start(isReading) {
    if (!ctx) return;
    reset();
    fit();
    reading = isReading;
    startTime = performance.now();
    const side = reading ? (w > 660 ? .13:.063) : .19;
    const shells = (reading?[
      [0,side,.26,1,0], [.32,1-side,.32,.95,1], [.68,.5,.18,.71,4,true],
      [1.13,1-side,.17,.87,0], [1.48,side,.54,.82,4], [1.9,1-side,.55,.88,3],
      [2.25,side,.14,.82,1], [2.61,.5,.21,.91,0,true], [2.97,1-side,.29,.83,4],
      [3.26,side,.35,.98,0]
    ]:[
      [0,.22,.405,.86,0], [.24,.797,.38,.83,4], [.68,.50,.435,1.03,1,true],
      [1.43,.86,.49,.74,3],[1.92,.126,.278,.75,4], [2.32,.715,.297,.86,0],
      [2.81,.385,.436,1.24,4], [3.34,.875,.338,.87,1], [3.57,.182,.486,.84,1],
      [4.08,.58,.38,1.08,0,true], [4.78,.195,.319,1,4], [5.08,.805,.425,.89,4],
      [5.39,.34,.476,.8,1], [5.61,.72,.292,.81,3], [5.86,.5,.445,1.21,0,true]
    ]).map(([time,x,y,scale,shade,heart]) => ({time,x,y,scale,shade,heart}));
    if (reading && w <= 660) {
      // Leave the middle of the stationery clear and fill the visible sky around it.
      const scroll = window.scrollY;
      const visible = Math.min(h,window.innerHeight);
      const ring = [[.21,.89],[.84,.85],[.51,.08],[.79,.12],[.03,.51],[.93,.56],[.14,.08],[.5,.91],[.86,.89],[.15,.82]];
      for (const [i, shell] of shells.entries()) {
        const [x,y] = ring[i];
        shell.x = x;
        shell.y = (scroll + visible*y)/h;
        shell.scale *= .92;
      }
    }
    if (reduce.matches) {
      for (let i=0;i<(reading ? 6:3);i++) makeBurst(shells[i],.67);
      sound.play("firework");
      draw(startTime);
      stillTimer = setTimeout(reset,4300);
    } else {
      launches = shells;
      frame = requestAnimationFrame(draw);
    }
  }
  function fit() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = Math.min(2,window.devicePixelRatio || 1);
    if (w === width && h === height && dpr === ratio) return;
    w=width;h=height;dpr=ratio;
    for (const surface of [dust,canvas]) {
      surface.width = Math.round(w*ratio);
      surface.height = Math.round(h*ratio);
      surface.getContext("2d")?.setTransform(ratio,0,0,ratio,0,0);
    }
    dustLayer();
    if (particles.length && reduce.matches) draw(performance.now());
  }
  fit();
  if ("ResizeObserver" in window) new ResizeObserver(fit).observe(world);
  else window.addEventListener("resize",fit);
  if (reduce.addEventListener) reduce.addEventListener("change",reset);
  window.nightSky = {sound,fireworks:{start,stop:reset}};
})();
