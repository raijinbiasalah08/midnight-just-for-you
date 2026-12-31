(() => {
  "use strict";
  const story = window.OUR_STORY;
  const $ = id => document.getElementById(id);
  const world = $("world");
  const stars = Array.from(document.querySelectorAll(".star"));
  const scenes = Array.from(document.querySelectorAll(".screen"));
  const returns = document.querySelectorAll(".return");
  const opened = new Set();
  const {sound, fireworks} = window.nightSky;
  let hearts=0;
  let currentStar;
  let timer;

  // All personalized words stay as text, including apostrophes, emoji and line breaks.
  const text = (id, value) => { $(id).textContent = value; };
  const announce = value => text("status", value);
  function fillStory() {
    const ending = document.createElement("span");
    ending.className = "tail";
    ending.textContent = "for you. ";
    ending.append(document.querySelector(".greeting .love-mark"));
    $("hello").append("Hey " + story.nickname + ", I hid three things in the sky ", ending);
    if(story.herName&&story.herName!=="You")text("letter-label","For "+story.herName+" · Open my letter");
    const name=document.createElement("span");
    name.textContent=story.nickname+"!";
    $("happy").append("Happy New Year, ",name);
    text("secret",story.secret);
    text("letter-body", story.letter);
    text("signature", [story.signOff, story.myName].filter(Boolean).join(" "));

    const img=$("snapshot");
    function setPortrait(usePhoto){
      img.hidden=!usePhoto;
      $("secret").hidden=usePhoto;
      $("window").classList.toggle("has-photo",usePhoto);
      if(!$("window").classList.contains("melted")) {
        text("frost-tip",usePhoto?"Brush away the stardust to see our photo.":"Brush away the stardust for a surprise.");
        $("melt").lastChild.textContent=usePhoto?"Reveal photo":"Reveal surprise";
      }
    }
    setPortrait(Boolean(story.photo?.trim()));
    if(story.photo?.trim()){
      img.alt=story.photoDescription || "A photo of us.";
      img.onload=()=>setPortrait(true);
      img.onerror=()=>setPortrait(false);
      img.src=story.photo;
    }

  }

  function show(view, focusId) {
    world.dataset.view = view;
    document.querySelector(".star-map").inert = view !== "sky";
    scenes.forEach(scene => { scene.hidden = scene.id !== view; });
    window.scrollTo(0, 0);
    if (focusId) $(focusId).focus({preventScroll:true});
  }
  function labelReturnButtons() {
    returns.forEach(btn => {
      const key = btn.closest(".screen").id;
      const done = opened.has(key);
      btn.classList.toggle("primary", done);
      btn.classList.toggle("simple", !done);
      btn.textContent = opened.size === 3 ? "See our constellation" : "Back to the sky";
    });
  }
  function complete(key) {
    opened.add(key);
    updateSky();
    labelReturnButtons();
  }
  function updateSky() {
    const done = opened.size === 3;
    stars.forEach(star => {
      const seen = opened.has(star.dataset.story);
      star.classList.toggle("opened", seen);
      star.setAttribute("aria-label", seen ? star.dataset.label.replace("Open", "Reopen") : star.dataset.label);
    });
    document.querySelector(".star-map").classList.toggle("connected",done);
    text("tally",opened.size+" / 3");
    $("score").setAttribute("aria-label",opened.size+" of 3 stars opened");
    document.querySelectorAll(".score-stars svg").forEach((icon,i)=>icon.classList.toggle("filled",opened.has(stars[i].dataset.story)));
    $("hint").hidden = done;
    $("midnight").hidden = !done;
    const hints = ["Tap a star to begin", "Two more stars to open", "One more star to open"];
    if (!done) text("tip", hints[opened.size]);
  }
  function backToSky() {
    if(world.dataset.view==="wish")matching.leave();
    sound.play("soft");
    show("sky");
    updateSky();
    const next = stars.find(star => !opened.has(star.dataset.story));
    const target = !next ? $("midnight") : !opened.has(currentStar.dataset.story) ? currentStar : next;
    target.focus({preventScroll:true});
    announce(next ? opened.size + " of 3 stars opened." : "All three stars are connected. Meet me at midnight.");
  }
  function openStar(star) {
    currentStar = star;
    const view = star.dataset.story;
    sound.play("star");

    if (view === "wish" && matching.finished()) matching.reset();
    labelReturnButtons();
    show(view, view + "-title");
    if(view==="memory") frost.resize();
  }
  stars.forEach(star => {
    star.dataset.label = star.getAttribute("aria-label");
    star.addEventListener("click", () => openStar(star));
  });
  returns.forEach(btn => btn.addEventListener("click", backToSky));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && ["memory","joke","wish"].includes(world.dataset.view)) backToSky();
  });

  const frost=window.keepSakes.frost(
    $("frost"),$("window"),$("melt"),
    () => {
      complete("memory");
      sound.play("star");
      $("secret-page").setAttribute("aria-hidden","false");
      $("frost-tip").hidden=true;
      announce($("snapshot").hidden?story.secret:$("snapshot").alt);
      if(document.activeElement===$("melt"))$("memory").querySelector(".return").focus({preventScroll:true});
      $("melt").hidden=true;
    },
    () => {
      $("secret-page").setAttribute("aria-hidden","true");
      $("melt").hidden=false;
      $("frost-tip").hidden=false;
    }
  );

  const heartButton=$("send-heart");
  $("hearts").innerHTML='<svg viewBox="0 0 40 36"><path d="M20 34C-17 10 7-9 20 7C33-9 57 10 20 34Z"/></svg>'.repeat(3);
  function setHearts(value){
    hearts=value;
    const rink=$("ice");
    rink.dataset.hearts=String(value);
    Array.from($("hearts").children).forEach((heart,i)=>heart.classList.toggle("sent",i<hearts));
    heartButton.setAttribute("aria-label","Send a heart, "+value+" of 3 sent");
    rink.dispatchEvent(new CustomEvent("hearts",{detail:value}));
  }
  function resetHearts(){
    setHearts(0);
    text("bench-hint","Send three hearts to scoot us closer.");
    heartButton.hidden=false;
    $("kiss").hidden=true;
    text("kiss","");
  }
  heartButton.addEventListener("click",()=>{
    if(hearts>=3)return;
    setHearts(hearts+1);
    sound.play(hearts===3?"star":"soft");
    text("bench-hint",["","Two more hearts…","One more heart…","Just us two."][hearts]);
    if(hearts===3){
      complete("joke");
      $("kiss").hidden=false;
      text("kiss",story.kiss);
      if(document.activeElement===heartButton)$("joke").querySelector(".return").focus({preventScroll:true});
      heartButton.hidden=true;
    }else announce(hearts+" of 3 hearts sent.");
  });

  const matching=window.createPairs({
    sound,
    win:()=>complete("wish"),
    returnToSky:backToSky,
    isActive:()=>world.dataset.view==="wish"
  });

  function watchTogether(){
    clearTimeout(timer);
    $("celebration").classList.remove("arrived");
    $("envelope").hidden=$("watch-again").hidden=true;
    show("celebration","happy");
    world.dispatchEvent(new Event("midnight-show"));
    fireworks.start(false);
    announce("We’re watching the fireworks together on our bench.");
    timer=setTimeout(()=>{
      $("celebration").classList.add("arrived");
      $("envelope").hidden=$("watch-again").hidden=false;
      if(document.activeElement!==$("sound"))$("envelope").focus({preventScroll:true});
      announce("Open my letter or watch the fireworks again.");
    },matchMedia("(prefers-reduced-motion: reduce)").matches?4300:7400);
  }
  $("watch-again").addEventListener("click",watchTogether);
  function count(n) {
    if (!n) {
      watchTogether();
      return;
    }
    const digit = $("count");
    digit.classList.remove("beat");
    void digit.offsetWidth;
    digit.textContent = n;
    digit.classList.add("beat");
    sound.play("pulse");
    timer = setTimeout(() => count(n - 1), 1000);
  }
  $("midnight").addEventListener("click", () => {
    if (opened.size < 3) return;
    text("count","3");
    show("countdown", "count");
    count(3);
  });
  $("envelope").addEventListener("click", () => {
    fireworks.stop();
    sound.play("paper");
    show("letter", "letter-title");
  });
  $("replay").addEventListener("click", () => {
    fireworks.start(true);
    announce("Fireworks over Plaza de Bansud.");
  });
  $("reset").addEventListener("click", () => {
    clearTimeout(timer);
    fireworks.stop();
    sound.play("soft");
    opened.clear();
    frost.reset();
    resetHearts();
    matching.reset();
    $("celebration").classList.remove("arrived");
    $("envelope").hidden = $("watch-again").hidden = true;
    updateSky();
    show("sky");
    stars[0].focus({preventScroll:true});
    announce("Back at the beginning. Three stars to open.");
  });
  $("sound").addEventListener("click", async () => {
    const on = await sound.toggle();
    $("sound").setAttribute("aria-pressed", String(on));
    text("sound-label", on ? "Sound on" : "Sound off");
    if (on === null) announce("Sound isn’t available in this browser.");
  });

  fillStory();
  resetHearts();
  updateSky();
})();
