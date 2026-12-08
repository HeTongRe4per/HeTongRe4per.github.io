(() => {
function init() {
 document.querySelectorAll('.netease').forEach(card => {
 if(card.dataset.ready) return; card.dataset.ready='1';
 const audio=card.querySelector('audio'), button=card.querySelector('button'), progress=card.querySelector('input'), row=card.querySelector('.netease-progress'), time=card.querySelector('.netease-time'), status=card.querySelector('.netease-status');
 audio.controls=false; button.hidden=false; row.hidden=false;
 const timeoutMs=15000;
 let playRequest=0, watchTimer=null, lastTime=audio.currentTime, lastProgressAt=0;
 const format=n=>Number.isFinite(n)?Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'):'--:--';
 const isPlaying=()=>!audio.paused&&!audio.ended&&!audio.error;
 function syncPlayback(){
   const active=isPlaying();
   button.textContent=active?'⏸︎':'▶';
   button.setAttribute('aria-label',active?'暂停':'播放');
   button.setAttribute('aria-pressed',String(active));
 }
 function stopWatch(){
   if(watchTimer!==null) clearInterval(watchTimer);
   watchTimer=null;
 }
 function resumed(){
   lastTime=audio.currentTime;
   lastProgressAt=Date.now();
   status.textContent='';
   syncPlayback();
 }
 function checkProgress(){
   if(isPlaying()&&!audio.seeking&&audio.currentTime>lastTime){
     resumed();
   } else if(Date.now()-lastProgressAt>=timeoutMs){
     // Inform only: never pause, reload or replace the ongoing media request.
     status.textContent='加载较慢，请稍候或暂停后重试。';
   }
   lastTime=audio.currentTime;
 }
 function startWatch(){
   if(watchTimer!==null) return;
   lastTime=audio.currentTime;
   lastProgressAt=Date.now();
   watchTimer=setInterval(checkProgress,1000);
 }
 function update(){
   const known=Number.isFinite(audio.duration)&&audio.duration>0;
   progress.disabled=!known;
   progress.value=known?audio.currentTime/audio.duration*100:0;
   time.textContent=format(audio.currentTime)+' / '+format(audio.duration);
   progress.setAttribute('aria-valuetext',time.textContent);
   if(isPlaying()&&!audio.seeking&&audio.currentTime>lastTime) resumed();
   syncPlayback();
 }
 async function play(){
   const request=++playRequest;
   status.textContent='正在加载…';
   startWatch();
   try {
     await audio.play();
     if(request!==playRequest) return;
     syncPlayback();
   } catch(e) {
     if(request!==playRequest) return;
     syncPlayback();
     if(isPlaying()) return;
     stopWatch();
     if(e.name==='AbortError'){status.textContent='';return;}
     status.textContent=e.name==='NotAllowedError'
       ?'浏览器阻止了自动播放，请点击播放。'
       :'暂时无法播放，请点击歌曲标题前往网易云收听（可能是授权或网络限制）。';
   }
 }
 button.addEventListener('click',()=>audio.paused?play():audio.pause());
 audio.addEventListener('play',()=>{
   document.querySelectorAll('.netease audio').forEach(other=>{if(other!==audio)other.pause();});
   startWatch();
   syncPlayback();
 });
 audio.addEventListener('playing',()=>{startWatch();resumed();});
 audio.addEventListener('waiting',()=>{if(isPlaying()){startWatch();if(!status.textContent)status.textContent='正在缓冲…';}});
 audio.addEventListener('stalled',()=>{if(isPlaying())startWatch();});
 audio.addEventListener('seeking',()=>{
   if(isPlaying()){
     startWatch();
     lastTime=audio.currentTime;
     lastProgressAt=Date.now();
     status.textContent='正在缓冲…';
   }
 });
 audio.addEventListener('pause',()=>{++playRequest;stopWatch();syncPlayback();if(!audio.error)status.textContent='';});
 audio.addEventListener('ended',()=>{++playRequest;stopWatch();status.textContent='';update();});
 ['timeupdate','loadedmetadata','durationchange','seeked'].forEach(event=>audio.addEventListener(event,update));
 audio.addEventListener('error',()=>{
   if(!audio.error||audio.error.code===1){syncPlayback();return;}
   stopWatch();
   syncPlayback();
   status.textContent='暂时无法播放，请点击歌曲标题前往网易云收听（可能是授权或网络限制）。';
 });
 progress.addEventListener('input',()=>{if(Number.isFinite(audio.duration)&&audio.duration>0){audio.currentTime=Number(progress.value)/100*audio.duration;update();}});
 const image=card.querySelector('img');if(image)image.addEventListener('error',()=>{image.hidden=true;});
 update(); if(card.dataset.auto==='1')play();
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
