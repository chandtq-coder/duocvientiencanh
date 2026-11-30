var BASE=(function(){try{return new URL('./',document.currentScript.src).pathname;}catch(e){return location.pathname.replace(/[^\/]*$/,'');}})();
(function(){
"use strict";
var CN = window.HERBS || [], VN = window.HERBS_VN || [], KH = window.HERBS_KH || [], CR = window.CREDITS || {};
var H = CN.concat(VN,KH);
/* ba mục của Dược Viên */
var KEYS=["cn","vn","kh"];
var SECS = {
  cn:{path:"trung-hoa",name:"Thảo Dược Trung Hoa",zh:"中草藥",ic:"🏯",list:CN,
      ph:"Tìm: 人參, 人参, rénshēn, nhân sâm, bổ khí…",hint:"Gõ chữ Hán (phồn/giản), pinyin (có hoặc không dấu thanh), tên Việt, tên khoa học hoặc công dụng.",
      about:"Dược liệu theo Trung y, mỗi vị có chữ phồn thể, giản thể, pinyin và tên Hán Việt."},
  vn:{path:"viet-nam",name:"Thảo Dược Việt Nam",zh:"南藥",ic:"🌾",list:VN,
      ph:"Tìm: đinh lăng, rau má, Polyscias, thanh nhiệt…",hint:"Gõ tên Việt (có hoặc không dấu), tên gọi khác, tên khoa học hoặc công dụng.",
      about:"Cây thuốc quen thuộc trong dân gian và y học cổ truyền Việt Nam."},
  kh:{path:"campuchia",name:"Thảo Dược Campuchia",zh:"柬藥",ic:"🛕",list:KH,
      ph:"Tìm: thốt nốt, ត្នោត, mrum, Moringa…",hint:"Gõ tên Việt (có hoặc không dấu), tên Khmer, phiên âm, tên khoa học hoặc công dụng.",
      about:"Cây thuốc, cây gia vị dùng ở Campuchia, kèm tên Khmer. Vườn đang mở rộng."}
};
var cur="cn";
var app = document.getElementById("app");

var GROUPS = [
  ["bo","Bổ hư 補虛"],["giaibieu","Giải biểu 解表"],["thanhnhiet","Thanh nhiệt 清熱"],
  ["taha","Tả hạ 瀉下"],["loithuy","Lợi thủy · Hóa thấp 利水化濕"],["only","Ôn lý 溫裡"],
  ["hoathuyet","Hoạt huyết 活血"],["hoadam","Hóa đàm · Bình can 化痰平肝"],
  ["khuphong","Khu phong thấp 祛風濕"],["thusap","Thu sáp 收澀"],["lykhi","Lý khí · Tiêu thực 理氣消食"],["khutrung","Khu trùng 驅蟲"],["congdoc","Công độc · Thổ 攻毒涌吐"]
];
var GICON={bo:"🌱",giaibieu:"🍃",thanhnhiet:"❄️",taha:"🌊",loithuy:"💧",only:"🔥",hoathuyet:"🌸",hoadam:"🍵",thusap:"🍇",khuphong:"🦴",lykhi:"🍊",khutrung:"🐛",congdoc:"☠️"};
var GNAME = {}; GROUPS.forEach(function(g){GNAME[g[0]]=g[1];});
var TOX = window.TOX || {}, UNV = window.UNVERIFIED || {}, FIX = window.FIXED || {};
CN.forEach(function(h){h.sec="cn";});
KH.forEach(function(h){h.sec="kh";});
VN.concat(KH).forEach(function(h){h.sec=h.sec||"vn";h.t=h.han||"";h.s=h.hans||h.han||"";h.py=h.py||"";if(h.tox)TOX[h.id]=h.tox;});
/* Nguồn tham khảo cho vị chưa đối chiếu được Dược điển: ưu tiên nguồn cụ thể đã tìm thấy (REFS), nếu thiếu thì ghi giáo trình + y văn */
function refSrc(h){
  var R=(window.REFS||{})[h.id],r=[];
  if(R&&R.length){
    R.forEach(function(x){r.push(x[0]+(x[1]==="m"?" (một nguồn)":""));});
    return esc(r.join("; "));
  }
  var s=h.src||"";
  if(s.indexOf("神農本草經")>=0)r.push("《神農本草經》");
  r.push("giáo trình 《中药学》 (Trung dược học)");
  r.push("y văn Trung thảo dược 中草藥");
  return esc(r.join("; "));
}
var TOXICON = {doc:"☠",manh:"⚠",luu:"ⓘ"};
var TOXLBL = {doc:"CÓ ĐỘC",manh:"TÁC DỤNG MẠNH",luu:"LƯU Ý AN TOÀN"};
function toxBadge(id){var t=TOX[id];return t?'<span class="tb tb-'+t.lv+'">'+TOXICON[t.lv]+' '+esc(t.lab)+'</span>':"";}

var io=("IntersectionObserver" in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}});},{rootMargin:"0px 0px -6% 0px",threshold:.05}):null;
function reveal(root){var els=(root||document).querySelectorAll(".card:not(.in),section.s:not(.in)"),i=0;els.forEach(function(el){if(io){el.style.transitionDelay=Math.min((i++%12)*45,500)+"ms";io.observe(el);}else el.classList.add("in");});}
function enter(){app.classList.remove("enter");void app.offsetWidth;app.classList.add("enter");}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function norm(s){return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d").replace(/Đ/g,"d").toLowerCase();}
function tinhClass(s){
  var m=[["hot",/rất nóng|đại nhiệt/i],["warm",/ấm/i],["cold",/lạnh|mát/i],["neutral",/bình/i]],best="neutral",pos=1e9;
  m.forEach(function(p){var r=p[1].exec(s||"");if(r&&r.index<pos){pos=r.index;best=p[0];}});
  return best;
}
var byId={}; H.forEach(function(h){byId[h.id]=h; h._q=norm([h.t,h.s,h.py,h.km,h.kmr,h.vi,h.al,h.la,h.cat,h.tinh,h.vj,h.qk,h.part,h.fam,h.sci,h.folk,h.use].join(" ")); h._n=norm([h.t,h.s,h.py,h.km,h.kmr,h.vi,h.al,h.la].join(" "));});
H.sort(function(a,b){return a.vi.localeCompare(b.vi,"vi");});

/* yêu thích */
var favs={};
try{favs=JSON.parse(localStorage.getItem("ttd-favs")||"{}")||{};}catch(e){favs={};}
function saveFavs(){try{localStorage.setItem("ttd-favs",JSON.stringify(favs));}catch(e){}}

/* trạng thái danh sách (riêng cho từng mục) */
var STS={};KEYS.forEach(function(k){STS[k]={q:"",g:"all",fav:false,tox:false,sort:"vi"};});
try{var s0=JSON.parse(sessionStorage.getItem("ttd-st2")||"null");if(s0)KEYS.forEach(function(k){if(s0[k])STS[k]=s0[k];});}catch(e){}
var st=STS.cn;
function saveSt(){try{sessionStorage.setItem("ttd-st2",JSON.stringify(STS));}catch(e){}}

function img(h,cls){
  return '<img src="img/'+h.id+'.webp" alt="'+esc([h.vi,h.t,h.la].filter(Boolean).join(" – "))+'" loading="lazy" decoding="async" '+(cls||"")+' onerror="this.replaceWith(Object.assign(document.createElement(\'div\'),{className:\'han\',style:\'display:grid;place-items:center;height:100%;font-size:64px;color:#a79e8a\',textContent:\''+(h.t||h.vi).charAt(0)+'\'}))">';
}

function filtered(){
  var q=norm(st.q.trim()),words=q?q.split(/\s+/):[];
  var out=SECS[cur].list.filter(function(h){
    if(st.g!=="all"&&h.g!==st.g)return false;
    if(st.fav&&!favs[h.id])return false;
    if(st.tox&&!TOX[h.id])return false;
    return words.every(function(w){return h._q.indexOf(w)>=0;});
  });
  if(words.length){ // ưu tiên khớp tên
    out.sort(function(a,b){var an=words.every(function(w){return a._n.indexOf(w)>=0;}),bn=words.every(function(w){return b._n.indexOf(w)>=0;});return (bn-an)||a.vi.localeCompare(b.vi,"vi");});
  } else if(st.sort==="py"){
    out.sort(function(a,b){return norm(a.py).localeCompare(norm(b.py));});
  } else if(st.sort==="han"){
    out.sort(function(a,b){return a.t.localeCompare(b.t,"zh");});
  } else if(st.sort==="la"){
    out.sort(function(a,b){return a.la.localeCompare(b.la);});
  }
  return out;
}

/* tên loài (2 từ đầu của tên khoa học) */
function binom(s){return String(s||"").split(/\s+/).slice(0,2).join(" ");}
function cardHTML(h){
  return '<li class="card"><a href="'+BASE+h.id+'"><div class="ph">'+img(h)+'<span class="gi" title="'+esc(GNAME[h.g]||"")+'">'+(GICON[h.g]||"🌿")+'</span>'+(h.t?'<span class="zhov han">'+esc(h.t)+'</span>':'')+'</div><div class="tx">'+
   '<div class="py">'+(h.sec!=="cn"?'<i>'+esc(binom(h.la))+'</i>':esc(h.py))+'</div><div class="vi">'+esc(h.vi)+'</div>'+(h.km?'<div class="alt km" lang="km">'+esc(h.km)+'</div>':h.kmr?'<div class="alt">'+esc(h.kmr)+'</div>':'')+(h.sec!=="cn"?(h.t?'<div class="alt"><span class="han">'+esc(h.t)+'</span> · '+esc(h.py)+'</div>':''):(h.s!==h.t?'<div class="alt han">'+esc(h.s)+'</div>':''))+toxBadge(h.id)+'</div></a>'+
   '<button class="fav" data-fav="'+h.id+'" aria-pressed="'+(!!favs[h.id])+'" aria-label="Yêu thích '+esc(h.vi)+'">'+(favs[h.id]?"♥":"♡")+'</button></li>';
}

function heroHTML(lead){
  return '<div class="heroTop"><span class="lantern l1"></span><span class="lantern l2"></span><h1 class="big">藥園仙境</h1><p class="sub">Dược Viên Tiên Cảnh</p><p class="lead">'+lead+'</p></div>';
}
function zones(list){
  return GROUPS.map(function(g){return {k:g[0],label:g[1],n:list.filter(function(h){return h.g===g[0];}).length};}).filter(function(z){return z.n;});
}
function renderHome(){
  var cards=KEYS.map(function(k){
    var S=SECS[k],pics=S.list.filter(function(h){return CR[h.id];}),d=Math.floor(Date.now()/864e5),pic=pics.length?pics[d%pics.length]:S.list[0];
    return '<li class="card portal"><a href="'+BASE+S.path+'"><div class="ph">'+(pic?img(pic):'')+'<span class="gi" aria-hidden="true">'+S.ic+'</span><span class="zhov han">'+S.zh+'</span></div>'+
      '<div class="tx"><h2>'+S.name+'</h2><p class="han zh">'+S.zh+'</p><p>'+S.about+'</p><p class="n"><b>'+S.list.length+'</b> '+(k==="cn"?"vị dược liệu":"cây thuốc")+' · '+zones(S.list).length+' khu</p><span class="go">Vào vườn →</span></div></a></li>';
  }).join("");
  app.innerHTML=heroHTML('Dược Viên gồm ba khu vườn: Thảo Dược Trung Hoa, Thảo Dược Việt Nam và Thảo Dược Campuchia.')+'<ul class="portals">'+cards+'</ul>';
  reveal(app);enter();
}
function renderList(){
  var S=SECS[cur],L=S.list;st=STS[cur];
  var nTox=L.filter(function(h){return TOX[h.id];}).length,Z=zones(L);
  var chips='<button class="chip" aria-pressed="'+(st.g==="all"&&!st.fav&&!st.tox)+'" data-g="all">Tất cả ('+L.length+')</button>'+
   '<button class="chip chip-tox" aria-pressed="'+st.tox+'" data-toxf="1">☠ Có độc / thận trọng · '+nTox+'</button>'+
   Z.map(function(z){return '<button class="chip" aria-pressed="'+(st.g===z.k)+'" data-g="'+z.k+'">'+(GICON[z.k]||"")+' '+esc(cur!=="cn"?plain(z.label):z.label)+' · '+z.n+'</button>';}).join("")+
   '<button class="chip" aria-pressed="'+st.fav+'" data-favf="1">♥ Đã lưu</button>';
  var d=new Date(),td=L[(Math.floor((d-new Date(d.getFullYear(),0,0))/864e5))%(L.length||1)];
  app.innerHTML=
   '<a class="back" href="'+BASE+'">← Dược Viên</a>'+
   '<div class="sechead"><h1>'+S.name+'</h1><p class="han">'+S.zh+'</p>'+
   '<p class="lead">'+S.name+' gồm '+L.length+(cur==="cn"?' vị dược liệu':' cây thuốc')+' được chia thành '+Z.length+' khu: '+Z.map(function(z){return (GICON[z.k]||"")+" "+plain(z.label)+" ("+z.n+")";}).join(" · ")+'.</p>'+
   '<nav class="sectabs" aria-label="Chọn khu vườn">'+KEYS.map(function(k){return '<a class="chip" href="'+BASE+SECS[k].path+'"'+(k===cur?' aria-current="page"':'')+'>'+SECS[k].ic+' '+SECS[k].name+'</a>';}).join("")+'</nav></div>'+
   (td?'<a class="today" href="'+BASE+td.id+'"><div class="ph">'+img(td)+'</div><div class="tx"><div class="eyebrow">✦ '+(cur==="cn"?'Vị thuốc':'Cây thuốc')+' hôm nay</div>'+(td.t?'<div class="zh han">'+esc(td.t)+'</div>':'')+'<div class="py" style="color:var(--lotus)">'+(cur!=="cn"?'<i>'+esc(binom(td.la))+'</i>':esc(td.py))+'</div><div class="vi">'+esc(td.vi)+'</div><p>'+esc([td.cat,td.tinh.split(".")[0].split(";")[0]].filter(Boolean).join(" · "))+'</p></div></a>':'')+
   '<div class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'+
   '<input id="q" type="search" inputmode="search" autocomplete="off" placeholder="'+S.ph+'" value="'+esc(st.q)+'" aria-label="Tìm dược liệu">'+
   (st.q?'<button id="clr" aria-label="Xóa">×</button>':'')+'</div>'+
   '<p class="hint">'+S.hint+'</p>'+
   '<div class="chips" role="group" aria-label="Nhóm dược">'+chips+'</div>'+
   '<div class="bar"><span id="cnt"></span><label>Sắp xếp <select id="sort"><option value="vi">A→Z (Việt)</option>'+(cur==="cn"?'<option value="py">Pinyin</option><option value="han">Chữ Hán</option>':'<option value="la">Tên khoa học</option>')+'</select></label></div>'+
   '<ul class="grid" id="grid"></ul>';
  document.getElementById("sort").value=st.sort;
  refreshGrid();enter();
}
/* nhãn khu bỏ phần chữ Hán phía sau */
function plain(label){return label.replace(/\s*[\u3400-\u9fff]+$/,"");}
function refreshGrid(){
  var r=filtered();
  document.getElementById("cnt").textContent=r.length+(cur==="cn"?" vị":" cây");
  document.getElementById("grid").innerHTML=r.length?r.map(cardHTML).join(""):'<li class="empty" style="grid-column:1/-1">Không có vị nào khớp. Thử bỏ dấu hoặc gõ ngắn hơn.</li>';
  reveal(document.getElementById("grid"));
}

/* Pinyin trên đầu chữ Hán (data/pinyin.js) và loa đọc tiếng Trung bằng giọng có sẵn của thiết bị; tiếng Khmer ưu tiên file đọc sẵn (data/audio_kh.js) */
var PY=window.PY||{kinh:{}};
var HANRUN=/[\u3400-\u9fff\u{20000}-\u{2ffff}]+/gu;
function rubyRun(run,toks){return Array.from(run).map(function(c,i){return toks[i]?'<ruby>'+c+'<rt>'+esc(toks[i])+'</rt></ruby>':c;}).join("");}
function rubyKinh(h){
  var t=(PY.kinh[h.id]||"").split(" "),i=0;
  return esc(h.kinh).replace(HANRUN,function(run){var n=Array.from(run).length,part=t.slice(i,i+n);i+=n;return rubyRun(run,part);});
}
var synth=("speechSynthesis" in window&&"SpeechSynthesisUtterance" in window)?window.speechSynthesis:null;
var saying=null,sayQueue=[],player=null,CLIPS=window.AUDIO_KM||{};
if(synth){synth.getVoices();}
function sayBtn(text,label,lang,clip){
  clip=CLIPS[clip]?clip:"";
  return (synth||clip)&&text?'<button type="button" class="say"'+(clip?' data-clip="'+esc(clip)+'"':'')+' data-lang="'+(lang||"zh-CN")+'" data-say="'+esc(text)+'" data-label="'+esc(label)+'" aria-pressed="false"><span aria-hidden="true">🔈</span> <span class="say-t">'+esc(label)+'</span></button>':"";
}
function paintSay(btn,on){
  btn.setAttribute("aria-pressed",String(on));
  btn.firstChild.textContent=on?"🔊":"🔈";
  btn.querySelector(".say-t").textContent=on?"Đang đọc · bấm để tắt":btn.dataset.label;
}
function stopSay(){
  if(saying){paintSay(saying,false);saying=null;}
  sayQueue=[];if(synth)synth.cancel();
  if(player){player.onended=null;player.pause();player=null;}
}
function findVoice(lang){
  var v=synth.getVoices(),m;
  if(lang==="km-KH")m=v.filter(function(x){return /^(km|khm)([-_]|$)/i.test(x.lang);});
  else{m=v.filter(function(x){return /^(zh|cmn)/i.test(x.lang)&&!/HK|yue/i.test(x.lang);});m=m.filter(function(x){return /CN|Hans/i.test(x.lang);}).concat(m);}
  return {all:v.length,voice:m[0]||null};
}
function sayNote(btn,msg){
  var n=btn.parentNode.querySelector(".say-note");
  if(!n){n=document.createElement("small");n.className="say-note";n.setAttribute("role","status");btn.insertAdjacentElement("afterend",n);}
  n.textContent=msg;
}
function toggleSay(btn){
  var was=saying===btn;stopSay();if(was)return;
  if(btn.dataset.clip){ // file đọc sẵn: chạy trên mọi máy, kể cả khi ngoại tuyến
    var a=player=new Audio(CLIPS[btn.dataset.clip]);saying=btn;paintSay(btn,true);
    a.onended=function(){if(saying===btn){paintSay(btn,false);saying=null;player=null;}};
    a.play().catch(function(){if(saying!==btn)return;stopSay();sayNote(btn,"Trình duyệt chưa phát được file đọc. Hãy bấm lại.");});
    return;
  }
  if(!synth)return;
  var lang=btn.dataset.lang||"zh-CN",km=lang==="km-KH",z=findVoice(lang),NOVOICE=km
    ?"Máy hoặc trình duyệt này chưa có giọng đọc tiếng Khmer. Thử mở bằng Microsoft Edge (cần mạng), hoặc thêm giọng Khmer trong phần chuyển văn bản thành giọng nói trên điện thoại Android."
    :"Máy chưa có giọng đọc tiếng Trung. Hãy thêm giọng Chinese trong cài đặt giọng nói của thiết bị.";
  if(z.all&&!z.voice){sayNote(btn,NOVOICE);return;}
  var parts=btn.dataset.say.split(/(?<=[。；])/).filter(function(p){return p.trim();});
  saying=btn;paintSay(btn,true);
  parts.forEach(function(p,i){
    var u=new SpeechSynthesisUtterance(p);u.lang=lang;u.rate=.8;if(z.voice)u.voice=z.voice;
    if(i===parts.length-1)u.onend=function(){if(saying===btn){paintSay(btn,false);saying=null;}};
    u.onerror=function(e){if(saying!==btn||e.error==="interrupted"||e.error==="canceled")return;stopSay();sayNote(btn,NOVOICE);};
    sayQueue.push(u);synth.speak(u);
  });
}
window.addEventListener("pagehide",stopSay);

function sec(ic,title,txt,cls,key){return txt?'<section class="s '+(cls||"")+'"><h2><span aria-hidden="true">'+ic+'</span>'+title+'</h2><p>'+esc(txt)+'</p>'+(key?'<div class="ext" data-ext="'+key+'"></div>':"")+'</section>':"";}
/* Phần mở rộng chi tiết: tải theo từng vị khi mở trang (data/ext/<id>.json) và gắn vào đúng mục */
function loadExt(id){
  fetch(BASE+"data/ext/"+id+".json").then(function(r){return r.ok?r.json():null;}).then(function(x){
    if(!x||pathKey()!==id)return;
    ["grow","sci","folk","use","avoid"].forEach(function(k){
      var box=app.querySelector('.ext[data-ext="'+k+'"]');if(!box||!x[k])return;
      box.innerHTML=x[k].map(function(p){return '<h3>'+esc(p[0])+'</h3>'+String(p[1]).split(/\n+/).filter(Boolean).map(function(t){return '<p>'+esc(t)+'</p>';}).join("");}).join("");
    });
    var rb=app.querySelector("#refs"),refs=(x.refs||[]).filter(function(r){return /^https?:\/\//i.test(r[1]);});
    if(rb&&refs.length)rb.innerHTML='<section class="s in refs"><h2><span aria-hidden="true">源</span>Nguồn đã tra cứu</h2><ul>'+refs.map(function(r){return '<li><a href="'+esc(r[1])+'" target="_blank" rel="noopener noreferrer">'+esc(r[0])+'</a></li>';}).join("")+'</ul></section>';
  }).catch(function(){});
}

/* bộ ảnh và video của từng cây (data/media_vn.js) */
var MEDIA=window.MEDIA||{};
function credit(g){return 'Ảnh: '+esc(g.artist||"Wikimedia Commons")+' · '+esc(g.lic)+' · <a href="'+esc(g.page)+'" target="_blank" rel="noopener">nguồn</a>'+(g.note?'<br>'+esc(g.note):'');}
function galleryHTML(h){
  var g=(MEDIA[h.id]||{}).img||[];if(!g.length)return "";
  return '<section class="s media"><h2><span aria-hidden="true">圖</span>Hình ảnh ('+g.length+')</h2><ul class="gal">'+g.map(function(x,i){
    return '<li><figure><button type="button" data-zoom="'+i+'" aria-label="Phóng to ảnh '+(i+1)+' của '+esc(h.vi)+'"><img src="'+BASE+esc(x.f)+'" alt="'+esc(h.vi+" – ảnh "+(i+1))+'" loading="lazy" decoding="async"></button><figcaption>'+credit(x)+'</figcaption></figure></li>';}).join("")+'</ul></section>';
}
function videoHTML(h){
  if(h.sec==="cn")return "";
  var v=(MEDIA[h.id]||{}).vid||[],q="https://www.youtube.com/results?search_query="+encodeURIComponent("cây "+h.vi+" cây thuốc");
  return '<section class="s media"><h2><span aria-hidden="true">影</span>Video</h2>'+(v.length?'<ul class="vids">'+v.map(function(x){
    var url="https://www.youtube.com/watch?v="+encodeURIComponent(x.v);
    return '<li><div class="vbox"><button type="button" data-video="'+esc(x.v)+'" data-title="'+esc(x.title)+'"><span class="play" aria-hidden="true">▶</span><span>Phát video</span></button></div><p class="vt">'+esc(x.title)+'</p><p class="vc">Kênh: '+esc(x.channel)+' · <a href="'+url+'" target="_blank" rel="noopener">Mở trên YouTube</a></p>'+(x.note?'<p class="vn-note">'+esc(x.note)+'</p>':'')+'</li>';}).join("")+'</ul>':'<p>Chưa chọn được video đáng tin cậy cho cây này.</p>')+
   '<p class="vfoot"><a href="'+q+'" target="_blank" rel="noopener">Tìm thêm trên YouTube →</a><br><small>Video do bên thứ ba thực hiện, cần mạng để xem; chỉ kết nối YouTube khi bạn bấm phát. Nội dung video không thay lời khuyên của thầy thuốc.</small></p></section>';
}
function playVideo(btn){
  stopSay();
  var f=document.createElement("iframe");
  f.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(btn.dataset.video)+"?autoplay=1&rel=0";
  f.title=btn.dataset.title;f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;
  f.referrerPolicy="strict-origin-when-cross-origin";
  btn.parentNode.replaceChild(f,btn);
}
function zoom(id,i){
  var g=(MEDIA[id]||{}).img||[];if(!g.length)return;
  var d=document.getElementById("lb");
  if(!d){
    d=document.createElement("dialog");d.id="lb";document.body.appendChild(d);
    d.addEventListener("click",function(e){
      var b=e.target.closest("button");
      if(e.target===d||(b&&b.dataset.lb==="x"))d.close();else if(b)d.step(Number(b.dataset.lb));
    });
    d.addEventListener("keydown",function(e){if(e.key==="ArrowLeft")d.step(-1);else if(e.key==="ArrowRight")d.step(1);});
  }
  function paint(){var x=g[i];d.innerHTML='<img src="'+BASE+esc(x.f)+'" alt="Ảnh '+(i+1)+'"><p>'+(i+1)+'/'+g.length+' · '+credit(x)+'</p><div><button type="button" data-lb="-1" aria-label="Ảnh trước">‹</button><button type="button" data-lb="x" aria-label="Đóng">Đóng</button><button type="button" data-lb="1" aria-label="Ảnh sau">›</button></div>';}
  d.step=function(k){i=(i+k+g.length)%g.length;paint();d.querySelector('[data-lb="'+k+'"]').focus();};
  paint();if(!d.open)d.showModal();
}

/* tóm lược theo GS.TS Đỗ Tất Lợi (data/dtl_vn.js) */
function dtlHTML(h){
  var d=(window.DTL||{})[h.id];if(!d)return "";
  return '<section class="s dtl"><h2><span aria-hidden="true">杜</span>Theo GS.TS Đỗ Tất Lợi</h2>'+
   (d.quote?'<blockquote>‘'+esc(d.quote)+'’</blockquote>':'')+
   d.sections.map(function(p){return '<h3>'+esc(p[0])+'</h3><p>'+esc(p[1])+'</p>';}).join("")+
   '<p class="dtl-note"><b>Lưu ý khi đọc:</b> '+esc(d.note)+'</p>'+
   '<p class="dtl-src">Tóm lược từ ‘Những cây thuốc và vị thuốc Việt Nam’ – GS.TS Đỗ Tất Lợi'+(d.pages?', trang '+esc(d.pages):'')+'. Nguồn: <a href="'+esc(d.link)+'" target="_blank" rel="noopener">VNRAS.COM – đọc bài đầy đủ</a></p></section>';
}

/* liều dùng ghi theo từng nguồn */
function dosesHTML(h){
  return '<div class="doses"><h3>Liều dùng theo nguồn</h3>'+(h.tox&&h.tox.lv==="doc"?'<p class="doses-warn"><b>Vị có độc:</b> các mức ghi dưới đây chỉ là tư liệu tham khảo, không tự dùng.</p>':'')+'<ul>'+h.doses.map(function(d){return '<li><b>'+esc(d[0])+':</b> '+esc(d[1])+'</li>';}).join("")+'</ul></div>';
}

/* cây dễ nhầm: cảnh báo kèm ảnh so sánh (MEDIA[id].look) */
function lookHTML(h){
  var k=(MEDIA[h.id]||{}).look;if(!k)return "";
  return '<section class="s warn look"><h2><span aria-hidden="true">辨</span>'+esc(k.title)+'</h2>'+k.text.map(function(t){return '<p>'+esc(t)+'</p>';}).join("")+
   '<ul class="gal">'+k.img.map(function(x){return '<li><figure><a href="'+BASE+esc(x.f)+'" target="_blank" rel="noopener"><img src="'+BASE+esc(x.f)+'" alt="'+esc(x.note)+'" loading="lazy" decoding="async"></a><figcaption>'+credit(x)+'</figcaption></figure></li>';}).join("")+'</ul></section>';
}

function renderDetail(id){
  var h=byId[id]; if(!h){history.replaceState(null,"",BASE);renderHome();return;}
  cur=h.sec;st=STS[cur];
  var vn=cur!=="cn",kh=cur==="kh",L=SECS[cur].list,i=L.indexOf(h),p=L[(i+L.length-1)%L.length],n=L[(i+1)%L.length],c=CR[id];
  /* cùng loài ở khu vườn khác: theo tên khoa học, hoặc chỉ định bằng trường twin khi hai nơi dùng tên đồng nghĩa */
  var twins=H.filter(function(x){return x.sec!==h.sec&&(binom(x.la)===binom(h.la)||h.twin===x.id||x.twin===h.id);});
  document.title=h.vi+(h.t?" "+h.t:"")+" · Dược Viên";
  var cap=c?'Ảnh: '+esc(c.artist||"Wikimedia Commons")+' · '+esc(c.lic)+' · <a href="'+esc(c.page)+'" target="_blank" rel="noopener">nguồn</a>'+(c.note?'<br><b>'+esc(c.note)+'</b>':''):'';
  var tc=tinhClass(h.tinh);
  app.innerHTML=
   '<a class="back" href="'+BASE+SECS[cur].path+'">← '+SECS[cur].name+'</a>'+
   '<div class="hero"><span class="water han" aria-hidden="true">'+esc((h.t||h.vi).charAt(0))+'</span><figure><div class="frame">'+img(h)+'</div><figcaption>'+cap+'</figcaption></figure>'+
   '<div class="names"><h1>'+esc(h.vi)+'</h1><p class="al">'+esc(h.al)+'</p>'+
   '<div class="sayrow">'+sayBtn(h.s,kh?"Đọc tên chữ Hán":"Đọc tên vị")+(kh?sayBtn(h.km,"Đọc tên Khmer","km-KH",h.id):"")+(CLIPS[h.id]?'<small class="say-note">Tiếng Khmer là giọng máy (Meta MMS, CC BY-NC 4.0), chưa được người nói tiếng Khmer kiểm tra.</small>':"")+'</div>'+
   (vn?'<dl class="four"><div class="vn"><dt>Tên Việt</dt><dd>'+esc(h.vi)+'</dd></div>'+
     (kh?'<div><dt>Tên Khmer</dt>'+(h.km?'<dd class="km" lang="km">'+esc(h.km)+'</dd>':'<dd><small>Chưa xác nhận được chữ Khmer</small></dd>')+'</div><div class="py"><dt>Phiên âm Khmer</dt><dd>'+esc(h.kmr)+'</dd></div>':'')+'<div class="py"><dt>Tên khoa học</dt><dd><i>'+esc(binom(h.la))+'</i></dd></div>'+
     (h.t?'<div><dt>Chữ Hán</dt><dd class="han">'+esc(h.t)+'</dd></div><div class="py"><dt>Pinyin 拼音</dt><dd>'+esc(h.py)+'</dd></div>':'')+'</dl>':
   '<dl class="four"><div><dt>Phồn thể 繁體</dt><dd class="han">'+esc(h.t)+'</dd></div>'+
   '<div><dt>Giản thể 简体</dt><dd class="han">'+esc(h.s)+'</dd></div>'+
   '<div class="py"><dt>Pinyin 拼音</dt><dd>'+esc(h.py)+'</dd></div>'+
   '<div class="vn"><dt>Chữ Việt (Hán Việt)</dt><dd>'+esc(h.vi)+'</dd></div></dl>')+
   twins.map(function(w){return '<p class="twin"><a href="'+BASE+w.id+'">'+SECS[w.sec].ic+' Cùng loài hoặc cùng vị trong '+SECS[w.sec].name+': '+esc(w.vi)+' →</a></p>';}).join("")+
   '<div class="tags">'+(h.tinh?'<span class="tag '+tc+'">'+esc(h.tinh.split(".")[0].split(";")[0])+'</span>':'')+(h.vj?'<span class="tag plain">Vị: '+esc(h.vj)+'</span>':'')+'<span class="tag plain">'+esc(vn?plain(GNAME[h.g]||""):GNAME[h.g]||"")+'</span>'+
   '<button class="chip" data-fav="'+h.id+'" aria-pressed="'+(!!favs[h.id])+'">'+(favs[h.id]?"♥ Đã lưu":"♡ Lưu")+'</button></div>'+
   (TOX[h.id]?'<div class="toxic toxic-'+TOX[h.id].lv+'" role="note"><b>'+TOXICON[TOX[h.id].lv]+' '+(TOX[h.id].lab.indexOf(TOXLBL[TOX[h.id].lv])===0?'':TOXLBL[TOX[h.id].lv]+' — ')+esc(TOX[h.id].lab)+'</b><br>'+esc(TOX[h.id].txt)+'</div>':'<div class="toxic toxic-ok">Không có cảnh báo độc tính riêng ở liều thông thường, nhưng vẫn cần tuân liều và hỏi thầy thuốc khi có bệnh nền, có thai, hay đang dùng thuốc.</div>')+
   '</div></div>'+
   '<dl class="meta">'+
   '<div><dt>Tên khoa học</dt><dd><i>'+esc(h.la)+'</i></dd></div>'+
   '<div><dt>Họ thực vật</dt><dd>'+esc(h.fam)+'</dd></div>'+
   '<div><dt>Tên gọi khác</dt><dd>'+esc(h.al)+'</dd></div>'+
   '<div><dt>Bộ phận dùng</dt><dd>'+esc(h.part)+'</dd></div>'+
   '<div><dt>Phân loại</dt><dd>'+esc(h.cat)+'</dd></div>'+
   [["Tính (性)",h.tinh],["Vị (味)",h.vj],["Quy kinh (歸經)",h.qk]].map(function(m){return m[1]?'<div><dt>'+m[0]+'</dt><dd>'+esc(m[1])+'</dd></div>':'';}).join("")+
   (vn?'<div><dt>Tài liệu tham khảo</dt><dd>'+esc(h.src)+'</dd></div><div><dt>Kiểm chứng</dt><dd><span class="vf vf-no">⚠ Chưa đối chiếu Dược điển '+(kh?'hay tài liệu chính thức của Campuchia':'Việt Nam')+'</span><br><small>Nội dung tham khảo, soạn từ '+(kh?'các nguồn ghi ở cuối trang':'kiến thức dược liệu phổ biến')+'; cần người có chuyên môn rà soát.</small></dd></div></dl>':
   '<div><dt>Nguồn cổ</dt><dd>'+esc(h.src)+'</dd></div>'+
   '<div><dt>Đối chiếu Dược điển</dt><dd>'+(UNV[h.id]?'<span class="vf vf-no">⚠ Chưa đối chiếu được</span> '+esc(UNV[h.id])+'<br><small>Nguồn tham khảo: '+refSrc(h)+'.</small>':'<span class="vf vf-ok">✔ Đã đối chiếu Dược điển TQ 2020</span> (tính, vị, quy kinh, liều, loài gốc)'+(FIX[h.id]?'<br><small>Đã chỉnh theo đối chiếu: '+esc(FIX[h.id])+'.</small>':''))+'</dd></div></dl>')+
   (h.kinh?'<div class="kinh"><div class="lbl">Trích cổ thư · 《神農本草經》</div><div class="sayrow">'+sayBtn(h.kinh,"Đọc cổ thư")+'</div><p class="z" lang="zh-Hant">'+rubyKinh(h)+'</p><p class="v">'+esc(h.kv)+'</p><p class="note">Trích theo bản lưu hành phổ biến; các bản chép có dị bản chữ. Bản dịch tiếng Việt chỉ mang tính tham khảo.</p></div>':'')+
   lookHTML(h)+dtlHTML(h)+galleryHTML(h)+videoHTML(h)+
   sec("生","Sinh trưởng &amp; thu hái".replace("&amp;","&"),h.grow,"","grow")+
   sec("科","Công dụng theo khoa học hiện đại",h.sci,"","sci")+
   sec("民","Công dụng dân gian &amp; y học cổ truyền".replace("&amp;","&"),h.folk,"","folk")+
   (h.doses?sec("用","Cách dùng",h.use,"","use").replace('<div class="ext"',dosesHTML(h)+'<div class="ext"'):sec("用","Cách dùng",h.use+(h.dose?" Liều tham khảo: "+h.dose+".":""),"","use"))+
   sec("慎","Kiêng kỵ &amp; thận trọng".replace("&amp;","&"),h.avoid,"warn","avoid")+
   '<div id="refs"></div>'+
   '<div class="pager"><a href="'+BASE+p.id+'"><small>← Trước</small>'+esc(p.vi)+' '+esc(p.t)+'</a><a href="'+BASE+n.id+'"><small>Sau →</small>'+esc(n.vi)+' '+esc(n.t)+'</a></div>';
  window.scrollTo({top:0,behavior:"instant"});enter();reveal(app);if(window.TTD_chime)TTD_chime();loadExt(h.id);
}

function renderAbout(){
  document.title="Giới thiệu · Trung Thảo Dược";
  var rows=H.filter(function(h){return CR[h.id];}).map(function(h){var c=CR[h.id];return '<li>'+esc(h.vi)+' — '+esc(c.artist||"")+', '+esc(c.lic)+' (<a href="'+esc(c.page)+'" target="_blank" rel="noopener">Commons</a>)</li>';}).join("");
  app.innerHTML='<div class="prose"><h1>Giới thiệu</h1>'+
  '<p><b>Dược Viên</b> gồm ba mục: <b>Thảo Dược Trung Hoa</b>, <b>Thảo Dược Việt Nam</b> ('+VN.length+' cây thuốc, nội dung tham khảo chưa đối chiếu Dược điển Việt Nam) và <b>Thảo Dược Campuchia</b> ('+KH.length+' cây, nội dung tham khảo).</p>'+
  '<p><b>Thảo Dược Trung Hoa</b> là từ điển tra cứu '+CN.length+' vị dược liệu Trung Hoa (中草藥), mỗi vị có đủ bốn kiểu chữ: <b>phồn thể</b>, <b>giản thể</b>, <b>pinyin</b> và <b>chữ Việt (Hán Việt)</b>. Ứng dụng chạy offline sau lần mở đầu tiên và có thể cài như app (PWA).</p>'+
  '<h2>Nguồn tham khảo</h2><ul>'+
  '<li>《神農本草經》(Thần Nông Bản Thảo Kinh, khoảng thế kỷ 1–2) — chia thuốc làm Thượng, Trung, Hạ phẩm; các câu trích trong ứng dụng.</li>'+
  '<li>《名醫別錄》, 《新修本草》(659), 《開寶本草》(973), 《本草綱目》(1578), 《本草從新》(1757) — các bản thảo kế tiếp.</li>'+
  '<li>《中藥學》 (giáo trình Trung dược học) — cách phân nhóm công năng (giải biểu, thanh nhiệt, bổ hư…).</li>'+
  '<li>《中華人民共和國藥典》 (Dược điển Trung Quốc) — liều dùng tham khảo, bộ phận dùng, tính vị quy kinh.</li>'+
  '<li>《中華藥典》 (Dược điển Đài Loan) và 藥園導覽手冊 (cẩm nang vườn thuốc, Khoa Dược học Trung Quốc &amp; Tài nguyên Trung y, Đại học Y Trung Quốc Đài Loan — <a href="https://cmuscmr.cmu.edu.tw/page/151" target="_blank" rel="noopener">cmuscmr.cmu.edu.tw</a>) — là nguồn đối chiếu tên gọi, loài và hình thái; nên so sánh thêm khi dùng nghiêm túc.</li>'+
  '<li><b>Đối chiếu ngày 18/11/2026:</b> '+(CN.length-Object.keys(UNV).length)+'/'+CN.length+' vị đã được so với Dược điển Trung Quốc 2020 (loài gốc, tính, vị, quy kinh, liều, nhãn độc, câu kiêng kỵ) qua bản trích của Shennong Alpha (Đại học Westlake) hoặc bản quét trang in Dược điển do bên thứ ba lưu trữ (đọc bằng mắt, có thể sai dấu câu) — không phải nguồn chính thức của Ủy ban Dược điển, <u>chưa so với sách in</u>. '+Object.keys(UNV).length+' vị chưa tìm được nguyên văn nên ghi rõ ‘chưa đối chiếu’. Bản 《中華藥典》 Đài Loan <u>chưa</u> đối chiếu.</li>'+
  '<li>Dữ liệu hoạt chất và nghiên cứu: các tổng quan khoa học tiền lâm sàng/lâm sàng công bố; chỉ nêu ở mức mô tả, không khẳng định hiệu quả điều trị.</li></ul>'+
  '<h2>Cách đọc tính – vị – quy kinh</h2><table><tr><th>Tính (性)</th><td><span class="tag hot">Nóng</span> <span class="tag warm">Ấm</span> <span class="tag neutral">Bình</span> <span class="tag cold">Mát / Lạnh</span> — mô tả khuynh hướng làm ấm hay làm mát cơ thể, không phải nhiệt độ thực.</td></tr>'+
  '<tr><th>Vị (味)</th><td>Cay, ngọt, chua, đắng, mặn (+ nhạt, chát); mỗi vị gắn với một kiểu tác dụng (cay: tán, ngọt: bổ…).</td></tr>'+
  '<tr><th>Quy kinh (歸經)</th><td>Các tạng phủ/đường kinh mà vị thuốc ‘hướng tới’ trong lý luận Trung y.</td></tr></table>'+
  '<h2>Miễn trừ trách nhiệm</h2><p>Thông tin chỉ phục vụ học tập và tham khảo văn hóa – dược học; <b>không phải lời khuyên y tế</b>. Dược liệu có thể tương tác với thuốc, gây dị ứng, có độc hoặc không an toàn khi mang thai/cho con bú. Hãy hỏi thầy thuốc hoặc dược sĩ có chuyên môn trước khi dùng. Tuyệt đối không tự điều trị bệnh nặng (sốt rét, ung thư, tim mạch, đái tháo đường…) bằng dược liệu thay cho điều trị y khoa.</p>'+
  '<h2>Nguồn ảnh &amp; giấy phép</h2><p class="cred">Mục Thảo Dược Việt Nam tham khảo sách của GS.TS Đỗ Tất Lợi; một số ảnh lấy từ <a href="https://vnras.com/duoc-lieu/" target="_blank" rel="noopener">VNRAS.COM</a> (ghi nguồn dưới từng ảnh). Vườn Campuchia dùng thêm bài trên VNRAS.COM, PROSEA và các nguồn ghi cuối từng trang; tên Khmer được đọc bằng giọng máy <a href="https://huggingface.co/facebook/mms-tts-khm" target="_blank" rel="noopener">Meta MMS-TTS</a> (CC BY-NC 4.0). Ảnh còn lại lấy từ Wikimedia Commons và iNaturalist (giấy phép Creative Commons hoặc phạm vi công cộng; một số ảnh iNaturalist chỉ cho dùng phi thương mại – NC), đã thu nhỏ và nén WebP. Vui lòng giữ ghi công khi sử dụng lại. Với Hoàng liên và Trạch tả, ảnh là loài cùng chi (xem chú thích dưới ảnh).</p><ul class="cred">'+rows+'</ul>'+
  '<p><a class="btn" href="'+BASE+'">← Về tra cứu</a></p></div>';
  window.scrollTo({top:0,behavior:"instant"});enter();
}

/* Địa chỉ gọn, không dùng dấu #: /ma-xi-hien (vị thuốc), /gioi-thieu, gốc = danh sách.
   Vẫn nhận link cũ #/h/id, #id, #/about và tự đổi sang địa chỉ mới. */
function secOf(k){return KEYS.filter(function(s){return SECS[s].path===k;})[0]||"";}
function isPage(k){return !!(byId[k]||k==="gioi-thieu"||secOf(k));}
function pathKey(){
  var p=location.pathname,k=p.indexOf(BASE)===0?p.slice(BASE.length):"";
  k=k.replace(/^index\.html$/,"").replace(/\/+$/,"");
  if(!k&&location.hash){
    k=location.hash.replace(/^#\/?/,"").replace(/^h\//,"").replace(/\/$/,"");
    if(k==="about")k="gioi-thieu";
    if(isPage(k))history.replaceState(null,"",BASE+k);else k="";
  }
  return k;
}
function route(){
  stopSay();
  var lb=document.getElementById("lb");if(lb&&lb.open)lb.close();
  var k=pathKey();
  document.querySelectorAll("[data-nav]").forEach(function(a){a.classList.toggle("on",(a.dataset.nav==="about")===(k==="gioi-thieu"));});
  if(byId[k])renderDetail(k);
  else if(k==="gioi-thieu")renderAbout();
  else if(secOf(k)){cur=secOf(k);document.title=SECS[cur].name+" · Dược Viên";renderList();window.scrollTo({top:0,behavior:"instant"});}
  else {document.title="Dược Viên Tiên Cảnh · Tra cứu dược liệu";renderHome();}
}
window.addEventListener("popstate",route);
window.addEventListener("hashchange",route);
document.addEventListener("click",function(e){
  var a=e.target.closest&&e.target.closest("a[href]");
  if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target)return;
  var u=new URL(a.href,location.href);
  if(u.origin!==location.origin||u.pathname.indexOf(BASE)!==0||u.hash)return;
  var k=u.pathname.slice(BASE.length).replace(/\/+$/,"");
  if(k===""||isPage(k)){
    e.preventDefault();
    if(u.pathname!==location.pathname)history.pushState(null,"",u.pathname);
    route();
  }
});

app.addEventListener("input",function(e){
  if(e.target.id==="q"){st.q=e.target.value;saveSt();refreshGrid();
    var b=document.getElementById("clr");var box=e.target.parentNode;
    if(st.q&&!b){b=document.createElement("button");b.id="clr";b.setAttribute("aria-label","Xóa");b.textContent="×";box.appendChild(b);}
    else if(!st.q&&b)b.remove();}
});
app.addEventListener("change",function(e){if(e.target.id==="sort"){st.sort=e.target.value;saveSt();refreshGrid();}});
app.addEventListener("click",function(e){
  var t=e.target.closest("button"); if(!t)return;
  if(t.dataset.say){toggleSay(t);return;}
  if(t.dataset.video){playVideo(t);return;}
  if(t.dataset.zoom){zoom(pathKey(),Number(t.dataset.zoom));return;}
  if(t.id==="clr"){st.q="";saveSt();renderList();document.getElementById("q").focus();return;}
  if(t.dataset.g){st.g=t.dataset.g;st.fav=false;st.tox=false;saveSt();renderList();return;}
  if(t.dataset.toxf){st.tox=!st.tox;if(st.tox){st.g="all";st.fav=false;}saveSt();renderList();return;}
  if(t.dataset.favf){st.fav=!st.fav;if(st.fav)st.g="all";saveSt();renderList();return;}
  if(t.dataset.fav){e.preventDefault();var id=t.dataset.fav;if(favs[id])delete favs[id];else favs[id]=1;saveFavs();
    if(byId[pathKey()]){stopSay();renderDetail(id);}else refreshGrid();}
});

/* nghiêng 3D theo con trỏ */
if(window.matchMedia&&matchMedia("(hover:hover)").matches&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
  app.addEventListener("pointermove",function(e){var c=e.target.closest&&e.target.closest(".card");if(!c||!c.classList.contains("in"))return;
    var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    c.style.setProperty("--ry",(x*10).toFixed(1)+"deg");c.style.setProperty("--rx",(-y*10).toFixed(1)+"deg");c.style.transitionDelay="0ms";});
  app.addEventListener("pointerout",function(e){var c=e.target.closest&&e.target.closest(".card");if(c){c.style.setProperty("--ry","0deg");c.style.setProperty("--rx","0deg");}});
}

route();

if("serviceWorker" in navigator){
  window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){});});
}
})();
