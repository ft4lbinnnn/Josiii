window.addEventListener("DOMContentLoaded",()=>{
  window.GAME_CONFIG=window.loadWorldConfig();
  const cfg=window.GAME_CONFIG,$=id=>document.getElementById(id);
  $("recipientIntro").textContent=cfg.recipient;
  $("openingTitle").textContent=cfg.openingTitle;
  const title=$("openingTitle");title.innerHTML=title.textContent.replace(" For You","<br>For You").replace("For You","<em>For You</em>");
  $("startBtn").addEventListener("click",()=>{$("intro").classList.add("hidden");$("worldScreen").classList.remove("hidden");LittleGame.setup();LittleGame.start();});
  let sound=false;function toggleSound(){sound=!sound;$("soundToggle").textContent=sound?"♫ Sound on":"♫ Sound off";$("soundWorldBtn").textContent=sound?"♫":"♪";LittleUI.showToast(sound?"Sound enabled (ambient audio can be added in creator settings).":"Sound off");}
  $("soundToggle").onclick=toggleSound;$("soundWorldBtn").onclick=toggleSound;
  // Secret final destination shortcut after all collectibles.
  window.addEventListener("keydown",e=>{if(e.key.toLowerCase()==="g"&&LittleGame.found.size>=12)LittleGame.switchScene("memory");});
});