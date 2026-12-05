/* wavo_call.js - WebRTC voice/video calls, free STUN only (ported from the app build) */
(function(){
 if(document.getElementById('call'))return;
 var d=document.createElement('div');
 d.id='call';d.className='hide';
 d.innerHTML='<div class="cstage">'
  +'<video id="cremote" playsinline autoplay></video>'
  +'<video id="clocal" class="hide" playsinline autoplay muted></video>'
  +'<div class="cwho"><div class="cav" id="callav">؟</div><div class="cname" id="cname">-</div><div class="cstat" id="cstat"></div></div>'
  +'</div><div class="cbts" id="cbtns"></div>';
 document.body.appendChild(d);
})();
var CALL={id:0,dir:'',kind:'voice',state:'',pc:null,local:null,remote:null,seq:0,t0:0,timer:0,poll:0,
  mute:false,cam:true,spk:false,facing:'user',peerId:null,q:[],accepted:false};
var ICE=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}];
var TURNICE=[];
function loadTurn(){
 try{var c=JSON.parse(localStorage.getItem('wavo_ice')||'null');if(c&&c.t&&(Date.now()-c.t)<21600000&&c.l&&c.l.length){TURNICE=c.l;return}}catch(e){}
 try{
  fetch(GA.url+'/functions/v1/push',{method:'POST',headers:{'Content-Type':'application/json',apikey:GA.key,Authorization:'Bearer '+GA.key},body:JSON.stringify({action:'turn'})})
   .then(function(r){return r.json()})
   .then(function(j){if(j&&j.iceServers&&j.iceServers.length){TURNICE=j.iceServers;try{localStorage.setItem('wavo_ice',JSON.stringify({t:Date.now(),l:TURNICE}))}catch(e){}}})
   .catch(function(){});
 }catch(e){}
}
loadTurn();
var RING={ac:null,iv:0};
function cEl(i){return document.getElementById(i)}
function callStatus(t){var e=cEl('cstat');if(e)e.textContent=t||''}
function callButtons(){
 var h='',b=cEl('cbtns');if(!b)return;
 if(CALL.state==='incoming'){
  h='<button class="cb end" data-c="decline" title="رفض">'+ic('hang')+'</button>'
   +'<button class="cb ok" data-c="accept" title="رد">'+ic('phone')+'</button>';
 }else if(CALL.state==='ringing'){
  h='<button class="cb end" data-c="hang" title="إلغاء">'+ic('hang')+'</button>';
 }else{
  h='<button class="cb'+(CALL.mute?' on':'')+'" data-c="mute" title="كتم">'+ic(CALL.mute?'micoff':'mic')+'</button>'
   +'<button class="cb'+(CALL.spk?' on':'')+'" data-c="spk" title="السماعة">'+ic('speaker')+'</button>';
  if(CALL.kind==='video'){
   h+='<button class="cb'+(CALL.cam?' on':'')+'" data-c="cam" title="الكاميرا">'+ic(CALL.cam?'video':'videooff')+'</button>'
    +'<button class="cb" data-c="flip" title="تبديل الكاميرا">'+ic('flip')+'</button>';
  }
  h+='<button class="cb end" data-c="hang" title="إنهاء">'+ic('hang')+'</button>';
 }
 b.innerHTML=h;
 [].forEach.call(b.querySelectorAll('[data-c]'),function(x){x.onclick=function(){callAct(x.getAttribute('data-c'))}});
}
function callRender(){
 var box=cEl('call');if(!box)return;
 box.classList.toggle('talking',CALL.state==='talking');
 var lv=cEl('clocal');
 lv.classList.toggle('hide',!(CALL.kind==='video'&&CALL.local));
 if(CALL.local&&CALL.kind==='video'&&!lv.srcObject)lv.srcObject=CALL.local;
 callButtons();
}
function callOpen(state){
 CALL.state=state;
 cEl('call').classList.remove('hide');
 callRender();
}
function callClose(){
 cEl('call').classList.add('hide');
 var v=cEl('cremote');if(v)v.srcObject=null;
 var lv=cEl('clocal');if(lv){lv.srcObject=null;lv.classList.add('hide')}
}
function ringStart(){
 try{
  var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  RING.ac=new AC();
  RING.iv=setInterval(function(){
   try{
    var o=RING.ac.createOscillator(),g=RING.ac.createGain();
    o.type='sine';o.frequency.value=740;g.gain.value=0.07;
    o.connect(g);g.connect(RING.ac.destination);
    o.start();o.stop(RING.ac.currentTime+0.32);
   }catch(e){}
  },1100);
 }catch(e){}
}
function ringStop(){if(RING.iv){clearInterval(RING.iv);RING.iv=0}try{if(RING.ac)RING.ac.close()}catch(e){}RING.ac=null}
function getMedia(kind){
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return Promise.reject({name:'NoSupport'});
 var c={audio:true};
 if(kind==='video')c.video={facingMode:CALL.facing||'user'};
 return navigator.mediaDevices.getUserMedia(c);
}
function callPermFail(e){
 var n=String((e&&e.name)||'');
 var m=n==='NotAllowedError'?'لازم تسمح للمتصفح بالمايك'+(CALL.kind==='video'?' والكاميرا':'')+'. من إعدادات الموقع في المتصفح اسمح بالصلاحية وجرب تاني.'
  :(n==='NoSupport'?'المتصفح ده مش بيدعم المكالمات':'مفيش مايك'+(CALL.kind==='video'?' أو كاميرا':'')+' متاح على الجهاز ده');
 alert(m);
 if(CALL.id&&CALL.dir==='out'){GA.rpc('c_call_state',{p_id:CALL.id,p_state:'end'}).catch(function(){})}
 callTeardown();
}
function sendSig(kind,payload){
 if(!CALL.id)return Promise.resolve();
 return GA.rpc('c_call_sig',{p_id:CALL.id,p_kind:kind,p_payload:payload}).catch(function(){});
}
function mySide(){return CALL.dir==='out'?'a':'b'}
function pcInit(){
 if(!TURNICE.length)loadTurn();
 var pc=new RTCPeerConnection({iceServers:ICE.concat(TURNICE)});
 CALL.pc=pc;
 if(CALL.local)CALL.local.getTracks().forEach(function(t){pc.addTrack(t,CALL.local)});
 pc.ontrack=function(e){
  CALL.remote=e.streams[0];
  var v=cEl('cremote');
  if(v){v.srcObject=CALL.remote;try{v.play().catch(function(){})}catch(err){}}
 };
 pc.onicecandidate=function(e){if(e.candidate)sendSig('cand',e.candidate.toJSON())};
 pc.onconnectionstatechange=function(){
  if(pc.connectionState==='connected'){
   if(CALL.state==='ringing'){callStatus('');startTimer();CALL.state='talking';callRender()}
  }else if(pc.connectionState==='failed'){
   callStatus('الاتصال فشل');
   setTimeout(function(){if(CALL.id)callEnd()},1200);
  }
 };
}
function startTimer(){
 if(CALL.timer)clearInterval(CALL.timer);
 CALL.t0=Date.now();
 CALL.timer=setInterval(function(){
  var sec=Math.floor((Date.now()-CALL.t0)/1000);
  callStatus((CALL.kind==='video'?'مكالمة فيديو · ':'')+fmtDur(sec));
 },500);
}
function applySig(s){
 var pc=CALL.pc;if(!pc||!s)return;
 if(s.kind==='offer'){
  try{pc.setRemoteDescription(new RTCSessionDescription({type:'offer',sdp:s.payload.sdp}))}catch(e){return}
  pc.createAnswer().then(function(ans){
   return pc.setLocalDescription(ans).then(function(){return sendSig('answer',{sdp:ans.sdp,type:ans.type})});
  }).catch(function(){});
 }else if(s.kind==='answer'){
  try{pc.setRemoteDescription(new RTCSessionDescription({type:'answer',sdp:s.payload.sdp})).catch(function(){})}catch(e){}
 }else if(s.kind==='cand'){
  try{pc.addIceCandidate(new RTCIceCandidate(s.payload)).catch(function(){})}catch(e){}
 }
}
function callPoll(){
 if(!CALL.id)return;
 GA.rpc('c_call_get',{p_id:CALL.id,p_after:CALL.seq}).then(function(r){
  var x=r&&r[0];if(!x)return;
  var list=x.sig||[];
  list.forEach(function(s){
   var id=Number(s.id);if(id>CALL.seq)CALL.seq=id;
   if(s.side===mySide())return;
   if(CALL.dir==='in'&&!CALL.accepted){CALL.q.push(s);return}
   applySig(s);
  });
  if(x.state==='decline'){toast('المكالمة اترفضت');callTeardown()}
  else if(x.state==='end'||x.state==='miss'){callTeardown()}
  else if(x.state==='accept'&&CALL.dir==='out'&&CALL.state==='ringing'){callStatus('بيتم الاتصال...')}
 }).catch(function(){});
}
function startPoll(){clearInterval(CALL.poll);CALL.poll=setInterval(callPoll,900);callPoll()}
function stopPoll(){if(CALL.poll){clearInterval(CALL.poll);CALL.poll=0}}
function callTeardown(){
 stopPoll();ringStop();
 if(CALL.timer){clearInterval(CALL.timer);CALL.timer=0}
 if(CALL.pc){try{CALL.pc.close()}catch(e){}CALL.pc=null}
 if(CALL.local){try{CALL.local.getTracks().forEach(function(t){t.stop()})}catch(e){}CALL.local=null}
 var pid=CALL.peerId;
 callClose();
 CALL.id=0;CALL.state='';CALL.q=[];CALL.accepted=false;CALL.seq=0;CALL.remote=null;
 CALL.mute=false;CALL.cam=true;CALL.spk=false;
 if(W.peer&&W.peer.id===pid)setTimeout(function(){loadMsgs(true)},400);
}
function callEnd(){
 if(CALL.id)GA.rpc('c_call_state',{p_id:CALL.id,p_state:'end'}).catch(function(){});
 callTeardown();
}
function callAct(a){
 if(a==='accept')return callAccept();
 if(a==='decline'){
  if(CALL.id)GA.rpc('c_call_state',{p_id:CALL.id,p_state:'decline'}).catch(function(){});
  return callTeardown();
 }
 if(a==='hang')return callEnd();
 if(a==='mute'){
  CALL.mute=!CALL.mute;
  if(CALL.local)CALL.local.getAudioTracks().forEach(function(t){t.enabled=!CALL.mute});
  callButtons();return;
 }
 if(a==='cam'){
  CALL.cam=!CALL.cam;
  if(CALL.local)CALL.local.getVideoTracks().forEach(function(t){t.enabled=CALL.cam});
  callButtons();return;
 }
 if(a==='spk'){
  CALL.spk=!CALL.spk;
  var v=cEl('cremote');
  try{if(v&&v.setSinkId)v.setSinkId(CALL.spk?'default':'').catch(function(){})}catch(e){}
  callButtons();toast(CALL.spk?'الصوت على السماعة':'الصوت على الأذن');return;
 }
 if(a==='flip'){
  CALL.facing=CALL.facing==='user'?'environment':'user';
  getMedia('video').then(function(st){
   var nv=st.getVideoTracks()[0];if(!nv||!CALL.pc)return;
   var snd=CALL.pc.getSenders().filter(function(x){return x.track&&x.track.kind==='video'})[0];
   if(snd)snd.replaceTrack(nv);
   if(CALL.local){CALL.local.getVideoTracks().forEach(function(t){t.stop()});CALL.local.removeTrack(CALL.local.getVideoTracks()[0]);CALL.local.addTrack(nv)}
   var lv=cEl('clocal');if(lv)lv.srcObject=CALL.local;
  }).catch(function(){toast('مش قادر أبدل الكاميرا')});
  return;
 }
}
function callStart(kind){
 if(!W.peer)return;
 if(CALL.id){toast('فيه مكالمة شغالة بالفعل');return}
 CALL.dir='out';CALL.kind=kind;CALL.peerId=W.peer.id;CALL.seq=0;CALL.q=[];CALL.accepted=true;CALL.remote=null;
 cEl('cname').textContent=W.peer.name||(W.peer.phone||'')||'';
 cEl('callav').textContent=(String(W.peer.name||'').trim().charAt(0)||'؟');
 callOpen('ringing');
 callStatus(kind==='video'?'مكالمة فيديو · بيتصل...':'بيتصل...');
 getMedia(kind).then(function(st){
  CALL.local=st;callRender();
  return GA.rpc('c_call_start',{p_to:W.peer.id,p_kind:kind});
 }).then(function(id){
  CALL.id=id;
  pcInit();
  return CALL.pc.createOffer();
 }).then(function(offer){
  return CALL.pc.setLocalDescription(offer).then(function(){
   return sendSig('offer',{sdp:offer.sdp,type:offer.type});
  });
 }).then(function(){
  startPoll();
 }).catch(function(e){callPermFail(e)});
}
function callAccept(){
 getMedia(CALL.kind).then(function(st){
  CALL.local=st;CALL.accepted=true;
  pcInit();callOpen('talking');startTimer();startPoll();
  GA.rpc('c_call_state',{p_id:CALL.id,p_state:'accept'}).catch(function(){});
  var q=CALL.q.slice();CALL.q=[];
  q.forEach(applySig);
  callPoll();
 }).catch(function(e){callPermFail(e)});
}
function checkIncoming(){
 if(!W.peer||CALL.id)return;
 GA.rpc('c_call_in',{p_with:W.peer.id}).then(function(r){
  var x=r&&r[0];if(!x||CALL.id)return;
  CALL.id=x.id;CALL.dir='in';CALL.kind=x.kind;CALL.peerId=W.peer.id;
  CALL.seq=0;CALL.q=[];CALL.accepted=false;CALL.remote=null;
  cEl('cname').textContent=W.peer.name||(W.peer.phone||'')||'';
  cEl('callav').textContent=(String(W.peer.name||'').trim().charAt(0)||'؟');
  callOpen('incoming');
  callStatus(x.kind==='video'?'مكالمة فيديو واردة':'مكالمة صوتية واردة');
  ringStart();startPoll();
 }).catch(function(){});
}
if(cEl('btnVcall'))cEl('btnVcall').onclick=function(){callStart('voice')};
if(cEl('btnVid'))cEl('btnVid').onclick=function(){callStart('video')};
setInterval(function(){if(W.me&&!CALL.id&&!document.hidden)checkIncoming()},4000);
