"use strict";
(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 else root.AetherysSpeech=api;
})(typeof window==="object"?window:globalThis,()=>{
 function pickVoice(synth,language){
  const lang=(language||"en").toLowerCase();
  const voices=synth.getVoices().filter(v=>v.localService&&/^en(?:[-_]|$)/i.test(v.lang));
  return voices.find(v=>v.default&&v.lang.toLowerCase()===lang)
   ||voices.find(v=>v.lang.toLowerCase()===lang)
   ||voices.find(v=>v.default)
   ||voices[0]||null;
 }
 function splitText(text,max=235){
  const parts=[];
  let rest=text.trim();
  while(rest.length>max){
   const win=rest.slice(0,max+1);
   const breaks=[...win.matchAll(/[.!?]["'’”)]*\s/g)];
   let end=breaks.at(-1)?.index;
   if(end!==undefined&&end>=max*.45)end+=breaks.at(-1)[0].trimEnd().length;
   else end=win.lastIndexOf(" ");
   if(end<1)end=win.search(/\s/);
   if(end<1)end=max;
   parts.push(rest.slice(0,end).trim());
   rest=rest.slice(end).trimStart();
  }
  if(rest)parts.push(rest);
  return parts;
 }
 function chapterParts(chapter,offset=0,includeHeading=true){
  const rows=[];
  if(includeHeading)rows.push(chapter.title);
  for(const value of chapter.body.slice(Math.max(0,offset))){
   if(typeof value==="string") rows.push(value);
   else if(value[0]!=="hr")rows.push(value[1]);
   else rows.push("");
  }
  const chunks=[];
  let buf="";
  const flush=()=>{if(buf.trim())chunks.push(...splitText(buf));buf=""};
  for(const row of rows){
   const text=row.trim().replace(/\s+/g," ");
   if(!text){flush();continue}
   if(buf&&buf.length+text.length+2>235)flush();
   buf+=(buf?"\n\n":"")+text;
   if(buf.length>=190)flush();
  }
  flush();
  return chunks.map(text=>({text,title:chapter.title}));
 }
 function makeQueue(book,mode,index,start){
  if(mode==="book")return book.flatMap(chapter=>chapterParts(chapter));
  const chapter=book[index];
  if(!chapter)return [];
  return mode==="here"?chapterParts(chapter,start,false):chapterParts(chapter);
 }
 function createPlayer({synth,Utterance,language,notify,delay=setTimeout,clearDelay=clearTimeout,timeout=6500}){
  let voice=null,mode="idle",items=[],i=0,token=0,active=null,timer=null,position=0;
  const emit=(message)=>notify({mode,title:items[i]?.title||"",message});
  const clear=()=>{if(timer!==null)clearDelay(timer);timer=null};
  function halt(){
   token++;clear();active=null;
   if(synth)synth.cancel();
  }
  function stop(message="Stopped."){
   mode="idle";halt();items=[];i=0;position=0;emit(message);
  }
  function next(){
   const item=items[i];if(!item){stop("Finished.");return}
   const now=++token;
   const u=new Utterance(item.text.slice(position));
   active=u;u.voice=voice;u.lang=voice.lang;u.rate=.94;u.pitch=1;
   const initial=position;
   u.onstart=()=>{if(now!==token)return;clear();emit()};
   u.onboundary=e=>{if(now===token&&Number.isFinite(e.charIndex))position=initial+e.charIndex};
   u.onend=()=>{if(now!==token)return;clear();i++;position=0;active=null;if(mode==="playing")next()};
   u.onerror=e=>{if(now!==token)return;stop(e.error==="not-allowed"?"Your browser blocked playback. Press Play to try again.":"The device voice could not play. Check your speech settings, then try again.")};
   emit();
   timer=delay(()=>{if(now===token)stop("The device voice did not start. Check your speech settings, then try again.")},timeout);
   try{synth.speak(u)}catch{stop("The device voice did not start.")}
  }
  function play(queue){
   if(!synth||!Utterance){emit("This browser does not support read-aloud. Try your main phone or computer browser.");return false}
   const chosen=voice||pickVoice(synth,language);
   if(!chosen){emit("No on-device English voice is available. Enable one in your device’s speech settings, then try again.");return false}
   if(!queue.length){emit("There is no book text to read here.");return false}
   halt();voice=chosen;items=queue;i=0;position=0;mode="playing";next();return true;
  }
  function toggle(){
   if(mode==="playing"){mode="paused";halt();emit()}
   else if(mode==="paused"){mode="playing";next()}
  }
  return {play,toggle,stop,get mode(){return mode}};
 }
 return {pickVoice,chapterParts,makeQueue,createPlayer};
});
