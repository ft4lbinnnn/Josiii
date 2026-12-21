window.LittleUI = (() => {
  const $ = id => document.getElementById(id);
  let queue=[], typingTimer=null, toastTimer=null;
  function showToast(message){const el=$("toast");el.textContent=message;el.classList.remove("hidden");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.add("hidden"),2600);}
  function showDialogue(lines){queue=lines.map(([name,text])=>({name,text}));renderDialogue();}
  function renderDialogue(){
    const el=$("dialogue"), item=queue[0];
    if(!item){el.classList.add("hidden");window.dispatchEvent(new Event("dialogueclosed"));return;}
    el.classList.remove("hidden");$("dialogueName").textContent=item.name;$("dialogueFace").textContent=item.name===window.GAME_CONFIG.sender?"🐻":"🐰";
    const text=$("dialogueText");text.textContent="";let i=0;clearInterval(typingTimer);
    typingTimer=setInterval(()=>{text.textContent=item.text.slice(0,++i);if(i>=item.text.length)clearInterval(typingTimer);},20);
  }
  $("dialogueNext").addEventListener("click",()=>{queue.shift();renderDialogue();});
  function modal(html){$("modalContent").innerHTML=html;$("modalLayer").classList.remove("hidden");}
  function closeModal(){$("modalLayer").classList.add("hidden");$("modalContent").innerHTML="";}
  $("modalClose").addEventListener("click",closeModal);
  $("modalLayer").addEventListener("click",e=>{if(e.target===$("modalLayer"))closeModal();});
  function memories(found){
    const items=found.map(x=>`<div class="memory-item">${escapeHtml(x)}</div>`).join("")||"<p>Start exploring to discover little memories here. ♡</p>";
    modal(`<p class="eyebrow">YOUR LITTLE COLLECTION</p><h2>Memories found ✨</h2><div class="memory-list">${items}</div>`);
  }
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  return {showToast,showDialogue,modal,closeModal,memories,escapeHtml};
})();