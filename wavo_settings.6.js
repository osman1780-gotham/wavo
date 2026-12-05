/* Wavo web 2.0 - settings, broadcast lists, sticker packs */

function applyCfg(){/* hook for cfg-driven UI (wallpapers etc.) later */}

/* ---------- settings ---------- */
function settingsScreen(){
 GA.rpc('c_settings').then(function(c){
  var s=c||{};W.cfg=s;
  var h='<div class="sh">';
  h+='<div class="row2" style="padding:16px"><div class="av" style="width:64px;height:64px;flex:0 0 64px;font-size:24px">'+esc(ini(s.name))+'</div>'
   +'<div><div style="font-size:17px;font-weight:700">'+esc(s.name||'')+'</div>'
   +'<div style="font-size:13px;color:var(--dim);direction:ltr">'+esc(ph(s.phone))+'</div></div></div>';
  h+=row('user','الملف الشخصي','account');
  h+=row('bell','الإشعارات','notif');
  h+=row('eye','الخصوصية','privacy');
  h+=row('block','المحجوبين','blocked');
  h+=row('lock','الأجهزة المتصلة','sessions');
  h+=row('lock','رمز الحماية (خطوتين)','pin');
  h+=row('chart','الباقة','plan');
  h+=row('file','التخزين','storage');
  h+=row('info','آخر التحديثات','news');
  h+=row('info','عن ويفو','about');
  h+=row('out','تسجيل الخروج','logout','red');
  h+='</div>';
  overlay('الإعدادات',h);
  [].forEach.call($('ovBody').querySelectorAll('[data-k]'),function(el){
   el.onclick=function(){settingsAction(el.getAttribute('data-k'),s)};
  });
 }).catch(function(){toast('مش قادر أفتح الإعدادات')});
}
function row(icon,label,k,cls){
 return '<div class="it'+(cls?' '+cls:'')+'" data-ic="'+icon+'" data-k="'+k+'">'+ic(icon)+'<span>'+esc(label)+'</span></div>';
}
function settingsAction(k,s){
 if(k==='logout')return logout();
 if(k==='account')return accountScreen(s);
 if(k==='privacy')return privacyScreen(s);
 if(k==='blocked')return blockedScreen(s);
 if(k==='sessions')return sessionsScreen();
 if(k==='pin')return pinScreen(s);
 if(k==='storage'){try{localStorage.removeItem('wavo_ice');MSRC={}}catch(e){};return toast('اتفضى الكاش')}
 if(k==='plan')return GA.rpc('c_entitlements').then(function(e){
   var lim=(e&&e.limits)||{},f=(e&&e.features)||{};
   overlay('الباقة','<div class="sh"><div class="ir"><span>الباقة الحالية</span><b>'+esc((e&&e.plan)||'free')+'</b></div>'
    +'<div class="ir"><span>عدد حزم الملصقات</span><b>'+esc(lim.packs||0)+'</b></div>'
    +'<div class="ir"><span>ملصقات في الحزمة</span><b>'+esc(lim.stickers_per_pack||0)+'</b></div>'
    +'<div class="hd2">كل حاجة مجانية، ومفيش أي دفع في ويفو.</div></div>');
  }).catch(function(){toast('مش قادر')});
 if(k==='news')return GA.rpc('c_changelog').then(function(rows){
   var h='<div class="sh">';
   (rows||[]).forEach(function(r){h+='<div class="ir" style="flex-direction:column;align-items:flex-start"><b>'+esc(r.title_ar)+' · '+esc(r.version)+'</b><span style="font-size:13px;color:var(--dim);line-height:1.7">'+esc(r.body_ar)+'</span></div>'});
   h+='</div>';overlay('آخر التحديثات',h);
  }).catch(function(){toast('مش قادر')});
 if(k==='about')return overlay('عن ويفو','<div class="sh"><div class="hd2">ويفو شات عربي مجاني. الرسايل النصية بتتشاف من الإدارة لأسباب الأمان، والصور والملفات والرسايل الصوتية بيشوفها المرسل والمستقبل بس.</div><div class="ir"><span>الإصدار</span><b>2.0 web</b></div></div>');
 if(k==='notif')return (window.pushOn?pushOn():toast('الإشعارات بتتظبط من إعدادات المتصفح'));
}
function accountScreen(s){
 overlay('الملف الشخصي','<div class="sh"><div class="hd">اسمك</div><input id="acn" value="'+esc(s.name||'')+'">'
  +'<div class="hd">نبذة</div><input id="aca" value="'+esc(s.about||'')+'">'
  +'<div class="btn" id="acok">حفظ</div></div>');
 $('acok').onclick=function(){
  var nm=$('acn').value.trim(),ab=$('aca').value.trim();
  var p=Promise.resolve();
  if(nm&&nm!==s.name)p=p.then(function(){return GA.rpc('c_set_name',{p_name:nm})});
  if(ab!==(s.about||''))p=p.then(function(){return GA.rpc('c_settings_set',{p:{about:ab}})});
  p.then(function(){closeOverlay();toast('اتحفظ');loadCfg()}).catch(function(){toast('مش قادر أحفظ')});
 };
}
function privacyScreen(s){
 var opts=[['all','الكل'],['contacts','جهات الاتصال'],['none','محدش']];
 function sel(k,label,cur){
  var h='<div class="ir"><span>'+esc(label)+'</span><b>'+esc((opts.filter(function(o){return o[0]===cur})[0]||opts[0])[1])+'</b></div>';
  return h.replace('<div class="ir">','<div class="ir" data-priv="'+k+'">');
 }
 var h='<div class="sh">'+sel('last_seen_who','آخر ظهور',s.last_seen_who)
  +sel('photo_who','صورة الملف',s.photo_who)
  +sel('who_msg','مين يقدر يبعتلك',s.who_msg)
  +sel('who_groups','مين يقدر يضيفك لجروبات',s.who_groups)
  +'<div class="hd2">اضغط على أي سطر تغيّر الاختيار</div></div>';
 overlay('الخصوصية',h);
 [].forEach.call($('ovBody').querySelectorAll('[data-priv]'),function(el){
  el.onclick=function(){
   var k=el.getAttribute('data-priv');
   var cur=s[k]||'all';
   var i=opts.map(function(o){return o[0]}).indexOf(cur);
   var nx=opts[(i+1)%opts.length][0];
   var p={};p[k]=nx;
   GA.rpc('c_settings_set',{p:p}).then(function(r){
    s[k]=nx;el.querySelector('b').textContent=(opts.filter(function(o){return o[0]===nx})[0]||opts[0])[1];
   }).catch(function(){toast('مش قادر أغيّر')});
  };
 });
}
/* ---------- sessions ---------- */
function fmtWhen(t){
 try{
  var d=new Date(t),p=function(n){return n<10?'0'+n:''+n};
  return p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()+' · '+p(d.getHours())+':'+p(d.getMinutes());
 }catch(e){return ''}
}
function sessionsScreen(){
 GA.rpc('c_sessions').then(function(rows){
  rows=Array.isArray(rows)?rows:[];
  var h='<div class="sh">';
  h+='<div class="hd2" style="padding:10px 12px">الجلسات المسجّلة على حسابك. لو شفت جلسة مش عارفها غيّر كلمة السر.</div>';
  if(!rows.length)h+='<div class="hd2">مفيش جلسات</div>';
  rows.forEach(function(s,i){
   h+='<div class="ir"><span style="flex:1">'+(i===0?'الجلسة الحالية':'جهاز تاني')+'</span>'
    +'<b style="font-size:11px;color:var(--dim)">'+esc(fmtWhen(s.updated_at||s.created_at))+'</b></div>';
  });
  h+='<div class="btn" id="skok">تسجيل خروج من باقي الأجهزة</div></div>';
  overlay('الأجهزة المتصلة',h);
  var b=$('skok');
  if(b)b.onclick=function(){
   b.disabled=true;b.textContent='بجرب...';
   GA.rpc('c_session_kill').then(function(n){
    toast('خرجت من '+Number(n||0)+' جهاز');
    closeOverlay();sessionsScreen();
   }).catch(function(){b.disabled=false;b.textContent='تسجيل خروج من باقي الأجهزة';toast('مش قادر')});
  };
 }).catch(function(){toast('مش قادر')});
}
/* ---------- two-step pin ---------- */
function pinScreen(s){
 var has=!!(s&&s.pin);
 var h='<div class="sh">'
  +'<div class="hd2" style="padding:10px 12px">'+(has?'الرمز متفعل. هيتطلب منك بعد كلمة السر.':'لسه مفيش رمز. لو فعّلته هيطلب منك بعد كلمة السر.')+'</div>';
 if(has)h+='<input id="pold" type="password" inputmode="numeric" placeholder="الرمز الحالي">';
 h+='<input id="pnew" type="password" inputmode="numeric" placeholder="رمز جديد (4 لـ 8 أرقام)">'
  +'<input id="pnew2" type="password" inputmode="numeric" placeholder="تأكيد الرمز">'
  +'<div class="btn" id="pok">'+(has?'تغيير الرمز':'تفعيل الرمز')+'</div>'
  +(has?'<div class="it red" id="poff" style="margin-top:6px">إلغاء الرمز</div>':'')
  +'</div>';
 overlay('رمز الحماية',h);
 function setPin(oldp,newp){
  GA.rpc('c_pin_set',{p_old:oldp,p_pin:newp}).then(function(){
   closeOverlay();toast(newp?'اتحفظ':'اتلغى');
  }).catch(function(e){
   var msg=String((e&&e.message)||e||'');
   toast(/wrong pin/i.test(msg)?'الرمز الحالي غلط':'مش قادر');
  });
 }
 $('pok').onclick=function(){
  var o=has?($('pold').value||'').trim():null;
  var a=($('pnew').value||'').trim(),b=($('pnew2').value||'').trim();
  if(!/^[0-9]{4,8}$/.test(a))return toast('الرمز لازم 4 لـ 8 أرقام');
  if(a!==b)return toast('التأكيد مش مطابق');
  setPin(o,a);
 };
 if(has)$('poff').onclick=function(){
  var o=($('pold').value||'').trim();
  if(!o)return toast('اكتب الرمز الحالي الأول');
  setPin(o,'');
 };
}
window.sessionsScreen=sessionsScreen;
window.pinScreen=pinScreen;

function blockedScreen(s){
 var b=s.blocked||[];
 var h='<div class="sh">';
 if(!b.length)h+='<div class="hd2">مفيش حد محجوب</div>';
 b.forEach(function(x){
  var nm=x.name||x.phone||String(x);
  h+='<div class="ir"><span>'+esc(nm)+'</span><button data-unblock="'+esc(x.id||x)+'" style="color:var(--accent);font-size:13px">فك الحجب</button></div>';
 });
 h+='</div>';
 overlay('المحجوبين',h);
 [].forEach.call($('ovBody').querySelectorAll('[data-unblock]'),function(el){
  el.onclick=function(){
   GA.rpc('c_block',{p_uid:el.getAttribute('data-unblock'),p_on:false}).then(function(){toast('اتفك');closeOverlay();settingsScreen()}).catch(function(){toast('مش قادر')});
  };
 });
}

/* ---------- broadcast lists ---------- */
function listsScreen(){
 GA.rpc('c_lists').then(function(rows){
  var h='<div class="sh">';
  h+='<div class="it" data-ic="plus" data-k="__new">'+ic('plus')+'<span>قائمة جديدة</span></div>';
  if(!(rows||[]).length)h+='<div class="hd2">مفيش قوائم لسه</div>';
  (rows||[]).forEach(function(l){
   var nm=l.name||l.p_name||'قائمة';
   var n=(l.members||l.p_members||[]).length;
   h+='<div class="it" data-ic="chart" data-k="send:'+esc(l.id)+'" data-nm="'+esc(nm)+'">'+ic('chart')+'<span>'+esc(nm)+' · '+n+'</span></div>';
  });
  h+='</div>';
  overlay('قوائم البث',h);
  [].forEach.call($('ovBody').querySelectorAll('[data-k]'),function(el){
   el.onclick=function(){
    var k=el.getAttribute('data-k');
    if(k==='__new')return newList();
    if(k.indexOf('send:')===0){
     var id=k.slice(5),nm=el.getAttribute('data-nm');
     overlay(nm,'<div class="sh"><textarea id="bcx" rows="3" placeholder="اكتب رسالتك"></textarea><div class="btn" id="bcok">ابعت للكل</div></div>');
     $('bcok').onclick=function(){
      var t=$('bcx').value.trim();if(!t)return;
      GA.rpc('c_broadcast',{p_list:id,p_body:t}).then(function(n){closeOverlay();toast('اتبعتت لـ '+n)}).catch(function(){toast('مش قادر')});
     };
    }
   };
  });
 }).catch(function(){toast('مش قادر')});
}
function newList(){
 people(function(rows){
  var h='<div class="hd">قائمة جديدة</div><input id="lnm" placeholder="اسم القائمة">';
  rows.forEach(function(p){h+='<div class="row2" data-pick="'+esc(p.id)+'"><div class="av xs">'+esc(ini(p.name))+'</div><span>'+esc(p.name)+'</span><div class="sw" data-sw="1"></div></div>'});
  h+='<div class="btn" id="lok">حفظ</div>';
  sheet(h);
  var picked={};
  [].forEach.call($('shBody').querySelectorAll('[data-pick]'),function(r){
   r.onclick=function(){var id=r.getAttribute('data-pick');var sw=r.querySelector('[data-sw]');
    if(picked[id]){delete picked[id];sw.classList.remove('on')}else{picked[id]=1;sw.classList.add('on')}};
  });
  $('lok').onclick=function(){
   var nm=$('lnm').value.trim(),ids=Object.keys(picked);
   if(!nm||!ids.length){toast('اكتب اسم واختار ناس');return}
   GA.rpc('c_list_save',{p_name:nm,p_members:ids}).then(function(){closeSheet();toast('اتحفظت');listsScreen()}).catch(function(){toast('مش قادر')});
  };
 });
}

/* ---------- sticker packs ---------- */
function packsScreen(){
 GA.rpc('c_pack_list').then(function(rows){
  var packs=Array.isArray(rows)?rows:[];
  var h='<div class="sh">';
  h+='<div class="it" data-ic="plus" data-k="__new">'+ic('plus')+'<span>حزمة جديدة</span></div>';
  if(!packs.length)h+='<div class="hd2">مفيش حزم لسه. اعمل حزمة وضيف فيها صور.</div>';
  packs.forEach(function(p){
   var nm=p.name||p.p_name||'حزمة';
   var n=(p.stickers||p.items||[]).length;
   h+='<div class="it" data-ic="smile" data-k="open:'+esc(p.id)+'" data-nm="'+esc(nm)+'">'+ic('smile')+'<span>'+esc(nm)+' · '+n+' ملصق</span></div>';
  });
  h+='</div>';
  overlay('الملصقات',h);
  [].forEach.call($('ovBody').querySelectorAll('[data-k]'),function(el){
   el.onclick=function(){
    var k=el.getAttribute('data-k');
    if(k==='__new'){
     overlay('حزمة جديدة','<div class="sh"><input id="pkn" placeholder="اسم الحزمة"><div class="btn" id="pkok">إنشاء</div></div>');
     $('pkok').onclick=function(){
      var nm=$('pkn').value.trim();if(!nm)return;
      GA.rpc('c_pack_create',{p_name:nm}).then(function(){closeOverlay();toast('اتعملت');packsScreen()}).catch(function(){toast('مش قادر')});
     };
    }else if(k.indexOf('open:')===0){
     openPack(k.slice(5),el.getAttribute('data-nm'));
    }
   };
  });
 }).catch(function(){toast('مش قادر')});
}
function openPack(id,nm){
 var h='<div class="sh"><div class="it" data-ic="plus" data-k="add">'+ic('plus')+'<span>إضافة ملصق</span></div>'
  +'<div class="it red" data-ic="trash" data-k="del">'+ic('trash')+'<span>حذف الحزمة</span></div></div>';
 overlay(nm||'حزمة',h);
 [].forEach.call($('ovBody').querySelectorAll('[data-k]'),function(el){
  el.onclick=function(){
   var k=el.getAttribute('data-k');
   if(k==='add'){
    var inp=document.createElement('input');inp.type='file';inp.accept='image/*';
    inp.onchange=function(){
     var f=inp.files&&inp.files[0];if(!f)return;
     var ext=(String(f.name||'').match(/\.[a-z0-9]+$/i)||['.png'])[0].toLowerCase();
     var rnd=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():(String(Date.now())+Math.random().toString(16).slice(2));
     var path=W.me.id+'/stickers/'+rnd+ext;
     upload(f,path).then(function(){return GA.rpc('c_pack_add',{p_pack:id,p_path:path})})
      .then(function(){toast('اتضاف');closeOverlay();packsScreen()}).catch(function(){toast('مش قادر')});
    };
    inp.click();
   }else if(k==='del'){
    GA.rpc('c_pack_del',{p_pack:id}).then(function(){toast('اتحذفت');closeOverlay();packsScreen()}).catch(function(){toast('مش قادر')});
   }
  };
 });
}
