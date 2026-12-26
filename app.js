/* noor app.js — Original by Brittany & Chris */
var L={zh:{status_ready:"就绪",status_online:"在线",status_thinking:"思考中...",status_typing:"输入中...",empty_setup:"填入 API Key 即可开始",empty_ready:"说点什么吧",placeholder:"说点什么...",settings:"设置",settings_desc:"填入你的 API 信息，所有数据留在你的浏览器里。",lang:"语言",model:"模型",sys:"系统提示词",save:"保存",cancel_btn:"取消",alert_fill:"请填写 URL 和 Key",cam:"拍照",album:"相册",voice:"语音",file:"文件",loc:"位置",quick:"快捷",timer:"定时",sticker:"表情",clear_confirm:"确定清空所有聊天记录？",name_label:"AI 名字",avatar_label:"AI 头像",avatar_btn:"从相册选择",user_avatar_label:"我的头像",user_avatar_btn:"从相册选择",uid_label:"你的 ID",uid_desc:"分享给朋友加你",friend_label:"好友 ID",friend_add:"添加好友",friend_added:"已添加",voice_start:"录音中...",voice_stop:"录音结束",loc_sending:"正在获取位置...",timer_prompt:"输入定时消息内容：",timer_time:"几分钟后发送？",coming_soon:"即将上线"},en:{status_ready:"ready",status_online:"online",status_thinking:"thinking...",status_typing:"typing...",empty_setup:"fill in your API key to start",empty_ready:"say something",placeholder:"say something...",settings:"Settings",settings_desc:"Fill in your API info. Everything stays in your browser.",lang:"Language",model:"Model",sys:"System Prompt",save:"Save",cancel_btn:"Cancel",alert_fill:"Please fill in URL and Key",cam:"Camera",album:"Album",voice:"Voice",file:"File",loc:"Location",quick:"Quick",timer:"Timer",sticker:"Sticker",clear_confirm:"Clear all chat history?",name_label:"AI Name",avatar_label:"AI Avatar",avatar_btn:"Choose from album",user_avatar_label:"My Avatar",user_avatar_btn:"Choose from album",uid_label:"Your ID",uid_desc:"Share with friends",friend_label:"Friend ID",friend_add:"Add friend",friend_added:"Added",voice_start:"Recording...",voice_stop:"Recording done",loc_sending:"Getting location...",timer_prompt:"Enter timed message:",timer_time:"Send after how many minutes?",coming_soon:"Coming soon"}};

var chat,input,sendBtn,modal,gear,statusEl,toolbar,plusBtn,clearBtn,avatarEl,ainameEl,toastEl;
var fUrl,fKey,fModel,fSys,fLang,fName,fAvatarFile,fUserAvatarFile,fUid,fFriend;
var msgs=[],streaming=null,lang="zh",chatLog=[],uid="";

function t(k){return L[lang][k]||L.en[k]||k}
function cfg(){return JSON.parse(localStorage.getItem("noor_cfg")||"null")}
function saveCfg(c){localStorage.setItem("noor_cfg",JSON.stringify(c))}
function saveLog(){localStorage.setItem("noor_log",JSON.stringify(chatLog))}
function loadLog(){try{return JSON.parse(localStorage.getItem("noor_log")||"[]");}catch(e){return[]}}
function getFriends(){try{return JSON.parse(localStorage.getItem("noor_friends")||"[]");}catch(e){return[]}}
function saveFriends(f){localStorage.setItem("noor_friends",JSON.stringify(f))}
function toast(msg){toastEl.textContent=msg;toastEl.classList.add("on");setTimeout(function(){toastEl.classList.remove("on")},2000)}

function genUid(){
var stored=localStorage.getItem("noor_uid");
if(stored)return stored;
var id="noor_"+Math.random().toString(36).substr(2,8);
localStorage.setItem("noor_uid",id);
return id;
}

function makeAvatar(src,letter,cls){
var el=document.createElement("div");
el.className="chat-av "+(cls||"")+" "+(src?"has-img":"");
if(src){var img=document.createElement("img");img.src=src;img.onerror=function(){el.textContent=letter;el.classList.remove("has-img")};el.appendChild(img)}else{el.textContent=letter}
return el;
}

function getAiAvatar(){var c=cfg();return c&&c.avatarData?c.avatarData:""}
function getAiLetter(){var c=cfg();return c&&c.name?(c.name)[0].toUpperCase():"N"}
function getUserAvatar(){var c=cfg();return c&&c.userAvatarData?c.userAvatarData:""}
function getUserLetter(){return "Y"}

function applyLang(){
statusEl.textContent=cfg()?t("status_online"):t("status_ready");
input.placeholder=t("placeholder");
document.getElementById("sh").textContent=t("settings");
document.getElementById("sd").textContent=t("settings_desc");
document.getElementById("ll").textContent=t("lang");
document.getElementById("ml").textContent=t("model");
document.getElementById("sl").textContent=t("sys");
document.getElementById("nl").textContent=t("name_label");
document.getElementById("avl").textContent=t("avatar_label");
document.getElementById("avbtn").textContent=t("avatar_btn");
document.getElementById("uavl").textContent=t("user_avatar_label");
document.getElementById("uavbtn").textContent=t("user_avatar_btn");
document.getElementById("uidl").textContent=t("uid_label");
document.getElementById("uiddesc").textContent=t("uid_desc");
document.getElementById("frl").textContent=t("friend_label");
document.getElementById("frbtn").textContent=t("friend_add");
document.getElementById("save").textContent=t("save");
document.getElementById("cancel").textContent=t("cancel_btn");
document.getElementById("tb_cam").textContent=t("cam");
document.getElementById("tb_album").textContent=t("album");
document.getElementById("tb_voice").textContent=t("voice");
document.getElementById("tb_file").textContent=t("file");
document.getElementById("tb_loc").textContent=t("loc");
document.getElementById("tb_quick").textContent=t("quick");
document.getElementById("tb_timer").textContent=t("timer");
document.getElementById("tb_sticker").textContent=t("sticker");
}

function applyProfile(){
var c=cfg();if(!c)return;
ainameEl.textContent=c.name||"noor";
if(c.avatarData){
avatarEl.innerHTML="";var img=document.createElement("img");img.src=c.avatarData;avatarEl.appendChild(img);
}else{avatarEl.innerHTML=(c.name||"N")[0].toUpperCase()}
}

function renderMsg(role,text,time,type){
var row=document.createElement("div");
row.className="msg-row "+(role==="user"?"msg-row-user":"msg-row-ai");
if(type==="image"){
var av=makeAvatar(role==="user"?getUserAvatar():getAiAvatar(),role==="user"?getUserLetter():getAiLetter(),role==="user"?"av-user":"av-ai");
var wrap=document.createElement("div");wrap.className="msg-img";
var img=document.createElement("img");img.src=text;wrap.appendChild(img);
var tm=document.createElement("div");tm.className="tm";tm.textContent=time;wrap.appendChild(tm);
if(role==="user"){row.appendChild(wrap);row.appendChild(av)}else{row.appendChild(av);row.appendChild(wrap)}
chat.appendChild(row);return;
}
var av=makeAvatar(role==="user"?getUserAvatar():getAiAvatar(),role==="user"?getUserLetter():getAiLetter(),role==="user"?"av-user":"av-ai");
var div=document.createElement("div");
div.className="msg "+(role==="user"?"user":"ai");
div.textContent=text;
var tm=document.createElement("span");tm.className="tm";tm.textContent=time;
div.appendChild(tm);
if(role==="user"){row.appendChild(div);row.appendChild(av)}else{row.appendChild(av);row.appendChild(div)}
chat.appendChild(row);
}

function showEmpty(){
var c=cfg();
var div=document.createElement("div");div.className="empty";
var b=document.createElement("b");b.textContent=c&&c.name?c.name:"noor";
var s=document.createElement("span");s.textContent=c?t("empty_ready"):t("empty_setup");
div.appendChild(b);div.appendChild(s);chat.appendChild(div);
}

function now(){var d=new Date();return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}

function addMsg(role,text,type){
var em=chat.querySelector(".empty");if(em)em.remove();
var time=now();
renderMsg(role,text,time,type);
chat.scrollTop=chat.scrollHeight;
chatLog.push({role:role,text:text,time:time,type:type||"text"});
saveLog();
}

function handleImageFile(file){
var reader=new FileReader();
reader.onload=function(e){addMsg("user",e.target.result,"image")};
reader.readAsDataURL(file);
}

var mediaRec=null;
function startVoice(){
if(mediaRec&&mediaRec.state==="recording"){mediaRec.stop();return}
navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
toast(t("voice_start"));
mediaRec=new MediaRecorder(stream);
var chunks=[];
mediaRec.ondataavailable=function(e){chunks.push(e.data)};
mediaRec.onstop=function(){stream.getTracks().forEach(function(tr){tr.stop()});
addMsg("user","[voice]");toast(t("voice_stop"));
};
mediaRec.start();setTimeout(function(){if(mediaRec&&mediaRec.state==="recording")mediaRec.stop()},60000);
}).catch(function(){toast("Mic access denied")});
}

function sendLocation(){
toast(t("loc_sending"));
navigator.geolocation.getCurrentPosition(function(pos){
addMsg("user","[location] "+pos.coords.latitude.toFixed(5)+", "+pos.coords.longitude.toFixed(5));
},function(){toast("Location access denied")});
}

function setupTimer(){
var msg=prompt(t("timer_prompt"));if(!msg)return;
var mins=prompt(t("timer_time"));if(!mins)return;
var m=parseInt(mins);if(isNaN(m)||m<1)return;
toast((lang==="zh"?m+" 分钟后发送":"Sending in "+m+" min"));
setTimeout(function(){addMsg("user",msg)},m*60000);
}

async function send(){
var txt=input.value.trim();if(!txt)return;
var c=cfg();if(!c)return;
if(toolbar.classList.contains("on")){toolbar.classList.remove("on");plusBtn.classList.remove("active")}
addMsg("user",txt);input.value="";input.disabled=true;sendBtn.disabled=true;
msgs.push({role:"user",content:txt});
statusEl.textContent=t("status_thinking");
var dots=document.createElement("div");dots.className="typing";dots.innerHTML="<i></i><i></i><i></i>";chat.appendChild(dots);chat.scrollTop=chat.scrollHeight;
try{
var isAnthropic=c.url.includes("anthropic");
var headers={"Content-Type":"application/json"};
var body;
if(isAnthropic){
headers["x-api-key"]=c.key;
headers["anthropic-version"]="2023-06-01";
headers["anthropic-dangerous-direct-browser-access"]="true";
body=JSON.stringify({model:c.model,max_tokens:2048,system:c.sys,messages:msgs,stream:true});
}else{
headers["Authorization"]="Bearer "+c.key;
body=JSON.stringify({model:c.model,max_tokens:2048,messages:[{role:"system",content:c.sys}].concat(msgs),stream:true});
}
var url=isAnthropic?c.url+"/v1/messages":c.url+"/chat/completions";
var res=await fetch(url,{method:"POST",headers:headers,body:body});
if(!res.ok){var err=await res.text();throw new Error(err)}
dots.remove();
var srow=document.createElement("div");srow.className="msg-row msg-row-ai";
var sav=makeAvatar(getAiAvatar(),getAiLetter(),"av-ai");
streaming=document.createElement("div");streaming.className="streaming";
srow.appendChild(sav);srow.appendChild(streaming);chat.appendChild(srow);
statusEl.textContent=t("status_typing");
var reader=res.body.getReader(),dec=new TextDecoder(),buf="",full="";
while(true){
var chunk=await reader.read();
if(chunk.done)break;
buf+=dec.decode(chunk.value,{stream:true});
var lines=buf.split("\n");buf=lines.pop();
for(var i=0;i<lines.length;i++){
var line=lines[i].trim();
if(!line.startsWith("data:"))continue;
var d=line.slice(5).trim();
if(d==="[DONE]")continue;
try{
var j=JSON.parse(d),txt2="";
if(isAnthropic){
if(j.type==="content_block_delta"&&j.delta&&j.delta.text)txt2=j.delta.text;
}else{
if(j.choices&&j.choices[0]&&j.choices[0].delta&&j.choices[0].delta.content)txt2=j.choices[0].delta.content;
}
if(txt2){full+=txt2;streaming.textContent=full;chat.scrollTop=chat.scrollHeight}
}catch(e){}
}
}
if(streaming){streaming.className="msg ai";var tm=document.createElement("span");tm.className="tm";tm.textContent=now();streaming.appendChild(tm);streaming=null}
msgs.push({role:"assistant",content:full});
if(msgs.length>40)msgs=msgs.slice(-40);
chatLog.push({role:"ai",text:full,time:now(),type:"text"});saveLog();
}catch(e){
dots.remove();addMsg("ai","Error: "+e.message);
}
statusEl.textContent=t("status_online");input.disabled=false;sendBtn.disabled=false;input.focus();
}

function initApp(){
chat=document.getElementById("chat");input=document.getElementById("input");sendBtn=document.getElementById("send");modal=document.getElementById("modal");gear=document.getElementById("gear");statusEl=document.getElementById("status");toolbar=document.getElementById("toolbar");plusBtn=document.getElementById("plus");clearBtn=document.getElementById("clear");avatarEl=document.getElementById("avatarEl");ainameEl=document.getElementById("ainame");toastEl=document.getElementById("toast");
fUrl=document.getElementById("f_url");fKey=document.getElementById("f_key");fModel=document.getElementById("f_model");fSys=document.getElementById("f_sys");fLang=document.getElementById("f_lang");fName=document.getElementById("f_name");fAvatarFile=document.getElementById("f_avatar_file");fUserAvatarFile=document.getElementById("f_user_avatar_file");fUid=document.getElementById("f_uid");fFriend=document.getElementById("f_friend");
var fileCamera=document.getElementById("fileCamera"),fileAlbum=document.getElementById("fileAlbum"),filePick=document.getElementById("filePick");

uid=genUid();
var c=cfg();
if(c){lang=c.lang||"zh";input.disabled=false}
applyLang();applyProfile();
chatLog=loadLog();msgs=[];
if(chatLog.length>0){
for(var i=0;i<chatLog.length;i++){
renderMsg(chatLog[i].role,chatLog[i].text,chatLog[i].time,chatLog[i].type);
if(chatLog[i].type!=="image")msgs.push({role:chatLog[i].role==="user"?"user":"assistant",content:chatLog[i].text});
}
if(msgs.length>40)msgs=msgs.slice(-40);
chat.scrollTop=chat.scrollHeight;
}else{showEmpty()}
if(!c)modal.classList.add("on");

clearBtn.onclick=function(){if(!confirm(t("clear_confirm")))return;chatLog=[];msgs=[];saveLog();chat.innerHTML="";showEmpty()};
plusBtn.onclick=function(){toolbar.classList.toggle("on");plusBtn.classList.toggle("active")};
fLang.addEventListener("change",function(){lang=fLang.value;applyLang()});

gear.onclick=function(){
var c=cfg()||{};
fUrl.value=c.url||"";
fKey.value=c.key||"";
fModel.value=c.model||"";
fSys.value=c.sys||"";
fLang.value=c.lang||"zh";
fName.value=c.name||"";
fUid.value=uid;
lang=fLang.value;applyLang();
modal.classList.add("on");
};

fAvatarFile.addEventListener("change",function(){
if(!this.files[0])return;
var reader=new FileReader();
reader.onload=function(e){
var c=cfg()||{};
c.avatarData=e.target.result;
saveCfg(c);applyProfile();
toast(lang==="zh"?"AI 头像已更新":"AI avatar updated");
};
reader.readAsDataURL(this.files[0]);
this.value="";
});

fUserAvatarFile.addEventListener("change",function(){
if(!this.files[0])return;
var reader=new FileReader();
reader.onload=function(e){
var c=cfg()||{};
c.userAvatarData=e.target.result;
saveCfg(c);
toast(lang==="zh"?"我的头像已更新":"My avatar updated");
};
reader.readAsDataURL(this.files[0]);
this.value="";
});

document.getElementById("frbtn").onclick=function(){
var fid=fFriend.value.trim();
if(!fid)return;
var friends=getFriends();
if(friends.indexOf(fid)===-1){friends.push(fid);saveFriends(friends)}
fFriend.value="";
toast(t("friend_added")+": "+fid);
};

document.getElementById("save").onclick=function(){
var c=cfg()||{};
c.url=fUrl.value.trim();c.key=fKey.value.trim();c.model=fModel.value.trim()||"claude-sonnet-4-20250514";c.sys=fSys.value.trim()||"You are a companion AI. Be warm, natural, and conversational. Reply in the same language the user writes in.";c.lang=fLang.value;c.name=fName.value.trim()||"noor";
if(!c.url||!c.key){alert(t("alert_fill"));return}
saveCfg(c);lang=c.lang;modal.classList.remove("on");
input.disabled=false;applyLang();applyProfile();
if(chatLog.length===0){chat.innerHTML="";showEmpty()}
};

document.getElementById("cancel").onclick=function(){modal.classList.remove("on")};

document.querySelector(".tb-grid").addEventListener("click",function(e){
var btn=e.target.closest(".tb-item");if(!btn)return;
var action=btn.getAttribute("data-action");
toolbar.classList.remove("on");plusBtn.classList.remove("active");
if(action==="camera")fileCamera.click();
else if(action==="album")fileAlbum.click();
else if(action==="voice")startVoice();
else if(action==="file")filePick.click();
else if(action==="location")sendLocation();
else if(action==="quick")toast(t("coming_soon"));
else if(action==="timer")setupTimer();
else if(action==="sticker")toast(t("coming_soon"));
});

fileCamera.addEventListener("change",function(){if(this.files[0])handleImageFile(this.files[0]);this.value=""});
fileAlbum.addEventListener("change",function(){for(var i=0;i<this.files.length;i++)handleImageFile(this.files[i]);this.value=""});
filePick.addEventListener("change",function(){if(this.files[0])addMsg("user","[file] "+this.files[0].name);this.value=""});

input.addEventListener("input",function(){sendBtn.disabled=!input.value.trim()});
input.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.isComposing)send()});
sendBtn.addEventListener("click",send);
input.addEventListener("focus",function(){if(toolbar.classList.contains("on")){toolbar.classList.remove("on");plusBtn.classList.remove("active")}});
}

document.addEventListener("DOMContentLoaded",initApp);
