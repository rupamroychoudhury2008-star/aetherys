"use strict";
const $=s=>document.querySelector(s), el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const book=window.AETH_BOOK, view=$("#view"), shelf=$("#shelf"), menu=$("#menu");
const edition=document.body.dataset.edition;
const volumes = {
  "one": {
    "name": "Book One",
    "slug": "",
    "title": "The Oaths of Eldoria",
    "art": "chapter-1.webp",
    "alt": "Barges on the River Aurel beneath the city of Aurelion.",
    "blurb": "As Eldoria closes its borders, the promises made in one household begin to collide with the obligations of a kingdom."
  },
  "two": {
    "name": "Book Two",
    "slug": "book-two",
    "title": "The Road of Missing Names",
    "art": "book-two/chapter-2.webp",
    "alt": "Rain on the road through Eldenbrook below Arvelian Keep.",
    "blurb": "An old survey brings a missing convoy back into question. What began on a road now depends on who gets counted, and whose account can be trusted."
  },
  "three": {
    "name": "Book Three",
    "slug": "book-three",
    "title": "Where the Sky Unravels",
    "art": "book-three/chapter-1.webp",
    "alt": "A lantern beside a stream winding through alder roots at dusk.",
    "blurb": "A stream runs uphill, and the people sent to measure it find a world that no longer behaves as their instruments say it should."
  },
  "four": {
    "name": "Book Four",
    "slug": "book-four",
    "title": "The Shore We Leave Behind",
    "art": "book-four/chapter-2.webp",
    "alt": "A road through coastal vineyards above the open sea in Solmere.",
    "blurb": "On the coast of Solmere, old records bring a distant world into view. Aren and Elera must decide what they owe to that past, and to each other."
  }
};
const volume=volumes[edition]??volumes.one;
const bookTwoArt={
 "chapter-1": "A half-filled glass, an old survey, and a hand resting on the archive table.",
 "chapter-2": "Rain falls on the muddy road through Eldenbrook below Arvelian Keep.",
 "chapter-3": "A letter, a small leaf, and a pencil sketch of a mouse on a winter writing desk.",
 "chapter-4": "A traveler visits a stone cottage near Millstone, past a tidy patch of leeks.",
 "chapter-5": "Worn leather boots sit under a bench at the harbor landing office.",
 "chapter-6": "Waxed-cloth umbrellas shade a stall in the sunshine at Aurelion’s southern gate.",
 "chapter-7": "Thief holds a piece of rope in his mouth at the Greyward frontier barrier.",
 "chapter-8": "A pair of worn boots wrapped in linen rests on the district office bench.",
 "chapter-9": "An indistinct curve cuts through the clouds above an upland valley."
};
const bookName=volume.name, hasPreface=book[0].id==="preface";
const storeKey=key=>"aetherys."+(volume.slug&&key!=="options"?volume.slug+".":"")+key;
const titles=book.map(x=>x.title), ix=new Map(book.map((x,i)=>[x.id,i]));
function get(key,fallback){try{return JSON.parse(localStorage.getItem(storeKey(key)))??fallback}catch{return fallback}}
function set(key,v){try{localStorage.setItem(storeKey(key),JSON.stringify(v))}catch{}}
let pref={theme:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light",size:19,leading:"1.85",focus:false,sans:false,volume:.28,...get("options",{})};
let marks=get("marks",{}), latest=get("latest",null), current="home", active=false, locked=false, ambience="quiet", meter=0, lastSave=0;
const bed=new Audio();bed.loop=true;bed.preload="none";
const archive=[
 ["Historical Backstory","The Solar System, the Crossing, and the beginnings of Aetherys.","history.pdf"],
 ["Master Historical Timeline","Key dates before and after the Crossing, including Eren's birth.","timeline.pdf"],
 ["Eldoria Heraldry and Road Register","Illustrated working author reference for houses, settlements, and roads. Proposed details are not final canon.","eldoria.pdf"]
];
function link(label,id,cls){const a=el("a",cls,label);a.href="#"+id;return a}
function external(label,path,cls){const a=el("a",cls,label);a.href=path;a.target="_blank";a.rel="noopener";return a}
function btn(label,fn,cls){const b=el("button",cls,label);b.type="button";b.addEventListener("click",fn);return b}
function apply(){
 document.documentElement.dataset.theme=pref.theme;
 document.documentElement.style.setProperty("--body-size",pref.size+"px");
 document.documentElement.style.setProperty("--leading",pref.leading);
 document.documentElement.style.setProperty("--readfont",pref.sans?"system-ui,sans-serif":"Georgia,'Times New Roman',serif");
 document.body.classList.toggle("focus",pref.focus);
 $("#theme").textContent=pref.theme==="dark"?"Light":"Dark";
 $("#theme").setAttribute("aria-label","Switch to "+(pref.theme==="dark"?"light":"dark")+" mode");
 $("#size").value=pref.size;$("#sizeText").value=pref.size+" px";$("#spacing").value=pref.leading;
 $("#focus").checked=pref.focus;$("#sans").checked=pref.sans;$("#volume").value=pref.volume;
 bed.volume=pref.volume*(narrator.mode==="playing"?.35:1);
 syncMenu();
}
function persist(){apply();set("options",pref)}
function syncMenu(){
 const mobile=matchMedia("(max-width:930px)").matches||pref.focus;
 menu.setAttribute("aria-expanded",String(mobile?shelf.classList.contains("open"):!shelf.classList.contains("closed")));
}
function closeMenu(){shelf.classList.remove("open");syncMenu()}
menu.onclick=()=>{
 if (matchMedia("(max-width:930px)").matches||pref.focus){shelf.classList.toggle("open");if(shelf.classList.contains("open"))$("#links a[aria-current]")?.focus()}
 else {shelf.classList.toggle("closed")}
 syncMenu();
};
window.addEventListener("resize",syncMenu);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&shelf.classList.contains("open")){closeMenu();menu.focus()}});
$("#settings").onclick=()=>$("#prefs").showModal();
$("#theme").onclick=()=>{pref.theme=pref.theme==="dark"?"light":"dark";persist()};
$("#size").oninput=e=>{pref.size=Number(e.target.value);persist()};
$("#spacing").onchange=e=>{pref.leading=e.target.value;persist()};
$("#focus").onchange=e=>{pref.focus=e.target.checked;shelf.classList.remove("closed","open");persist()};
$("#sans").onchange=e=>{pref.sans=e.target.checked;persist()};
$("#volume").oninput=e=>{pref.volume=Number(e.target.value);persist()};
for(const r of document.querySelectorAll("[name=mood]"))r.onchange=async e=>{
 const value=e.target.value;ambience=value;
 if(value==="quiet"){bed.pause();$("#soundStatus").textContent="Sound off.";return}
 bed.src="assets/"+value+".mp3";
 try{await bed.play();if(ambience===value)$("#soundStatus").textContent=value==="rain"?"Rain is playing.":"Riverside is playing."}
 catch{if(ambience===value){document.querySelector("[name=mood][value=quiet]").checked=true;ambience="quiet";$("#soundStatus").textContent="Sound could not start. Try choosing the soundscape again."}}
};
$("#skip-link").onclick=e=>{e.preventDefault();$("#main").focus();$("#main").scrollIntoView({block:"start"})};
const nav=$("#links");
function navLink(num,label,id,cls){const a=link("",id,cls);a.dataset.target=id;a.append(el("span","",num),el("span","",label));nav.append(a)}
navLink("","Cover","home");
book.forEach((c,i)=>navLink(c.id==="preface"?"":String(i+(hasPreface?0:1)).padStart(2,"0"),c.title,c.id));
navLink("","World Archive","archive","archive-link");
const shelfBack=el("a","archive-link","Saga bookshelf");shelfBack.href="../index.html#books";nav.append(shelfBack);
nav.addEventListener("click",e=>{if(e.target.closest("a"))closeMenu()});
const listenDialog=$("#narration"), scope=$("#listen-scope");
let listenChapter=-1, listenOffset=0;
const narrator=AetherysSpeech.createPlayer({
 synth:window.speechSynthesis,Utterance:window.SpeechSynthesisUtterance,
 language:navigator.language,
 notify({mode,title,message}){
  const status=message||(mode==="paused"?"Paused: ":"Reading: ")+title;
  if($("#listen-state").textContent!==status)$("#listen-state").textContent=status;
  $("#speak-pause").textContent=mode==="paused"?"Resume":"Pause";
  $("#speak-pause").disabled=mode==="idle";
  $("#speak-stop").disabled=mode==="idle";
  $("#listen").textContent=mode==="playing"?"Listening":"Listen";
  $("#listen").setAttribute("aria-label",mode==="playing"?"Listening, open read-aloud controls":"Listen");
  bed.volume=pref.volume*(mode==="playing"?.35:1);
 }
});
function openListen(preferred){
 listenChapter=ix.get(current)??-1;
 listenOffset=scrollMark()?.par??0;
 scope.options[0].disabled=listenChapter<0;
 scope.options[1].disabled=listenChapter<0;
 scope.options[2].textContent=hasPreface?"Whole book from the preface":"Whole book from Chapter One";
 scope.options[1].textContent=book[listenChapter]?.id==="preface"?"Preface from the beginning":"This chapter from the beginning";
 scope.value=listenChapter<0?"book":preferred;
 listenDialog.showModal();
}
$("#listen").onclick=()=>openListen("here");
$("#speak-start").onclick=()=>narrator.play(AetherysSpeech.makeQueue(book,scope.value,listenChapter,listenOffset));
$("#speak-pause").onclick=()=>narrator.toggle();
$("#speak-stop").onclick=()=>narrator.stop();
function openSound(){ $("#sounds").showModal() }
function home(){
 const wrap=el("section","cover volume-cover"), art=el("div","cover-art");
 wrap.dataset.volume=edition;
 const img=el("img");img.src="assets/"+volume.art;img.alt=volume.alt;img.fetchPriority="high";art.append(img);
 const copy=el("div","cover-details");
 copy.append(el("div","eyebrow","AETHERYS · "+bookName.toUpperCase()),el("h1","",volume.title),el("p","cover-blurb",volume.blurb));
 const actions=el("div","cover-actions");
 if(latest&&ix.has(latest)){const resume=link("Continue reading",latest,"button primary");resume.addEventListener("click",()=>{if(current===latest)show()});actions.append(resume,link(hasPreface?"Preface":"Chapter One",book[0].id,"button"))}
 else {actions.append(link("Start reading",book[0].id,"button primary"));if(hasPreface)actions.append(link("Chapter One","chapter-1","button"))}
 copy.append(actions,el("div","cover-note",hasPreface?"PREFACE · NINE ILLUSTRATED CHAPTERS":"NINE ILLUSTRATED CHAPTERS"));
 wrap.append(art,copy);view.append(wrap);
 const quick=el("div","quick");quick.append(btn("Ambience",openSound),link("World Archive","archive","button"));view.append(quick);
}

function read(c,i){
 const artAlt=edition==="two"?bookTwoArt[c.id]:c.alt;
 const hasArt=Boolean(artAlt);
 const page=el("article","page"), head=el("header","chapter-header"+(!hasArt?" no-art":"")), title=el("div");
 title.append(el("div","eyebrow",c.id==="preface"?"BEFORE BOOK ONE":c.label),el("h1","",c.title),el("p","kicker",c.when+(c.when?" · ":"")+Math.max(1,Math.round(c.words/205))+" min read"));
 const controls=el("div","chapter-controls");
 controls.append(btn("Read aloud",()=>openListen("chapter")),btn("Ambience",openSound));title.append(controls);head.append(title);
 if(hasArt){const f=el("figure"),img=el("img");img.src="assets/"+(volume.slug?volume.slug+"/":"")+c.id+".webp";img.alt=artAlt;img.decoding="async";img.width=600;img.height=600;f.append(img);head.append(f)}
 const body=el("div","text"),frag=document.createDocumentFragment();
 c.body.forEach((v,n)=>{const [tag,txt,runs]=typeof v==="string"?["p",v]:v;const part=el(["p","h2","h3","hr"].includes(tag)?tag:"p","",txt);if(runs){part.replaceChildren(...runs.map(([t,m])=>m?el(m,"",t):document.createTextNode(t)))}part.dataset.par=String(n);frag.append(part)});
 body.append(frag);
 const pager=el("nav","pager");pager.setAttribute("aria-label","Chapter navigation");
 pager.append(link(i===0?"Cover":"Previous: "+titles[i-1],i===0?"home":book[i-1].id,"button"));
 pager.append(i===book.length-1?link("World Archive","archive","button"):link("Next: "+titles[i+1],book[i+1].id,"button primary"));
 page.append(head,body,pager);view.append(page);
}
function showArchive(){
 const p=el("section","page"),grid=el("div","archive-grid");
 p.append(el("div","eyebrow","COMPANION MATERIAL"),el("h1","archive-title","World Archive"),el("p","reference-intro","Explore the history and geography behind the novel. These are separate from the reading order and may reveal details from the world’s backstory."));
 for(const [title,desc,file] of archive){
  const card=el("section");const download=el("a","button","Download PDF");download.href="archive/"+file;download.download="";
  card.append(el("h2","",title),el("p","",desc),external("View PDF","archive/"+file,"button"),download);grid.append(card)
 }
 p.append(grid, link("Back to "+bookName,"home","button"));view.append(p);
}
function scrollMark(){
 if(!ix.has(current))return null;
 const text=view.querySelector(".text");if(!text)return null;
 const children=text.children, y=110;
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-18)return {pos:100,par:children.length-1,offset:0};
 if(text.getBoundingClientRect().top>=y)return {pos:0,par:0,offset:0};
 let lo=0,hi=children.length-1;
 while(lo<hi){let mid=(lo+hi)>>1;if(children[mid].getBoundingClientRect().bottom<y)lo=mid+1;else hi=mid}
 return {pos:Math.min(99,Math.round(100*lo/Math.max(1,children.length-1))),par:lo,offset:Math.max(0,Math.round(y-children[lo].getBoundingClientRect().top))};
}
function refresh(remember){
 const m=scrollMark(), pos=m?.pos??0;
 $("#bar").style.width=pos+"%";
 $("#progressLabel").textContent=m?pos+"% THROUGH THIS SECTION":"";
 if(remember&&m&&!locked){marks[current]=m;set("marks",marks)}
}
function show(){
 const requested=location.hash.slice(1)||"home"; current=ix.has(requested)||requested==="archive"?requested:"home";
 locked=true;view.replaceChildren();
 nav.querySelectorAll("[data-target]").forEach(a=>{if(a.dataset.target===current)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 let restore;
 if(ix.has(current)){latest=current;set("latest",current);restore=marks[current];read(book[ix.get(current)],ix.get(current))}
 else if(current==="archive")showArchive();else home();
 document.title=(ix.has(current)?book[ix.get(current)].title+" · ":"")+"Aetherys · "+bookName;
 window.scrollTo(0,0);$("#main").focus({preventScroll:true});
 requestAnimationFrame(()=>{if(restore?.pos){const p=view.querySelector('[data-par="'+Number(restore.par)+'"]');if(p)scrollTo(0,scrollY+p.getBoundingClientRect().top-110+(Number(restore.offset)||0))}requestAnimationFrame(()=>{locked=false;refresh(false)})});
 $("#announce").textContent=ix.has(current)?book[ix.get(current)].title:current==="archive"?"World Archive":"Book cover";
 active=true;
}
if("scrollRestoration" in history)history.scrollRestoration="manual";
window.addEventListener("hashchange",show);
document.addEventListener("click",e=>{if(e.target.closest("a[href^=\"#\"]"))refresh(true)},true);
window.addEventListener("scroll",()=>{if(!active||locked||meter)return;meter=requestAnimationFrame(()=>{meter=0;const now=Date.now();refresh(now-lastSave>450);if(now-lastSave>450)lastSave=now})},{passive:true});
window.addEventListener("pagehide",()=>refresh(true));
apply();show();
