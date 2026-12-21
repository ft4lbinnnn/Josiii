/* Personalise this starter configuration in admin.html. */
window.DEFAULT_CONFIG = {
  sender: "Milo",
  recipient: "you",
  recipientCharacter: "Luna",
  openingTitle: "A Little World For You",
  openingSubtitle: "Someone made this little universe just for",
  finalMessage: "No matter how big the world gets, I hope you always remember how special you are. Thank you for being part of my little world. ♡",
  letter: "Hey you,\n\nI wanted to make something a little different. A tiny place filled with small surprises, happy thoughts and reminders that you are appreciated.\n\nI hope this little adventure makes you smile. Whenever you need a little sunshine, come back here.\n\nWith lots of care,\nMilo ♡",
  ticketTitle: "A LITTLE MOMENT",
  ticketMessage: "One special day, one lovely memory, and a promise to make more.",
  scenes: {garden:true,waterfall:true,forest:true,memory:true},
  dialogues: {
    garden: [["Milo","Hey, I have something special to show you."],["Luna","A whole garden? You made this for me?"],["Milo","Every little corner has a tiny surprise. Let's explore!"]],
    waterfall: [["Milo","Listen to that water. Doesn't it sound peaceful?"],["Luna","And look! A rainbow!"],["Milo","I hope you find little reasons to smile everywhere you go."]],
    forest: [["Luna","It's so quiet here. I love the stars."],["Milo","Some memories shine even when everything else gets dark."],["Luna","Let's stay here for one more moment."]],
    memory: [["Milo","We made it to our last little place."],["Luna","I don't want the adventure to end."],["Milo","Then let's make this one a memory worth keeping."]]
  },
  photoCaptions: ["A little moment worth keeping","One of my favourite memories"],
  photos: []
};
window.loadWorldConfig = function(){
  let cfg = structuredClone(window.DEFAULT_CONFIG);
  try { const saved=localStorage.getItem("littleWorldConfig"); if(saved) cfg={...cfg,...JSON.parse(saved)}; } catch(e){}
  const params=new URLSearchParams(location.search), packed=params.get("gift");
  if(packed){try{cfg={...cfg,...JSON.parse(decodeURIComponent(escape(atob(packed))))};}catch(e){console.warn("Gift link config could not be read.");}}
  return cfg;
};