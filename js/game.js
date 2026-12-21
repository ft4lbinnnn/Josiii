window.LittleGame = (() => {
  let game=null, activeScene="garden", found=new Set(), sceneObjects=[], player=null, move={x:0,y:0}, touchDir="", keys=null, config=null, startupTimer=null, phaserLoading=null, phaserLogged=false;
  const portrait=()=>window.innerWidth<700 && window.innerHeight>window.innerWidth;
  const viewport=()=>portrait()?{w:540,h:900}:{w:960,h:600};
  function logPhaserLoaded(source){
    if(phaserLogged)return;
    phaserLogged=true;
    console.info(`[Josiii] Phaser loaded${source?` from ${source}`:""} (version ${window.Phaser.VERSION||"unknown"}).`);
  }
  function loadPhaserFallback(){
    if(phaserLoading)return phaserLoading;
    const sources=[
      "https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js",
      "https://raw.githubusercontent.com/phaserjs/phaser/v3.80.1/dist/phaser.min.js",
      "https://cdnjs.cloudflare.com/ajax/libs/phaser/3.80.1/phaser.min.js",
      "https://unpkg.com/phaser@3.80.1/dist/phaser.min.js"
    ];
    phaserLoading=new Promise((resolve,reject)=>{
      let index=0;
      const tryNext=()=>{
        if(index===sources.length){reject(new Error("All Phaser CDN fallbacks failed to load."));return;}
        const src=sources[index++],script=document.createElement("script");
        script.src=src;script.async=true;
        script.onload=()=>{if(window.Phaser&&window.Phaser.Game){logPhaserLoaded(src);resolve();}else tryNext();};
        script.onerror=()=>{console.warn(`[Josiii] Phaser fallback failed: ${src}`);tryNext();};
        document.head.appendChild(script);
      };
      tryNext();
    });
    return phaserLoading;
  }
  if(window.Phaser)logPhaserLoaded();
  window.addEventListener("error",event=>{
    if(event.target===window){console.error("[Josiii] Runtime error:",event.error||event.message);if(game)showGameError("A game runtime error occurred. Please refresh the page to continue.");}
  });
  window.addEventListener("unhandledrejection",event=>{
    console.error("[Josiii] Runtime error:",event.reason);if(game)showGameError("A game runtime error occurred. Please refresh the page to continue.");
  });
  function showGameError(message,error){
    if(error)console.error("[Josiii] Runtime error:",error);
    const el=document.getElementById("gameError");
    if(el){el.textContent=message;el.classList.remove("hidden");}
    if(startupTimer){clearTimeout(startupTimer);startupTimer=null;}
  }
  const sceneMeta={
    garden:{label:"Flower Garden",caption:"A little garden full of lovely things.",sky:0xa8d9e9,ground:0x78b985,hill:0x9bcfa2,accent:0xf28eb5},
    waterfall:{label:"Rainbow Falls",caption:"Follow the sound of water and find the rainbow.",sky:0x9bcbe9,ground:0x69b9b2,hill:0x719caa,accent:0xffd36f},
    forest:{label:"Whispering Forest",caption:"A quiet place for stars, stories and wishes.",sky:0x18264d,ground:0x264a50,hill:0x35536b,accent:0xffdf8b},
    memory:{label:"Memory Bridge",caption:"The last stop of this little adventure.",sky:0xf5b5a0,ground:0x648d91,hill:0xb77f91,accent:0xffe2a1}
  };
  const collectibles=[
    ["garden","A tiny reminder: you make ordinary days brighter. ✿"],["garden","Some things are better when shared. ♡"],["garden","You found a pocket of sunshine! ☀"],
    ["waterfall","May you always find colour after rainy days. 🌈"],["waterfall","A little wonder, just for you. ✧"],["waterfall","Keep looking for beautiful things."],
    ["forest","Even the smallest light can brighten the night. ✨"],["forest","Make a wish. The universe is listening. 🌙"],["forest","Some memories are made of quiet moments."],
    ["memory","This little place is yours to revisit. ♡"],["memory","Here's to all the lovely moments ahead."],["memory","The best is yet to come. ✿"]
  ];
  function updateCount(){document.getElementById("collectCount").textContent=found.size;document.getElementById("collectTotal").textContent=collectibles.length;}
  function switchScene(name){
    if(!config.scenes[name]){LittleUI.showToast("This place is taking a little nap for now.");return;}
    activeScene=name;document.getElementById("sceneLabel").textContent=sceneMeta[name].label;document.getElementById("worldCaption").textContent=sceneMeta[name].caption;
    if(game){game.scene.start("world",{name});}
    LittleUI.closeModal();
  }
  function showMap(){
    const html=document.getElementById("mapTemplate").innerHTML;
    LittleUI.modal(html);
    document.querySelectorAll(".world-choices button").forEach(btn=>{
      const name=btn.dataset.scene;btn.disabled=!config.scenes[name];
      btn.addEventListener("click",()=>switchScene(name));
    });
  }
  function interact(x,y,scene){
    let closest=null,dist=Infinity;
    sceneObjects.forEach(o=>{if(o.scene!==scene||o.found)return;const d=Phaser.Math.Distance.Between(x,y,o.x,o.y);if(d<dist){dist=d;closest=o;}});
    if(closest&&dist<95)collect(closest);
    else {const v=viewport();if(scene==="memory"&&Phaser.Math.Distance.Between(x,y,v.w/2,v.h*.57)<150)openFinal();}
  }
  function collect(obj){
    if(obj.found)return;obj.found=true;found.add(obj.id);updateCount();
    obj.glow.setFillStyle(0x9ee5b2,.35);obj.art.setAlpha(.28);
    LittleUI.showToast(obj.message);
    obj.sceneRef.tweens.add({targets:obj.glow,scale:2.2,alpha:0,duration:480});
    if(found.size===collectibles.length){setTimeout(()=>LittleUI.showDialogue([[config.sender,"You found every little surprise!"],[config.recipientCharacter,"There was a message in every corner."],[config.sender,"And now, the final little surprise is waiting for you. ♡"]]),750);}
  }
  function openGift(){LittleUI.modal(`<p class="eyebrow">A LITTLE SOMETHING FOR YOU</p><h2>Your golden ticket ✨</h2><div class="gift-ticket"><div class="ticket-kicker">A LITTLE WORLD PRESENTS</div><h3>${LittleUI.escapeHtml(config.ticketTitle)}</h3><p>${LittleUI.escapeHtml(config.ticketMessage)}</p><div class="ticket-kicker">ADMIT ONE · FOREVER SPECIAL</div></div><p>Made especially for <b>${LittleUI.escapeHtml(config.recipient)}</b>.</p>`);}
  function openLetter(){LittleUI.modal(`<p class="eyebrow">SEALED WITH CARE</p><h2>A letter for you ♡</h2><div class="letter-wrap"><div class="envelope" id="envelope" role="button" tabindex="0" aria-label="Open letter"></div></div><div id="letterReveal" class="letter-paper hidden">${LittleUI.escapeHtml(config.letter)}</div><p class="microcopy">Tap the envelope to open your letter.</p>`);const e=document.getElementById("envelope");const open=()=>{e.classList.add("open");setTimeout(()=>document.getElementById("letterReveal").classList.remove("hidden"),500);};e.addEventListener("click",open);e.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" ")open();});}
  function openAlbum(){const photos=config.photos||[];let cards=photos.map((p,i)=>`<div class="album-card"><img src="${p.data}" alt="Memory ${i+1}"><p>${LittleUI.escapeHtml(p.caption||"A lovely memory")}</p></div>`).join("");if(!cards)cards="<p>No photos have been added yet. The creator can add them from the creator panel.</p>";LittleUI.modal(`<p class="eyebrow">LITTLE MOMENTS, KEPT CLOSE</p><h2>Our memory album 📷</h2><div class="album-grid">${cards}</div>`);}
  function openFinal(){LittleUI.modal(`<div class="final-scene"><div class="big-sun">🌅</div><p class="eyebrow">YOU MADE IT TO THE END</p><h2>A little world, just for you.</h2><p>${LittleUI.escapeHtml(config.finalMessage)}</p><div class="final-actions"><button class="primary-btn" id="finalLetter">Read your letter ♡</button><button class="secondary-btn" id="finalTicket">Golden ticket</button><button class="secondary-btn" id="finalAlbum">Photo album</button></div></div>`);document.getElementById("finalLetter").onclick=openLetter;document.getElementById("finalTicket").onclick=openGift;document.getElementById("finalAlbum").onclick=openAlbum;}
  function start(){
    if(game)return;
    if(!window.Phaser||!window.Phaser.Game){
      if(phaserLoading)return false;
      showGameError("Loading the game engine. Please wait…");
      loadPhaserFallback().then(()=>{phaserLoading=null;start();}).catch(error=>{phaserLoading=null;showGameError("Phaser could not be loaded from the available CDNs. Check your connection and refresh the page.",error);});
      return false;
    }
    logPhaserLoaded();
    const errorEl=document.getElementById("gameError");if(errorEl){errorEl.textContent="";errorEl.classList.add("hidden");}
    class World extends Phaser.Scene{
      constructor(){super("world");}
      init(data){this.worldName=data.name||activeScene;this.restorePosition=data.position||null;this.resizing=!!data.resizing;console.info(`[Josiii] World scene started: ${this.worldName}.`);}
      create(){
        try{this.createWorld();sceneStarted=true;console.info(`[Josiii] World scene created: ${this.worldName} (${this.worldWidth}x${this.worldHeight}).`);if(startupTimer){clearTimeout(startupTimer);startupTimer=null;}}
        catch(error){showGameError("The game environment could not be created. Please refresh the page and try again.",error);throw error;}
      }
      createWorld(){
        const name=this.worldName,meta=sceneMeta[name],size=this.scale.gameSize,v=viewport(),W=Math.max(1,size.width||v.w),H=Math.max(1,size.height||v.h),g=this.add.graphics();
        this.worldWidth=W;
        this.worldHeight=H;
        g.fillStyle(meta.sky,1);g.fillRect(0,0,W,H);
        // soft clouds or stars
        if(name==="forest"){for(let i=0;i<75;i++){let x=(i*137)%W,y=(i*71)%(H*.38);this.add.circle(x,y,1.5+(i%3),0xfff4c6,.8);}this.add.circle(W*.79,H*.12,48,0xffe9b5);this.add.circle(W*.82,H*.10,45,meta.sky);}
        else {[[W*.12,H*.14],[W*.78,H*.17],[W*.5,H*.25]].forEach(([x,y])=>{this.add.ellipse(x,y,95,30,0xffffff,.65);this.add.ellipse(x+32,y-8,55,34,0xffffff,.65);});}
        g.fillStyle(meta.hill,1);g.fillEllipse(W*.18,H*.43,W*.9,H*.30);g.fillEllipse(W*.83,H*.44,W*.95,H*.32);g.fillStyle(meta.ground,1);g.fillRect(0,H*.56,W,H*.44);
        if(name==="waterfall"){g.fillStyle(0x5b8ea2,1);g.fillTriangle(W*.62,H*.18,W*.95,H*.48,W*.25,H*.48);g.fillStyle(0x8be4e2,1);g.fillRect(W*.48,H*.27,W*.16,H*.34);g.fillEllipse(W*.56,H*.62,W*.55,45,0x82d9d1,.8);this.rainbow(W*.56,H*.29);}
        if(name==="forest"){this.tree(W*.15,H*.62,1.25,0x244b48);this.tree(W*.85,H*.62,1.25,0x244b48);this.add.circle(W*.5,H*.68,45,0xffa65a,.17);this.add.circle(W*.5,H*.68,24,0xffc66e,.7);this.add.text(W*.46,H*.65,"🔥",{fontSize:"42px"});}
        if(name==="memory"){g.fillStyle(0x4d8284,.8);g.fillRect(0,H*.68,W,H*.32);g.lineStyle(3,0xffd9a2,.5);for(let i=0;i<14;i++)g.lineBetween(0,H*.70+i*15,W,H*.70+i*15);g.fillStyle(0xb57c69,1);g.fillPoints([new Phaser.Geom.Point(W*.20,H*.72),new Phaser.Geom.Point(W*.32,H*.57),new Phaser.Geom.Point(W*.68,H*.57),new Phaser.Geom.Point(W*.80,H*.72)],true);this.add.text(W*.44,H*.51,"♡",{fontSize:"70px",color:"#fff0d0"});}
        if(name==="garden"){this.tree(W*.12,H*.62,1.0,0x4d9b68);this.tree(W*.88,H*.62,1.0,0x4d9b68);this.gardenDetails(W,H);}
        if(name==="waterfall"){this.tree(W*.12,H*.62,.85,0x478c70);this.tree(W*.88,H*.62,.85,0x478c70);}
        if(name!=="forest")this.path(W,H);
        const sign=this.add.container(W/2,H*.43);sign.add([this.add.rectangle(0,20,10,65,0x91613e),this.add.rectangle(0,-12,145,48,0xb47a4c).setStrokeStyle(4,0xe7c69a),this.add.text(0,-12,meta.label,{fontFamily:"Nunito",fontSize:"14px",fontStyle:"bold",color:"#fff6e9"}).setOrigin(.5)]);
        const local=collectibles.map((c,i)=>({c,i})).filter(x=>x.c[0]===name);
        sceneObjects=local.map(({c,i},j)=>({id:i,scene:c[0],message:c[1],x:W*(.18+(j%3)*.32),y:H*(.49+Math.floor(j/3)*.18),found:found.has(i)}));
        sceneObjects.forEach(o=>this.makeCollectible(o));
        this.player=this.makePerson(W*(this.restorePosition?.x??.43),H*(this.restorePosition?.y??.83),"🐻",0x8e6ab2);this.friend=this.makePerson(W*.58,H*.83,"🐰",0xd88ca8);
        this.keys=this.input.keyboard.addKeys("W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE");
        this.cameras.main.setBounds(0,0,W,H);this.cameras.main.startFollow(this.player.body,false,.08,.08);this.cameras.main.setZoom(1);
        this.input.on("pointerdown",p=>{const pos=this.cameras.main.getWorldPoint(p.x,p.y);interact(pos.x,pos.y,name);});
        if(!this.resizing&&name==="garden"&&!window.gardenIntroShown){window.gardenIntroShown=true;LittleUI.showDialogue(config.dialogues.garden);}
        else if(!this.resizing&&config.dialogues[name])LittleUI.showDialogue(config.dialogues[name]);
        this.scale.on("resize",this.handleResize,this);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>this.scale.off("resize",this.handleResize,this));
      }
      handleResize(size){const width=size.width,height=size.height;if(width===this.worldWidth&&height===this.worldHeight)return;const position={x:this.player.body.x/this.worldWidth,y:this.player.body.y/this.worldHeight};this.scene.restart({name:this.worldName,position,resizing:true});}
      path(W=960,H=600){const g=this.add.graphics();g.fillStyle(0xe9d5ad,1);g.fillPoints([new Phaser.Geom.Point(W*.39,H),new Phaser.Geom.Point(W*.61,H),new Phaser.Geom.Point(W*.58,H*.56),new Phaser.Geom.Point(W*.42,H*.56)],true);}
      tree(x,y,s,color){const c=this.add.container(x,y);c.setScale(s);c.add([this.add.rectangle(0,35,28,100,0x91613e),this.add.circle(-25,-25,48,color),this.add.circle(22,-35,54,color),this.add.circle(0,-72,42,color)]);c.setDepth(y-40);}
      gardenDetails(W,H){const g=this.add.graphics(),colors=[0xf28eb5,0xffd36f,0xb99bf3,0xff8e82,0xffffff];g.lineStyle(2,0x438a55,.9);for(let i=0;i<22;i++){const side=i%2,x=W*(side?.66:.04)+W*(.28*((Math.floor(i/2)+.5)/11)),y=H*(.62+((i*37)%28)/100),size=3+(i%3);g.lineBetween(x,y+13,x,y+2);g.fillStyle(colors[i%colors.length],.95);for(let p=0;p<5;p++){const a=p*Math.PI*2/5;g.fillCircle(x+Math.cos(a)*size,y+Math.sin(a)*size,size*.68);}g.fillStyle(0xffe98a,1);g.fillCircle(x,y,size*.48);}g.lineStyle(2,0x5ca36b,.45);for(let i=0;i<90;i++){const x=(i*67)%W,y=H*(.59+((i*31)%39)/100);if((x>W*.36&&x<W*.64&&y>H*.66))continue;g.lineBetween(x,y,x+((i%3)-1)*3,y-5-(i%6));}}
      rainbow(x,y){const g=this.add.graphics();[0xff8aa7,0xffc56e,0xfff1a1,0x9bdbad,0x9fc9f1,0xc6a5ee].forEach((c,i)=>{g.lineStyle(8,c,0.9);g.beginPath();g.arc(x,y,125-i*12,Math.PI,Math.PI*2,false);g.strokePath();});}
      makePerson(x,y,emoji,color){const shadow=this.add.ellipse(x,y+17,46,15,0x315b43,.25);const body=this.add.container(x,y);body.add([this.add.ellipse(0,7,34,37,color).setStrokeStyle(2,0xffffff),this.add.circle(0,-17,20,0xffdfc4).setStrokeStyle(2,0xffffff),this.add.text(0,-18,emoji,{fontSize:"25px"}).setOrigin(.5)]);body.setDepth(y);return{body,shadow};}
      makeCollectible(o){const x=o.x,y=o.y;let emoji=o.scene==="waterfall"?"💎":o.scene==="forest"?"⭐":o.scene==="memory"?"💖":"🌸";let glow=this.add.circle(x,y,24,0xfff6b5,.22).setStrokeStyle(2,0xfff5bf,.6);let art=this.add.text(x,y,emoji,{fontSize:"31px"}).setOrigin(.5);let stem=this.add.ellipse(x,y+20,14,5,0x438a55);let obj={...o,glow,art,sceneRef:this};if(o.found){glow.setAlpha(.1);art.setAlpha(.25);}else this.tweens.add({targets:glow,scale:1.3,alpha:.45,duration:900,yoyo:true,repeat:-1});sceneObjects[sceneObjects.findIndex(a=>a.id===o.id)]=obj;}
      update(time,delta){if(!this.player)return;let vx=0,vy=0,k=this.keys;if(k.LEFT.isDown||k.A.isDown)vx=-1;if(k.RIGHT.isDown||k.D.isDown)vx=1;if(k.UP.isDown||k.W.isDown)vy=-1;if(k.DOWN.isDown||k.S.isDown)vy=1;if(touchDir==="left")vx=-1;if(touchDir==="right")vx=1;if(touchDir==="up")vy=-1;if(touchDir==="down")vy=1;if(!document.getElementById("dialogue").classList.contains("hidden"))vx=vy=0;if(vx&&vy){vx*=.707;vy*=.707;}this.player.body.x=Phaser.Math.Clamp(this.player.body.x+vx*175*delta/1000,35,this.worldWidth-35);this.player.body.y=Phaser.Math.Clamp(this.player.body.y+vy*175*delta/1000,portrait()?this.worldHeight*.40:Math.min(250,this.worldHeight*.4),this.worldHeight-(portrait()?90:30));this.player.shadow.setPosition(this.player.body.x,this.player.body.y+17);this.player.body.setDepth(this.player.body.y);this.friend.body.setDepth(this.friend.body.y);if(Phaser.Input.Keyboard.JustDown(k.SPACE))interact(this.player.body.x,this.player.body.y,this.worldName);}
    }
    const v=viewport();let sceneStarted=false;
    startupTimer=setTimeout(()=>{if(!sceneStarted)showGameError("The game is taking too long to start. Check your connection and refresh the page.");},10000);
    const makeGame=type=>new Phaser.Game({type,parent:"gameHost",width:v.w,height:v.h,backgroundColor:"#a8d9e9",scale:{mode:Phaser.Scale.RESIZE,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[World],render:{antialias:false,roundPixels:true,powerPreference:"low-power"}});
    try{
      game=makeGame(Phaser.AUTO);
      console.info(`[Josiii] Game initialized (${v.w}x${v.h}, ${game.renderer?.type===Phaser.CANVAS?"Canvas":"WebGL"}).`);
      return true;
    }catch(error){
      game=null;
      const message=String(error?.message||error).toLowerCase();
      if(!message.includes("webgl")||!message.includes("unsupported")||!Phaser.CANVAS){showGameError("The game engine could not initialize. Please refresh the page and try again.",error);return false;}
      console.warn("[Josiii] WebGL is unavailable; retrying with the Phaser Canvas renderer.",error);
      try{
        game=makeGame(Phaser.CANVAS);
        console.info(`[Josiii] Game initialized (${v.w}x${v.h}, Canvas fallback).`);
        return true;
      }catch(canvasError){game=null;showGameError("Neither WebGL nor Canvas could initialize. Please refresh the page and try again.",canvasError);return false;}
    }
  }
  function setTouch(dir){touchDir=dir;}
  function setup(){
    config=window.GAME_CONFIG;
    document.getElementById("worldMapBtn").onclick=showMap;
    document.getElementById("journalBtn").onclick=()=>LittleUI.memories([...found].map(i=>collectibles[i][1]));
    document.querySelectorAll("#mobileControls button").forEach(btn=>{const d=btn.dataset.dir;btn.addEventListener("pointerdown",e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);setTouch(d);});["pointerup","pointercancel","lostpointercapture"].forEach(ev=>btn.addEventListener(ev,()=>setTouch("")));});
    updateCount();
  }
  return {start,setup,openGift,openLetter,openAlbum,openFinal,switchScene,found};
})();