'use strict';

const $ = (selector, root=document) => root.querySelector(selector);
const all = (selector, root=document) => Array.from(root.querySelectorAll(selector));
const icon = (button, id) => $('use', button).setAttribute('href','#'+id);
const pad = n => String(n).padStart(2,'0');
const time = seconds => pad(Math.floor(seconds/60))+':'+pad(Math.floor(seconds%60));
let en = false;
const label = pair => pair[en ? 1 : 0];
const nav = $('#navigation'), navToggle = $('#menu-toggle');
function navigation(show) {
  nav.classList.toggle('open',show);
  navToggle.setAttribute('aria-expanded',show);
  icon(navToggle, show?'close':'bars');
}
navToggle.onclick = ()=>navigation(!nav.classList.contains('open'));
document.addEventListener('click',event=>{ if(!navToggle.contains(event.target)) navigation(false) });
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && nav.classList.contains('open')) {navigation(false); navToggle.focus()}
});
all('[data-close]').forEach(button=>button.onclick=e=>{e.preventDefault();button.closest('dialog').close()});
all('[data-open]').forEach(el=>el.onclick=()=>$('#'+el.dataset.open).showModal());
all('.panel').forEach(panel=>panel.addEventListener('click',e=>{
  if(e.target!==panel) return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) panel.close();
}));
const modes=all('.modes-list h3 button'), photos=all('.shot img');
modes.forEach((button,index)=>button.onclick=()=>{
  const show=button.getAttribute('aria-expanded')!=='true';
  modes.forEach((other,i)=>{
    other.setAttribute('aria-expanded',show&&i===index);
    document.getElementById(other.getAttribute('aria-controls')).hidden=!show||i!==index;
    photos[i].hidden=i!==index;
  });
});

// One player for the hero, the sound library and the guided preview. Nothing
// is played or fetched until someone explicitly starts a sound or an exercise.
// Each recording carries one Sicilian photo from the picker through the break.
// These are visual pairings, not recording locations. See media/FieldRecordings.txt.
const sounds=[
  {id:'waves', label:['海浪','Waves'], symbol:'waves', length:48, headline:['西西里海风。','A sea breeze'], voice:['海浪','the waves'],
   photo:'IsolaBella', focus:'54% 58%',
   place:['贝拉岛','Isola Bella'], line:['海浪轻拍礁石。','Waves against the rocks.'],
   artist:'Julian Henke', source:'https://unsplash.com/photos/coastal-landscape-with-rocky-islands-and-blue-sea-e9aNIqqYrjs'},
  {id:'shore', label:['沙岸潮声','Shore'], symbol:'sun', length:64, headline:['西西里潮汐。','A rising tide'], voice:['潮声','the tide'],
   photo:'Vendicari', focus:'60% 24%',
   place:['文迪卡里海滩','Vendicari Beach'], line:['潮水漫过细沙。','The tide rolls over sand.'],
   artist:'Ugeorge', source:'https://commons.wikimedia.org/wiki/File:Spiaggia_Vendicari.jpg'},
  {id:'brook', label:['浅溪','Brook'], symbol:'drop', length:48, headline:['西西里溪流。','A quiet brook'], voice:['溪水','the brook'],
   photo:'Alcantara', focus:'50% 60%',
   place:['阿尔坎塔拉河','Alcantara River'], line:['溪水流过岩隙。','Water slips between rocks.'],
   artist:'Davide Mauro', source:'https://commons.wikimedia.org/wiki/File:Gurne_Alcantara_10.jpg'},
  {id:'rain', label:['细雨','Light rain'], symbol:'rain', length:28, headline:['西西里细雨。','A little rain'], voice:['细雨','the soft rain'],
   photo:'MayRain', focus:'45% 52%',
   place:['西西里山间','Hills of Sicily'], line:['五月，山间细雨。','Soft May rain in the hills.'],
   artist:'Jeanne Boleyn', source:'https://commons.wikimedia.org/wiki/File:Rain_in_May.jpg'},
  {id:'window', label:['窗前雨','Window rain'], symbol:'window', length:52, headline:['西西里夜雨。','A rainy night'], voice:['窗外的雨','the night rain'],
   photo:'Taormina', focus:'44% 46%',
   place:['陶尔米纳','Taormina'], line:['窗外，夜雨初落。','Night rain by the window.'],
   artist:'Michael E', source:'https://commons.wikimedia.org/wiki/File:Taormina_-_Jan_2014_-_027.jpg'},
  {id:'leafRain', label:['雨落林叶','Rain on leaves'], symbol:'leaf', length:56, headline:['西西里清露。','A dewy leaf'], voice:['叶上的雨','rain on leaves'],
   photo:'Erice', focus:'45% 45%',
   place:['埃里切','Erice'], line:['雨滴停在叶尖。','Raindrops on the leaves.'],
   artist:'Agnieszka Kwiecień, Nova', source:'https://commons.wikimedia.org/wiki/File:Borago_officinalis_Og%C3%B3recznik_lekarski_2023-02-22_04.jpg'},
  {id:'wind', label:['原野风','Field wind'], symbol:'wind', length:12, headline:['西西里晚风。','A warm breeze'], voice:['晚风','the breeze'],
   photo:'Sunset', focus:'75% 53%',
   place:['西西里丘陵','Sicilian hills'], line:['晚风拂过山岗。','A breeze at sunset.'],
   artist:'Giuseppe Famiani', source:'https://unsplash.com/photos/a-landscape-with-hills-and-a-sunset-3j2vvufNt2s'},
  {id:'grove', label:['树梢风','Treetops'], symbol:'wind', length:60, headline:['西西里树荫。','A shady oak'], voice:['树梢的风','the oak leaves'],
   photo:'Ficuzza', focus:'52% 50%',
   place:['菲库扎森林','Ficuzza Forest'], line:['橡叶在风里轻响。','Wind in the oak leaves.'],
   artist:'Esculapio', source:'https://commons.wikimedia.org/wiki/File:Quercus_gussonei_Ficuzza_0042.JPG'},
  {id:'birds', label:['林间鸟鸣','Birdsong'], symbol:'bird', length:64, headline:['西西里绿意。','A forest trail'], voice:['鸟鸣','the birds'],
   photo:'Mangalaviti', focus:'34% 62%',
   place:['内布罗迪山林','Nebrodi Mountains'], line:['沿着鸟鸣，走进森林。','Birdsong along the trail.'],
   artist:'Davide Mauro', source:'https://commons.wikimedia.org/wiki/File:Bosco_di_Mangalaviti_07.jpg'}
];
function imagePath(item,small=false){
  if(item.id==='waves')return 'media/IsolaBella.jpg';
  return 'media/scenes/'+(small?'thumbs/':'')+item.photo+'.jpg';
}
const localizedPlace=item=>['rain','wind'].includes(item.id)?label(item.place):label(item.place)+label(['，西西里',', Sicily']);
const strip=$('.thumbs');
const thumbnails=sounds.map(item=>{
  const button=document.createElement('button');
  const thumb=new Image();
  thumb.alt='';
  thumb.src=imagePath(item,true);
  thumb.style.objectPosition=item.focus;
  button.append(thumb);
  button.onclick=()=>{
    if(item===current)return;
    const playing=status();
    select(item);
    if(playing)play();
  };
  return strip.appendChild(button);
});
function describeScene(){
  const place=localizedPlace(current);
  $(en?'h1 span':'h1 em').textContent=label(current.headline);
  $('#listen-invite').textContent=en?'Hear '+label(current.voice)+'. Look into the distance.':'听听'+label(current.voice)+'，把目光交给远方。';
  $('#place').textContent=$('#scene-place').textContent=$('#credit-place').textContent=place;
  $('#scene-line').textContent=label(current.line);
  $('#credit-name').textContent=current.artist;
  $('#credit-source').href=current.source;
  $('#menu-place').textContent=label(current.id==='waves'?['津加罗海湾','Zingaro Bay']:current.place);
  thumbnails.forEach((button,i)=>{
    button.setAttribute('aria-pressed',sounds[i]===current);
    button.title=label(sounds[i].place)+' · '+label(sounds[i].label);
    button.setAttribute('aria-label',button.title);
  });
}
function showScene(){
  describeScene();
  const item=current;
  const root=document.documentElement;
  root.dataset.sound=item.id;
  const small='url("'+imagePath(item,true)+'")';
  root.style.setProperty('--scene-thumb',small);
  root.style.setProperty('--scene-focus',item.focus);
  root.style.setProperty('--menu-scene',item.id==='waves'?'url("media/Zingaro.jpg")':small);
  // Paint the matching thumbnail immediately, then fade in only the latest
  // full-size selection. A late image must never replace a newer scene.
  const image=new Image();
  image.src=imagePath(item);
  const frames=all('.scene-photo');
  frames.forEach(frame=>frame.replaceChildren());
  image.decode().then(()=>{
    if(item!==current)return;
    frames.forEach(frame=>{
      const photo=image.cloneNode();
      photo.alt='';
      frame.replaceChildren(photo);
    });
  }).catch(()=>{}); // The local thumbnail still covers every surface.
  const thumb=thumbnails[sounds.indexOf(item)];
  strip.scrollLeft=thumb.offsetLeft-(strip.clientWidth-thumb.offsetWidth)/2;
}
const player=$('#sound'), level=$('#level'), seek=$('#seek');
const initialSound=new URLSearchParams(location.search).get('sound');
let current=sounds.find(item=>item.id===initialSound) || sounds[0], playback=0, localAudio=null, scrub=null;
const status=()=>!player.paused && !player.ended;
const wavebars=Array.from({length:96},()=>$('.waveform').appendChild(document.createElement('i')));
[5,10,17,12,22,15,8,17,12,6,9].forEach((height,i)=>{
  const el=$('.signal').appendChild(document.createElement('i'));
  el.style.height=height+'px';
  el.style.animationDelay=(-(i*0.21))+'s';
});
const options=sounds.map(item=>{
  const btn=document.createElement('button');
  btn.innerHTML='<svg aria-hidden="true"><use href="#'+item.symbol+'"/></svg><span></span>';
  btn.onclick=()=>{
    if(item===current) toggle();
    else {select(item);play()}
  };
  return $('.tracks').appendChild(btn);
});
function displayProgress() {
  const seconds=scrub?.target ?? (player.currentTime||0);
  const fraction=seconds/current.length;
  $('#position').textContent=time(seconds)+' / '+time(current.length);
  seek.value=Math.round(1000*fraction);
  seek.setAttribute('aria-valuetext',time(seconds));
  wavebars.forEach((bar,i)=>bar.classList.toggle('lit',i<96*fraction));
}
function syncPlayer() {
  const on=status();
  all('[data-sound]').forEach(button=>button.setAttribute('aria-pressed',on));
  const name=label(current.label);
  $('#track').textContent=name;
  $('#ambient-label').textContent=(on?label(['暂停','Pause ']):label(['聆听','Play ']))+name;
  icon($('.round'),on?'pause':'play');
  icon($('.pop-audio'),on?'pause':'speaker');
  $('.pop-audio').setAttribute('aria-label',$('#ambient-label').textContent);
  options.forEach((button,i)=>{
    button.setAttribute('aria-pressed',sounds[i]===current);
    $('span',button).textContent=label(sounds[i].label);
    const active=on&&sounds[i]===current;
    button.setAttribute('aria-label',label(active?['暂停','Pause ']:['播放','Play '])+label(sounds[i].label));
    icon(button,active?'pause':sounds[i].symbol);
  });
  displayProgress();
}
function select(item) {
  playback++;
  player.pause();
  if(localAudio)URL.revokeObjectURL(localAudio);
  scrub=null;localAudio=null;
  current=item;
  showScene();
  if(location.protocol!=='file:'){
    const url=new URL(location.href);
    if(item.id==='waves')url.searchParams.delete('sound');else url.searchParams.set('sound',item.id);
    history.replaceState(null,'',url);
  }
  player.src='media/audio/'+item.id+'.m4a';
  wavebars.forEach((bar,n)=>bar.style.height=(9+envelopes[item.id][n]*.91)+'%');
  $('.audio-error').textContent='';
  syncPlayer();
}
function stop() { playback++;player.pause();syncPlayer() }
async function play() {
  const id=++playback;
  $('.audio-error').textContent='';
  $('#practice-error').textContent='';
  if(!player.hasAttribute('src'))player.src='media/audio/'+current.id+'.m4a';
  try {
    player.volume=level.valueAsNumber/100;
    await player.play();
  } catch (error) {
    if(playback===id && error.name!=='AbortError'){
      const msg=label(['暂时无法播放，请稍后重试。','Audio unavailable. Try again in a moment.']);
      $(practice.open?'#practice-error':'.audio-error').textContent=msg;
    }
  }
  if(id===playback)syncPlayer();
}
function toggle(){ if(status())stop();else play() }
all('[data-sound]').forEach(el=>el.onclick=toggle);
player.addEventListener('timeupdate',displayProgress);
player.addEventListener('play',syncPlayer);
player.addEventListener('pause',syncPlayer);
level.oninput=()=>{player.volume=level.valueAsNumber/100};
// Some static hosts ignore byte ranges. Cache just the selected track
// on demand so the timeline can still seek on those hosts.
seek.oninput=async ()=>{
  const target=seek.valueAsNumber*current.length/1000;
  if(scrub){scrub.target=target;displayProgress();return}
  if(!player.hasAttribute('src'))player.src='media/audio/'+current.id+'.m4a';
  if(localAudio || location.protocol==='file:' || (player.seekable.length && player.seekable.end(0)>=target)){
    if(player.readyState===0){player.preload='metadata';player.load()}
    player.currentTime=target;
    displayProgress();return;
  }
  const request=scrub={target};
  displayProgress();
  try {
    const res=await fetch(player.src);
    if(!res.ok)throw new Error('Audio unavailable');
    const recording=await res.blob();
    if(scrub!==request)return;
    const resume=status();
    localAudio=URL.createObjectURL(recording);
    player.src=localAudio;
    player.preload='auto';
    player.load();
    player.currentTime=request.target;
    if(resume)play();
  } catch {
    if(scrub===request)$('.audio-error').textContent=label(['暂时无法调整进度。','Seeking is temporarily unavailable.']);
  } finally {
    if(scrub===request){scrub=null;displayProgress()}
  }
};
wavebars.forEach((bar,n)=>bar.style.height=(9+envelopes[current.id][n]*.91)+'%');

// Same 15 / 8 / 5 / 7 second structure as the short exercise on Mac.
const quick=[
  [15,'把目光移向远方','Look into the distance'],
  [23,'慢慢眨眼','Blink slowly'],
  [28,'看向指尖','Focus on a fingertip'],
  [35,'再看向远方','Look into the distance again']
];
const routines={
  quick:{label:['轻盈换焦','Refocus'],steps:quick},
  ai:{label:['AI 离屏等候 · 模拟体验','AI wait · Web demo'],steps:quick},
  away:{label:['远眺放松','Look away'],steps:[[20,'找一处远方的风景','Find a view in the distance']]},
  blink:{label:['眨眼除雾 · 节拍引导','Blink · Guided'],steps:[[3,'轻轻闭眼，再睁开','Close your eyes, then open'],[6,'缓慢地再眨一次','Blink slowly again'],[9,'最后一次，放松双眼','One last gentle blink'],[10,'慢慢睁开双眼','Slowly open your eyes']]},
  rest:{label:['闭眼放松','Close your eyes'],steps:[[120,'闭上眼睛，自然呼吸','Close your eyes and breathe naturally']]}
};
const practice=$('#practice'), hold=$('#hold'), speaker=$('#guide-audio');
let run=null, ticker=null, cues=null;
function chime() {
  if(!cues || !run?.audible || cues.state!=='running')return;
  const now=cues.currentTime;
  const bell=cues.createOscillator(),gain=cues.createGain();
  bell.frequency.value=648;
  gain.gain.setValueAtTime(0,now);
  gain.gain.linearRampToValueAtTime(.045*(level.valueAsNumber/100),now+.04);
  gain.gain.exponentialRampToValueAtTime(.00001,now+1.25);
  bell.connect(gain).connect(cues.destination);bell.start(now);bell.stop(now+1.32);
}
function renderPractice() {
  if(!run)return;
  const elapsed=Math.min(run.duration,(run.paused ? run.held : performance.now()-run.start)/1000);
  const step=run.steps.findIndex(([until])=>until>elapsed);
  const done=step<0;
  $('#remaining').textContent=time(Math.ceil(run.duration-elapsed));
  $('.progress').style.strokeDashoffset=elapsed/run.duration;
  if(step===run.index)return;
  if(!done && run.index!==null && run.key!=='blink')chime();
  run.index=step;
  $('#prompt').textContent=done?label(run.key==='ai'?['回复已就绪','Your reply is ready']:['休息结束，欢迎回来','Welcome back']):run.steps[step][en?2:1];
  all('.stage i').forEach((el,i)=>el.classList.toggle('lit',done || i<=step));
  if(run.key==='blink')$('.practice-photo').style.filter='blur('+Math.max(0,9-3*(done?3:step))+'px)';
  if(done){
    run.done=true;clearInterval(ticker);
    chime();stop();
    $('.practice-photo').style.opacity='1';
    hold.hidden=speaker.hidden=true;
    $('#finish').textContent=label(['返回页面','Return to site']);
    $('#finish').focus();
  }
}
function practiceButtons(){
  icon(hold,run.paused?'play':'pause');
  icon(speaker,run.audible?'speaker':'muted');
  hold.setAttribute('aria-label',label(run.paused?['继续','Resume']:['暂停','Pause']));
  speaker.setAttribute('aria-pressed',run.audible);
}
function start(key) {
  const routine=routines[key];
  if(!routine || practice.open)return;
  run={key,...routine, duration:routine.steps.at(-1)[0],wasPlaying:status(),paused:false,audible:true,start:performance.now(),index:null};
  if(!cues && window.AudioContext)cues=new AudioContext();
  if(cues?.state==='suspended')cues.resume().catch(()=>{});
  $('.practice-name').textContent=label(routine.label);
  $('.practice-photo').style.filter='';
  $('.practice-photo').style.opacity=key==='rest' ? '.16' : '1';
  $('.stage').replaceChildren(...routine.steps.map(()=>document.createElement('i')));
  $('#finish').textContent=label(['结束体验','Finish']);
  hold.hidden=speaker.hidden=false;
  practiceButtons();practice.showModal();
  renderPractice();ticker=setInterval(renderPractice,100);
  if(!run.wasPlaying){player.currentTime=0;play()}
}
hold.onclick=()=>{
  if(!run||run.done)return;
  run.paused=!run.paused;
  if(run.paused){run.held=performance.now()-run.start;stop()}
  else{run.start=performance.now()-run.held;if(run.audible)play()}
  practiceButtons();
};
speaker.onclick=()=>{
  if(!run || run.done)return;
  run.audible=!run.audible;
  if(!run.audible)stop();else if(!run.paused)play();
  practiceButtons();
};
practice.addEventListener('close',()=>{
  clearInterval(ticker);
  if(run?.wasPlaying && run.audible)play();else stop();
  $('#practice-error').textContent='';
  run=null;
});
all('[data-practice]').forEach(btn=>btn.onclick=()=>start(btn.dataset.practice));
window.addEventListener('pagehide',()=>{if(practice.open){run.wasPlaying=false;practice.close()} stop()});

const translate = all('[data-en],[data-label],[data-alt]').map(el=>{
  const prop=el.hasAttribute('data-en')?'textContent':el.hasAttribute('data-label')?'aria-label':'alt';
  const chinese=prop==='textContent'?el.textContent:el.getAttribute(prop);
  return ()=> {
    const value= en?(el.dataset.en||el.dataset.label||el.dataset.alt):chinese;
    if(prop==='textContent')el.textContent=value;else el.setAttribute(prop,value);
  };
});
const screenshots = photos.map(img=>[img.getAttribute('src'),img.dataset.enSrc]);
function setLanguage(english){
  en=english;
  document.documentElement.lang=en?'en':'zh-CN';
  document.title=label(['LumenEye · 给眼睛一点西西里海风','LumenEye · A Sicilian break for your Mac']);
  $('#language span').textContent=label(['EN','中文']);
  $('#language').setAttribute('aria-label',label(['Switch to English','切换至中文']));
  translate.forEach(fn=>fn());
  photos.forEach((img,i)=>{img.src=label(screenshots[i])});
  describeScene();syncPlayer();
}
$('#language').onclick=()=>{
  setLanguage(!en);
  if(location.protocol==='file:')return;
  const url=new URL(location.href);
  if(en)url.searchParams.set('lang','en');else url.searchParams.delete('lang');
  history.replaceState(null,'',url);
};
showScene();
if(new URLSearchParams(location.search).get('lang')==='en')setLanguage(true);
else syncPlayer();
