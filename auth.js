var GA=(function(){
var URL_="https://wdixpcbfuahoxpwvpsye.supabase.co",KEY="sb_publishable_lCZ-CVOg1Pjr3Df2i_P3jg_LobRqHQc",SK="gs";
function get(){try{return JSON.parse(localStorage.getItem(SK)||"null")}catch(e){return null}}
function put(s){try{if(s)localStorage.setItem(SK,JSON.stringify(s));else localStorage.removeItem(SK)}catch(e){}}
function norm(j){return{access_token:j.access_token,refresh_token:j.refresh_token,expires_at:Math.floor(Date.now()/1000)+(j.expires_in||3600),email:j.user&&j.user.email,uid:j.user&&j.user.id}}
function err(j,st){var c=(j&&(j.error_code||j.code))||"",m=(j&&(j.msg||j.message||j.error_description))||"";
 if(c==="invalid_credentials")return"الإيميل أو الباسورد غلط";
 if(c==="user_already_exists"||c==="email_exists")return"الإيميل ده متسجل قبل كده، جرّب تسجّل دخول";
 if(c==="weak_password")return"الباسورد ضعيف، لازم 8 حروف على الأقل";
 if(c==="validation_failed"||/valid email/i.test(m))return"اكتب إيميل صحيح";
 if(c==="over_request_rate_limit"||c==="over_email_send_rate_limit"||st===429)return"محاولات كتير، استنى شوية وجرّب تاني";
 if(c==="signup_disabled")return"التسجيل مقفول حاليا";
 if(c==="email_not_confirmed")return"لازم تأكد الإيميل الأول من الرسالة اللي وصلتلك (شوف كمان فولدر السبام)";
 if(c==="user_banned")return"الحساب ده موقوف";
 if(c==="same_password")return"اختار باسورد مختلف عن القديم";
 if(/invalid_email_domain/.test(m))return"اكتب إيميل حقيقي من مزوّد معروف (Gmail أو Outlook أو Hotmail أو Yahoo أو iCloud أو Proton)";
 if(/invalid_age/.test(m))return"السن لازم يكون رقم من 5 لـ 120";
 if(/invalid_full_name/.test(m))return"اكتب الاسم بالكامل";
 if(/invalid_address/.test(m))return"اكتب العنوان بالتفصيل";
 return"حصل خطأ ("+(c||st||"net")+")"}
function call(path,opt){opt=opt||{};var h={apikey:KEY,"Content-Type":"application/json"};
 if(opt.token)h.Authorization="Bearer "+opt.token;
 return fetch(URL_+path,{method:opt.method||"POST",headers:h,body:opt.body===undefined?undefined:JSON.stringify(opt.body),keepalive:!!opt.keepalive})}
function jf(r){return r.json().catch(function(){return{}})}
function back(){return location.href.split("#")[0].split("?")[0].replace(/admin\.html$/,"")}
function signUp(e,p,data){return call("/auth/v1/signup?redirect_to="+encodeURIComponent(back()),{body:{email:e,password:p,data:data||{}}}).then(function(r){return jf(r).then(function(j){
 if(!r.ok)throw new Error(err(j,r.status));
 if(!j.access_token)return{pending:true};
 var s=norm(j);put(s);return s})})}
function recover(e){return call("/auth/v1/recover?redirect_to="+encodeURIComponent(back()),{body:{email:e}}).then(function(r){return jf(r).then(function(j){if(!r.ok)throw new Error(err(j,r.status));return true})})}
function setPassword(np,t){return call("/auth/v1/user",{method:"PUT",token:t,body:{password:np}}).then(function(r){return jf(r).then(function(j){if(!r.ok)throw new Error(err(j,r.status));return true})})}
function fromHash(){var h=location.hash.replace(/^#/,"");if(!h)return null;var p={};h.split("&").forEach(function(x){var i=x.indexOf("=");if(i>0)p[x.slice(0,i)]=decodeURIComponent(x.slice(i+1).replace(/\+/g," "))});
 try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
 if(p.error_code||p.error)return{error:p.error_code||p.error,desc:p.error_description};
 if(!p.access_token)return null;
 var j={access_token:p.access_token,refresh_token:p.refresh_token,expires_in:+p.expires_in||3600};
 try{var u=JSON.parse(atob(p.access_token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));j.user={email:u.email,id:u.sub}}catch(e){}
 return{session:norm(j),type:p.type||""}}
function signIn(e,p){return call("/auth/v1/token?grant_type=password",{body:{email:e,password:p}}).then(function(r){return jf(r).then(function(j){
 if(!r.ok)throw new Error(err(j,r.status));var s=norm(j);put(s);return s})})}
function token(){var s=get();if(!s)return Promise.resolve(null);
 if(s.expires_at-60>Date.now()/1000)return Promise.resolve(s.access_token);
 return call("/auth/v1/token?grant_type=refresh_token",{body:{refresh_token:s.refresh_token}}).then(function(r){return jf(r).then(function(j){
  if(!r.ok||!j.access_token){if(r.status>=400&&r.status<500)put(null);return null}
  var n=norm(j);put(n);return n.access_token})}).catch(function(){return null})}
function rpc(name,args){return token().then(function(t){if(!t)throw new Error("noauth");
 return call("/rest/v1/rpc/"+name,{token:t,body:args||{}}).then(function(r){return jf(r).then(function(j){if(!r.ok)throw new Error("rpc");return j})})})}
function select(q){return token().then(function(t){if(!t)throw new Error("noauth");
 return call("/rest/v1/"+q,{method:"GET",token:t}).then(function(r){return jf(r).then(function(j){if(!r.ok)throw new Error("sel");return j})})})}
function logout(){var s=get();put(null);if(!s)return Promise.resolve();return call("/auth/v1/logout",{token:s.access_token}).catch(function(){})}
function fetchFile(name,asBlob){return token().then(function(t){if(!t)throw new Error("noauth");
 return fetch(URL_+"/storage/v1/object/authenticated/app/"+name,{cache:"no-cache",headers:{apikey:KEY,Authorization:"Bearer "+t}}).then(function(r){if(!r.ok)throw new Error("file"+r.status);return asBlob?r.blob():r.text()})})}
return{get:get,put:put,recover:recover,setPassword:setPassword,fromHash:fromHash,signUp:signUp,signIn:signIn,token:token,rpc:rpc,select:select,logout:logout,fetchFile:fetchFile,url:URL_,key:KEY}})();
