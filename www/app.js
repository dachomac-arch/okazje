"use strict";
const BUILD="__BUILD__";

{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl=u=>/^https:\/\//.test(String(u||""))?String(u):"";
const STATUS=["Nowa","W rozmowach","Czeka na mnie","Czeka na nich","Wstrzymana","Zamknięta sukcesem","Odrzucona"];
const TYPES=["Sprzedaż","Partnerstwo","Inwestycja","Finansowanie","Przetarg","Wydarzenie","Doradztwo","Inne"];
const CATS=()=>[...new Set(S.deals.map(d=>(d.category||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"pl"));
const COLORS=["#2e6f8e","#e3120b","#b8860b","#2f7a4f","#6b4c9a","#1f8a78","#8a5a3c","#b0466e","#4a5a68","#c46a1a"];
const PROFILE="Maciej Dachowski, Warszawa. Dyrektor programu polityki zagranicznej w Fundacji im. Kazimierza Pułaskiego (koordynuje Warsaw Security Forum), doradca zarządu Creotech Instruments ds. rynków pozaeuropejskich (sektor kosmiczny, obserwacja Ziemi, SAR), współpracuje z GIS Partners (geoinformatyka, przetargi), Fundacją Omenaa (Afryka, Ghana, filantropia), WB Group (obronność), Kancelarią Draba (zgodność, sprawy rządowe) i Instytutem Sobieskiego. Regiony: Azja Środkowa, Kaukaz, Ukraina, Zatoka, Afryka, Azja Południowo-Wschodnia, Ameryka Łacińska. Wcześniej ONZ, OBWE i dyplomacja.";
const STYLE="Pisz po polsku, rzeczowo, bez myślników i dwukropków jako interpunkcji, bez pogrubień. Oceny stopniuj.";
const P=(window.Capacitor&&window.Capacitor.Plugins)||{};
const AI=()=>!!localStorage.getItem("ok_key");
let S={sources:[],deals:[],syns:[],inbox:[]};
const toast=m=>{const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("on"),2800)};
const srcOf=id=>S.sources.find(s=>s.id===id);
const dealOf=id=>S.deals.find(d=>d.id===id);
const colOf=id=>{const s=srcOf(id);return s?(s.color||COLORS[S.sources.indexOf(s)%COLORS.length]):"#888"};
const today=()=>new Date().toISOString().slice(0,10);
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").slice(0,40);

/* ---- mapa ---- */
const svg=$("#map");
let grp=localStorage.getItem("ok_grp")||"cat";
function draw(){const sec=$("#mapSec");if(sec)sec.hidden=!S.deals.length;const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;
 const key=d=>grp==="cat"?(d.category||"Bez kategorii"):(srcOf(d.sourceId)?d.sourceId:"_");
 const nameOf=k=>grp==="cat"?k:((srcOf(k)||{}).name||"Bez źródła");
 const hubCol=k=>grp==="cat"?"var(--slate)":colOf(k);
 const keys=[...new Set(S.deals.map(key))].sort((x,y)=>S.deals.filter(d=>key(d)===y).length-S.deals.filter(d=>key(d)===x).length);
 const cx=W/2,cy=H/2,R=keys.length>1?Math.min(W*.36,H*.34):0,pos={},parts=[],hubs={};
 keys.forEach((k,i)=>{const a=-Math.PI/2+i*2*Math.PI/Math.max(1,keys.length);const hx=cx+R*Math.cos(a)*(W>H?1.25:1),hy=cy+R*Math.sin(a);hubs[k]=[hx,hy,a];
  const ds=S.deals.filter(d=>key(d)===k);const r=Math.min(Math.max(R*.55,60),46+ds.length*3),step=keys.length>1?Math.min(0.5,2.4/Math.max(1,ds.length)):2*Math.PI/Math.max(1,ds.length);
  ds.forEach((d,j)=>{const b=keys.length>1?a+Math.PI+(j-(ds.length-1)/2)*step:j*step;pos[d.id]=[hx+r*Math.cos(b),hy+r*Math.sin(b)]})});
 for(const y of S.syns){if(y.status==="odrzucona")continue;const p=(y.ids||[]).map(i=>pos[i]).filter(Boolean);
  for(let i=1;i<p.length;i++){const[a1,b1]=p[0],[a2,b2]=p[i];parts.push(`<path d="M${a1} ${b1} Q${cx} ${cy} ${a2} ${b2}" fill="none" stroke="#e3120b" stroke-width="${1+(y.score||3)*(y.status==="warto"?.7:.4)}" stroke-opacity="${y.status==="warto"?.9:.55}"/>`)}}
 keys.forEach(k=>{const[hx,hy]=hubs[k];for(const d of S.deals.filter(d=>key(d)===k)){const[x,y]=pos[d.id];parts.push(`<line x1="${hx}" y1="${hy}" x2="${x}" y2="${y}" stroke="${hubCol(k)}" stroke-opacity=".3"/>`)}});
 for(const d of S.deals){const p=pos[d.id];if(!p)continue;const hot=d.status==="Czeka na mnie";parts.push(`<circle data-d="${esc(d.id)}" cx="${p[0]}" cy="${p[1]}" r="${hot?9:7.5}" fill="${colOf(d.sourceId)}" stroke="${hot?"#e3120b":"var(--bg)"}" stroke-width="${hot?3:2}" style="cursor:pointer"><title>${esc(d.company||d.title)}</title></circle>`)}
 keys.forEach(k=>{const[hx,hy,a]=hubs[k];let n=nameOf(k);if(W<520&&grp==="src")n=n.replace(/^(Fundacja|Instytut|Kancelaria|Grupa)\s+/i,"").split(" ").slice(0,2).join(" ");const narrow=W<520,left=!narrow&&Math.cos(a)<-0.2,right=!narrow&&Math.cos(a)>0.2;
  const hw=n.length*3.6+6,tx=narrow?Math.min(W-hw,Math.max(hw,hx)):hx+(right?18:left?-18:0);parts.push(`<circle cx="${hx}" cy="${hy}" r="13" fill="${hubCol(k)}"/><text class="grp" x="${tx}" y="${hy+((narrow||Math.abs(Math.cos(a))<=0.2)?(Math.sin(a)<0.3?-20:30):5)}" text-anchor="${right?"start":left?"end":"middle"}">${esc(n)}</text>`)});
 svg.innerHTML=parts.join("");svg.querySelectorAll("[data-d]").forEach(c=>c.onclick=()=>openDeal(c.dataset.d))}
$$("#grpSeg button").forEach(b=>{b.classList.toggle("on",b.dataset.g===grp);b.onclick=()=>{grp=b.dataset.g;localStorage.setItem("ok_grp",grp);$$("#grpSeg button").forEach(x=>x.classList.toggle("on",x===b));draw()}});
const ro=new ResizeObserver(draw);ro.observe(svg);

/* ---- widoki ---- */
function renderStats(){const open=S.deals.filter(d=>!["Zamknięta sukcesem","Odrzucona"].includes(d.status));const mine=S.deals.filter(d=>d.status==="Czeka na mnie").length;
 const nin=S.inbox.filter(x=>(x.status||"nowa")==="nowa").length;$("#inCount").hidden=!nin;$("#inCount").textContent=nin;
 $("#stats").innerHTML=[["Okazje w toku",open.length],["Czeka na ciebie",mine],["Synergie do oceny",S.syns.filter(y=>y.status==="nowa").length],["Źródła",S.sources.length]].map(([l,v])=>`<div><b>${v}</b>${esc(l)}</div>`).join("");
 $("#legend").innerHTML=S.sources.filter(s=>S.deals.some(d=>d.sourceId===s.id)).map(s=>`<span><i style="background:${colOf(s.id)}"></i>${esc(s.name)}</span>`).join("")+(S.syns.length?`<span><i style="background:#e3120b;border-radius:0;height:3px;width:16px"></i>synergia</span>`:"")}
function fillSelects(){const v=$("#fSrc").value,w=$("#fSt").value,c=$("#fCat").value;$("#fCat").innerHTML=`<option value="">Wszystkie kategorie</option>`+CATS().map(x=>`<option>${esc(x)}</option>`).join("");$("#fCat").value=c;$("#fSrc").innerHTML=`<option value="">Wszystkie źródła</option>`+S.sources.map(s=>`<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("");$("#fSrc").value=v;
 $("#fSt").innerHTML=`<option value="">Każdy status</option>`+STATUS.map(s=>`<option>${s}</option>`).join("");$("#fSt").value=w}
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ł/g,"l");
function dealHay(d){return norm([d.title,d.category,d.company,d.desc,d.country,d.sector,d.type,d.profile,(srcOf(d.sourceId)||{}).name,(d.people||[]).map(p=>[p.name,p.role,p.email].join(" ")).join(" ")].join(" "))}
function dealCard(d){const s=srcOf(d.sourceId);return `<article class="card" data-d="${esc(d.id)}"><div class="meta"><span class="src" style="color:${colOf(d.sourceId)}">${esc(s?s.name:"bez źródła")}</span><span class="chip st-${slug(d.status||"")}">${esc(d.status||"Nowa")}</span>${d.deadline?`<span>do ${esc(d.deadline)}</span>`:""}</div><h3>${esc(d.title)}</h3><div class="meta">${[d.category,d.company,d.country,d.type].filter(Boolean).map(x=>`<span>${esc(x)}</span>`).join("·")}</div>${d.desc?`<p class="desc">${esc(d.desc)}</p>`:""}</article>`}
function renderDeals(){const q=norm($("#q").value.trim()),fs=$("#fSrc").value,ft=$("#fSt").value,fc=$("#fCat").value;
 let arr=[...S.deals].sort((a,b)=>(b.updated||"").localeCompare(a.updated||""));if(fs)arr=arr.filter(d=>d.sourceId===fs);if(ft)arr=arr.filter(d=>d.status===ft);if(fc)arr=arr.filter(d=>d.category===fc);
 if(q)arr=arr.filter(d=>q.split(/\s+/).every(w=>dealHay(d).includes(w)));
 $("#deals").innerHTML=arr.length?arr.map(dealCard).join(""):`<p class="note">${S.deals.length?"Nic nie pasuje do filtrów.":"Nie ma jeszcze okazji. Dodaj pierwszą przyciskiem u góry albo poproś Claude'a w czacie, wtedy pojawi się tu po synchronizacji."}</p>`;
 $$("#deals [data-d]").forEach(c=>c.onclick=()=>openDeal(c.dataset.d))}
function synCard(y){const ds=(y.ids||[]).map(dealOf).filter(Boolean);return `<article class="card syn"><div class="meta"><span class="score">${"●".repeat(Math.max(1,Math.min(5,y.score||3)))}</span><span class="chip">${y.status==="warto"?"Warto":y.status==="odrzucona"?"Odrzucona":"Nowa"}</span></div><h3>${esc(y.title)}</h3>
 <div class="meta">${ds.map(d=>`<a href="#propozycje" data-open="${esc(d.id)}" style="color:${colOf(d.sourceId)}">${esc(d.title)}</a>`).join(" + ")}</div>
 <p class="why">${esc(y.why)}</p>${y.first?`<div class="note">Pierwszy krok</div><p class="why">${esc(y.first)}</p>`:""}${y.funding?`<div class="note">Finansowanie</div><p class="why">${esc(y.funding)}</p>`:""}
 <div class="row"><button class="btn sm" data-y="${esc(y.id)}" data-s="warto">Warto</button><button class="btn sm ghost" data-y="${esc(y.id)}" data-s="odrzucona">Odrzuć</button><button class="btn sm ghost" data-ask="${esc(y.id)}">Rozwiń z asystentem</button></div></article>`}
function renderSyns(){const f=$("#fSyn").value;let arr=[...S.syns].sort((a,b)=>(b.score||0)-(a.score||0));if(f)arr=arr.filter(y=>(y.status||"nowa")===f);else arr=arr.filter(y=>y.status!=="odrzucona");
 $("#syns").innerHTML=arr.length?arr.map(synCard).join(""):`<p class="note">Synergie pojawią się tu same po dodaniu propozycji. Możesz też przeszukać całą bazę.</p>`;
 $$("#syns [data-y]").forEach(b=>b.onclick=e=>{e.stopPropagation();save("synergies",b.dataset.y,{status:b.dataset.s})});
 $$("#syns [data-open]").forEach(a=>a.onclick=e=>{e.preventDefault();e.stopPropagation();openDeal(a.dataset.open)});
 $$("#syns [data-ask]").forEach(b=>b.onclick=e=>{e.stopPropagation();const y=S.syns.find(x=>x.id===b.dataset.ask);location.hash="asystent";ask(`Rozwiń synergię „${y.title}”: kto, z kim, w jakiej kolejności, jakie finansowanie i co mogę zrobić w tym tygodniu.`)})}
function renderDues(){const t=today();const arr=S.deals.filter(d=>!["Zamknięta sukcesem","Odrzucona"].includes(d.status)&&(d.deadline||d.status==="Czeka na mnie")).sort((a,b)=>(a.deadline||"9999").localeCompare(b.deadline||"9999"));
 $("#dues").innerHTML=arr.length?arr.map(d=>`<div class="line" data-d="${esc(d.id)}"><span class="d ${d.deadline&&d.deadline<t?"late":""}">${esc(d.deadline||"bez daty")}</span><div><b>${esc(d.title)}</b><div class="note">${esc(d.next||"")}</div></div><div class="meta"><span class="chip st-${slug(d.status||"")}">${esc(d.status)}</span><span class="src" style="color:${colOf(d.sourceId)}">${esc((srcOf(d.sourceId)||{}).name||"")}</span></div></div>`).join(""):`<p class="note">Nic nie czeka. Termin i następny krok ustawiasz w karcie propozycji.</p>`;
 $$("#dues [data-d]").forEach(c=>c.onclick=()=>openDeal(c.dataset.d))}
function renderSrcs(){$("#srcs").innerHTML=S.sources.map(s=>{const n=S.deals.filter(d=>d.sourceId===s.id).length;return `<article class="card" data-s="${esc(s.id)}"><div class="meta"><i style="width:12px;height:12px;border-radius:50%;background:${colOf(s.id)};display:inline-block"></i><span>${s.kind==="moje"?"moja współpraca":"źródło zewnętrzne"}</span></div><h3>${esc(s.name)}</h3><div class="meta">${n} okazji${safeUrl(s.url)?` · <a href="${esc(s.url)}" target="_blank" rel="noopener">strona</a>`:""}</div>${n?"":`<button class="btn sm ghost" data-rmsrc="${esc(s.id)}" style="margin-top:8px">Usuń źródło</button>`}</article>`}).join("")||`<p class="note">Brak źródeł.</p>`;
 $$("#srcs [data-rmsrc]").forEach(x=>x.onclick=e=>{e.stopPropagation();remove("sources",x.dataset.rmsrc);toast("Usunięto źródło")});
 $$("#srcs [data-s]").forEach(c=>c.onclick=e=>{if(e.target.closest("a,button"))return;$("#fSrc").value=c.dataset.s;location.hash="propozycje";renderDeals()})}
function renderInbox(){const f=$("#fIn").value;const arr=S.inbox.filter(x=>(x.status||"nowa")===f).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
 $("#inbox").innerHTML=arr.length?arr.map(x=>{const p=x.proposal||{};const sid=p.sourceId&&srcOf(p.sourceId)?p.sourceId:"";return `<article class="card" style="cursor:default"><div class="meta"><span class="chip ch-${slug(x.channel||"")}">${esc(x.channel)}</span><span>${esc(x.where||"")}</span>${x.date?`<span>${esc(String(x.date).slice(0,10))}</span>`:""}</div>
  <h3>${esc(p.title||x.subject||"Propozycja")}</h3><div class="meta">${x.from?`<span>od ${esc(x.from)}</span>`:""}${sid?`<span class="src" style="color:${colOf(sid)}">${esc(srcOf(sid).name)}</span>`:""}${p.company?`<span>${esc(p.company)}</span>`:""}</div>
  ${x.excerpt?`<p class="frag">${esc(x.excerpt)}</p>`:""}${p.desc?`<p class="desc">${esc(p.desc)}</p>`:""}
  ${f==="nowa"?`<div class="row" style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn sm" data-take="${esc(x.id)}">Dodaj do bazy</button><button class="btn sm ghost" data-drop="${esc(x.id)}">Odrzuć</button></div>`:x.dealId&&dealOf(x.dealId)?`<button class="btn sm ghost" data-open="${esc(x.dealId)}" style="margin-top:8px">Otwórz propozycję</button>`:""}</article>`}).join(""):`<p class="note">${f==="nowa"?"Nic nowego do przejrzenia. Zadanie na twoim komputerze przegląda pocztę i WhatsAppa dwa razy dziennie, a nowe propozycje pojawią się tu po synchronizacji.":"Pusto."}</p>`;
 $$("#inbox [data-take]").forEach(b=>b.onclick=()=>takeIn(b.dataset.take));
 $$("#inbox [data-drop]").forEach(b=>b.onclick=()=>save("inbox",b.dataset.drop,{status:"odrzucona"}));
 $$("#inbox [data-open]").forEach(b=>b.onclick=()=>openDeal(b.dataset.open))}
$("#fIn").onchange=renderInbox;
let fromInbox=null;
function takeIn(id){const x=S.inbox.find(y=>y.id===id);if(!x)return;const p=x.proposal||{};fromInbox=id;
 cur={status:"Nowa",type:TYPES.includes(p.type)?p.type:"Partnerstwo",sourceId:p.sourceId&&srcOf(p.sourceId)?p.sourceId:(S.sources[0]||{}).id,title:p.title||x.subject||"",company:p.company||"",url:p.url||"",desc:p.desc||x.excerpt||"",country:p.country||"",sector:p.sector||"",deadline:p.deadline||"",next:p.next||"",people:p.people||[],origin:`${x.channel}, ${x.where||""}, ${x.from||""}, ${String(x.date||"").slice(0,10)}`};
 drawSheet();$("#side").classList.add("on")}
function renderAll(){renderStats();renderInbox();fillSelects();renderDeals();renderSyns();renderDues();renderSrcs();draw()}
$("#q").oninput=renderDeals;$("#fCat").onchange=renderDeals;$("#fSrc").onchange=renderDeals;$("#fSt").onchange=renderDeals;$("#fSyn").onchange=renderSyns;
function route(){const h=(location.hash||"#propozycje").slice(1);const v=["propozycje","synergie","terminy","asystent","zrodla","ustawienia"].includes(h)?h:"propozycje";
 $$(".view").forEach(x=>x.classList.toggle("on",x.id==="v-"+v));$$("#nav a").forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+v))}
addEventListener("hashchange",route);route();


/* ---- baza w telefonie i synchronizacja z GitHubem ---- */
const COLS={sources:"sources",deals:"deals",synergies:"syns",inbox:"inbox"};
let DB={sources:{},deals:{},synergies:{},inbox:{}};
try{const x=JSON.parse(localStorage.getItem("ok_db")||"null");if(x)DB=Object.assign(DB,x)}catch(e){}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function derive(){for(const[c,k]of Object.entries(COLS))S[k]=Object.entries(DB[c]||{}).filter(([,r])=>!r.deleted).map(([id,r])=>Object.assign({},r,{id}));
 S.sources.sort((a,b)=>(a.created||"").localeCompare(b.created||""))}
function persist(){try{localStorage.setItem("ok_db",JSON.stringify(DB))}catch(e){toast("Pamięć telefonu jest pełna")}}
let dirty=localStorage.getItem("ok_dirty")==="1";
function changed(){dirty=true;localStorage.setItem("ok_dirty","1");persist();derive();renderAll();clearTimeout(changed.t);changed.t=setTimeout(()=>sync(),2500)}
async function save(col,id,data){id=id||uid();const now=new Date().toISOString();const old=DB[col][id]||{};
 const body=Object.assign({},old,data,{updated:now});if(!old.created)body.created=now;delete body.id;delete body.deleted;DB[col][id]=body;changed();return id}
function remove(col,id){if(!DB[col][id])return;DB[col][id]={deleted:true,updated:new Date().toISOString()};changed()}
const GH=()=>{const g=JSON.parse(localStorage.getItem("ok_gh")||"{}");return{repo:g.repo||"dachomac-arch/przeglad-dane",tok:g.tok||"",path:"okazje/baza.json"}};
const b64e=s=>btoa(unescape(encodeURIComponent(s))),b64d=s=>decodeURIComponent(escape(atob(String(s).replace(/\s/g,""))));
async function http(url,{method="GET",headers={},data=null,type="json",timeout=60000}={}){
 if(P.CapacitorHttp){const r=await P.CapacitorHttp.request({url,method,headers,data:data||undefined,responseType:type==="text"?"text":"json",connectTimeout:15000,readTimeout:timeout});
  if(r.status>=400){const e=new Error("HTTP "+r.status);e.status=r.status;e.body=r.data;throw e}return r.data}
 const r=await fetch(url,{method,headers,body:data?JSON.stringify(data):undefined});if(!r.ok){const e=new Error("HTTP "+r.status);e.status=r.status;try{e.body=await r.json()}catch(x){}throw e}
 return type==="text"?r.text():r.json()}
function merge(remote){let changedLocal=false;
 for(const c of Object.keys(COLS)){const R=(remote&&remote[c])||{},Lc=DB[c]||(DB[c]={});
  for(const[id,r]of Object.entries(R)){const l=Lc[id];if(!l||(r.updated||"")>(l.updated||"")){Lc[id]=r;changedLocal=true}}}
 return changedLocal}
let syncing=false,syncState={t:"",ok:null,msg:""};
function drawSync(){const el=$("#sync");if(!el)return;const {tok}=GH();const i=el.querySelector("i"),sp=el.querySelector("span");
 i.className=!tok?"off":syncState.ok===false?"err":!navigator.onLine?"off":"";
 sp.textContent=!tok?"Tylko w telefonie, synchronizacja wyłączona (Ustawienia)":!navigator.onLine?(dirty?"Bez sieci, zmiany czekają na wysłanie":"Bez sieci, pracujesz na kopii w telefonie"):syncing?"Synchronizuję…":syncState.ok===false?"Synchronizacja nie powiodła się: "+syncState.msg:syncState.t?"Zsynchronizowano "+syncState.t+(dirty?", są nowe zmiany":""):"";
 if($("#ghState"))$("#ghState").textContent=sp.textContent}
async function sync(quiet){const {repo,tok,path}=GH();if(!tok||!navigator.onLine||syncing){drawSync();return}syncing=true;drawSync();
 const H={"Authorization":"Bearer "+tok,"Accept":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"};
 const url=`https://api.github.com/repos/${repo}/contents/${path}`;
 try{for(let attempt=0;attempt<3;attempt++){let sha=null,remote=null;
   try{const m=await http(url,{headers:H});sha=m.sha;let txt=m.content?b64d(m.content):"";
    if(!txt&&m.size){const bl=await http(`https://api.github.com/repos/${repo}/git/blobs/${m.sha}`,{headers:H});txt=b64d(bl.content)}remote=txt?JSON.parse(txt):null}
   catch(e){if(e.status!==404)throw e}
   const got=merge(remote);if(got){persist();derive();renderAll()}
   const out=JSON.stringify(DB);const same=remote&&JSON.stringify(remote)===out;
   if(!same&&(dirty||!remote||got)){try{await http(url,{method:"PUT",headers:H,data:{message:"Mapa okazji: synchronizacja z telefonu",content:b64e(JSON.stringify(DB,null,1)),...(sha?{sha}:{})}})}
    catch(e){if(e.status===409||e.status===422){continue}throw e}}
   dirty=false;localStorage.setItem("ok_dirty","0");break}
  syncState={ok:true,t:new Date().toLocaleTimeString("pl",{hour:"2-digit",minute:"2-digit"}),msg:""}}
 catch(e){syncState={ok:false,msg:e.status===401||e.status===403?"token nie ma dostępu do repozytorium":e.status===404?"nie ma takiego repozytorium":(e.message||"błąd")};if(!quiet)toast("Synchronizacja: "+syncState.msg)}
 syncing=false;drawSync()}

/* ---- karta propozycji ---- */
let cur=null;
function openDeal(id){fromInbox=null;cur=id?JSON.parse(JSON.stringify(dealOf(id)||{})):{status:"Nowa",type:"Partnerstwo",people:[],sourceId:""};drawSheet();$("#side").classList.add("on")}
function closeSheet(){docQueue=[];$("#side").classList.remove("on");cur=null;fromInbox=null}
$("#side").onclick=e=>{if(e.target.id==="side")closeSheet()};addEventListener("keydown",e=>{if(e.key==="Escape")closeSheet()});
const opt=(arr,v)=>arr.map(x=>`<option ${x===v?"selected":""}>${esc(x)}</option>`).join("");
function drawSheet(){const d=cur;const synsOf=S.syns.filter(y=>(y.ids||[]).includes(d.id)&&y.status!=="odrzucona");
 $("#sheet").innerHTML=`<button class="x" id="xx" aria-label="Zamknij">×</button><div class="meta"><span class="src" style="color:${colOf(d.sourceId)}">${esc((srcOf(d.sourceId)||{}).name||"")}</span>${d.created?`<span>dodano ${esc(d.created.slice(0,10))}</span>`:""}${d.origin?`<span>z ${esc(d.origin)}</span>`:""}</div>
 <h2>${esc(d.title||"Nowa okazja")}</h2>
 <div class="f"><label for="e_title">Tytuł</label><input id="e_title" value="${esc(d.title)}" placeholder="Co to za propozycja"></div>
 <div class="f"><label for="e_category">Kategoria</label><select id="e_category"><option value="">Bez kategorii</option>${opt([...new Set([...CATS(),d.category].filter(Boolean))],d.category)}<option value="__new">Nowa kategoria…</option></select><input id="e_catNew" placeholder="Nazwa nowej kategorii" hidden style="margin-top:6px"></div>
 <div class="two"><div class="f"><label for="e_src">Skąd mam</label><select id="e_src"><option value="">Wybierz</option>${S.sources.map(s=>`<option value="${esc(s.id)}" ${s.id===d.sourceId?"selected":""}>${esc(s.name)}</option>`).join("")}<option value="__new">Nowe źródło…</option></select><input id="e_srcNew" placeholder="Nazwa nowego źródła" hidden style="margin-top:6px"></div>
 <div class="f"><label for="e_company">Firma lub instytucja</label><input id="e_company" value="${esc(d.company)}"></div></div>
 <div class="f"><label for="e_url">Link do firmy lub propozycji</label><div style="display:flex;gap:6px"><input id="e_url" value="${esc(d.url)}" placeholder="https://"><button class="btn sm ghost" id="fromUrl" >Uzupełnij z linku</button></div></div>
 <div class="f"><label for="e_desc">Opis</label><textarea id="e_desc">${esc(d.desc)}</textarea><div><button class="mic" id="descMic" >Dyktuj opis</button></div></div>
 <div class="two"><div class="f"><label for="e_country">Kraj lub region</label><input id="e_country" value="${esc(d.country)}"></div><div class="f"><label for="e_sector">Branża</label><input id="e_sector" value="${esc(d.sector)}"></div></div>
 <div class="two"><div class="f"><label for="e_type">Rodzaj</label><select id="e_type">${opt(TYPES,d.type)}</select></div><div class="f"><label for="e_status">Status</label><select id="e_status">${opt(STATUS,d.status)}</select></div></div>
 <div class="two"><div class="f"><label for="e_deadline">Termin</label><input id="e_deadline" type="date" value="${esc(d.deadline)}"></div><div class="f"><label for="e_value">Wartość lub skala</label><input id="e_value" value="${esc(d.value)}"></div></div>
 <div class="f"><label for="e_next">Następny krok</label><input id="e_next" value="${esc(d.next)}"></div>
 <div class="sec"><h3>Osoby kontaktowe</h3><div id="ppl">${(d.people||[]).map((p,i)=>pplRow(p,i)).join("")}</div><button class="btn sm ghost" id="addP">Dodaj osobę</button></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:18px"><button class="btn red" id="saveD">Zapisz</button>${d.id?`<button class="btn ghost" id="synD" >Szukaj synergii</button><button class="btn ghost" id="funD" >Szukaj finansowania</button><button class="btn ghost" id="delD">Usuń</button>`:""}</div>
 <div id="aiOut"></div>
 ${d.profile?`<div class="sec"><h3>O firmie</h3><div class="ai">${esc(d.profile)}</div></div>`:""}
 ${synsOf.length?`<div class="sec"><h3>Synergie</h3>${synsOf.map(y=>`<p><b>${esc(y.title)}</b>. ${esc(y.why)}</p>`).join("")}</div>`:""}
 ${(d.funding||[]).length?`<div class="sec"><h3>Możliwe finansowanie</h3>${d.funding.map(f=>`<p><b>${safeUrl(f.url)?`<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.name)}</a>`:esc(f.name)}</b>${f.deadline?` (nabór do ${esc(f.deadline)})`:""}. ${esc(f.why)}</p>`).join("")}</div>`:""}`;
 $("#e_category").onchange=()=>{const n=$("#e_category").value==="__new";$("#e_catNew").hidden=!n;if(n)$("#e_catNew").focus()};$("#e_src").onchange=()=>{const n=$("#e_src").value==="__new";$("#e_srcNew").hidden=!n;if(n)$("#e_srcNew").focus()};$("#xx").onclick=closeSheet;$("#addP").onclick=()=>{readForm();cur.people=(cur.people||[]).concat([{}]);drawSheet()};
 $$("#ppl [data-rm]").forEach(b=>b.onclick=()=>{readForm();cur.people.splice(+b.dataset.rm,1);drawSheet()});
 $("#saveD").onclick=saveDeal;if($("#delD"))$("#delD").onclick=delDeal;if($("#synD"))$("#synD").onclick=()=>findSyn(cur.id);if($("#funD"))$("#funD").onclick=()=>findFunding(cur.id);
 $("#fromUrl").onclick=fromUrl;micFor($("#descMic"),txt=>{const a=$("#e_desc");a.value=(a.value?a.value+" ":"")+txt})}
const pplRow=(p,i)=>`<div class="ppl" data-p="${i}"><input placeholder="Imię i nazwisko" data-k="name" value="${esc(p.name)}"><input placeholder="Rola" data-k="role" value="${esc(p.role)}"><input placeholder="E-mail" data-k="email" value="${esc(p.email)}"><input placeholder="Telefon" data-k="phone" value="${esc(p.phone)}"><button data-rm="${i}" aria-label="Usuń osobę">×</button></div>`;
function readForm(){for(const k of ["title","category","company","url","desc","country","sector","type","status","deadline","value","next"])cur[k]=$("#e_"+k).value.trim();cur.sourceId=$("#e_src").value;
 cur.people=$$("#ppl .ppl").map(r=>Object.fromEntries($$(`#ppl [data-p="${r.dataset.p}"] input`).map(i=>[i.dataset.k,i.value.trim()]))).filter(p=>p.name||p.email||p.phone)}
async function saveDeal(){readForm();if(!cur.title){toast("Wpisz tytuł");return}if(cur.category==="__new"){const nc=$("#e_catNew").value.trim();if(!nc){toast("Wpisz nazwę nowej kategorii");return}cur.category=nc}if(cur.sourceId==="__new"){const nm=$("#e_srcNew").value.trim();if(!nm){toast("Wpisz nazwę nowego źródła");return}cur.sourceId=await save("sources",null,{name:nm,kind:"moje",url:"",color:COLORS[S.sources.length%COLORS.length]})}const isNew=!cur.id;const {id,...body}=cur;const nid=await save("deals",id,body);if(!nid)return;cur.id=nid;toast("Zapisano");if(isNew&&fromInbox){await save("inbox",fromInbox,{status:"dodana",dealId:nid});fromInbox=null}
 if(docQueue.length){const nx=docQueue.shift();cur=nx;drawSheet();toast(`Zapisano. Następna okazja z dokumentu (zostało ${docQueue.length+1})`);if(isNew&&AI()&&navigator.onLine)enrich(nid).then(()=>findSyn(nid,true));return}
 if(isNew&&AI()&&navigator.onLine){drawSheet();enrich(nid).then(()=>findSyn(nid))}else drawSheet()}
async function enrich(id){const d=dealOf(id);if(!d||!AI()||!navigator.onLine||d.profile||!(d.company||d.title))return;
 try{const j=await askJSON(`${STYLE}\nSprawdź w sieci firmę lub instytucję z notatnika okazji biznesowych i uzupełnij jej dane. Jeśli nie da się jej jednoznacznie znaleźć, zwróć puste pola i niczego nie zmyślaj. Zwróć wyłącznie JSON {"url":"https://... strona firmy","kraj":"","branza":"","o_firmie":"3 do 5 zdań, czym się zajmuje, dla kogo, skala i co może być ciekawe dla doradcy z profilem: ${PROFILE.slice(0,300)}"}\nFirma ${d.company||""}\nOkazja ${d.title||""}\nKraj ${d.country||""}\nOpis ${(d.desc||"").slice(0,600)}`,{tools:[SEARCH]});
  const b={};if(!d.url&&safeUrl(j.url))b.url=j.url;if(!d.country&&j.kraj)b.country=j.kraj;if(!d.sector&&j.branza)b.sector=j.branza;if(j.o_firmie)b.profile=j.o_firmie;
  if(Object.keys(b).length){await save("deals",id,b);if(cur&&cur.id===id){Object.assign(cur,b);drawSheet()}toast("Uzupełniono dane firmy z sieci")}}catch(e){}}
async function delDeal(){const b=$("#delD");if(b.dataset.c!=="1"){b.dataset.c="1";b.textContent="Na pewno usunąć?";return}
 remove("deals",cur.id);toast("Usunięto");closeSheet()}
function aiBusy(m){const o=$("#aiOut");if(o)o.innerHTML=`<p class="busy">${esc(m)}</p>`}
function aiDone(m){const o=$("#aiOut");if(o)o.innerHTML=m?`<div class="sec"><div class="ai">${esc(m)}</div></div>`:""}
const brief=d=>({id:d.id,tytul:d.title,kategoria:d.category,zrodlo:(srcOf(d.sourceId)||{}).name,firma:d.company,kraj:d.country,branza:d.sector,rodzaj:d.type,status:d.status,termin:d.deadline,opis:(d.desc||"").slice(0,500),o_firmie:(d.profile||"").slice(0,300),osoby:(d.people||[]).map(p=>p.name+(p.role?" ("+p.role+")":"")).join(", ")});

/* ---- Claude: link, synergie, finansowanie ---- */
const MODEL="claude-sonnet-5-5";
const SEARCH={type:"web_search_20250305",name:"web_search",max_uses:5};
function needAI(){if(!AI()){toast("Wpisz klucz API w Ustawieniach");return false}if(!navigator.onLine){toast("Ta funkcja potrzebuje internetu");return false}return true}
async function claude(body){return await http("https://api.anthropic.com/v1/messages",{method:"POST",timeout:180000,headers:{"x-api-key":localStorage.getItem("ok_key"),"anthropic-version":"2023-06-01","content-type":"application/json","anthropic-dangerous-direct-browser-access":"true"},data:Object.assign({model:MODEL,max_tokens:4000},body)})}
const txtOf=r=>(r.content||[]).filter(c=>c.type==="text").map(c=>c.text).join("");
async function claudeLoop(messages,opts={}){let msgs=messages.slice();for(let i=0;i<10;i++){const r=await claude(Object.assign({messages:msgs},opts));msgs.push({role:"assistant",content:r.content});
  if(r.stop_reason==="pause_turn")continue;
  if(r.stop_reason==="tool_use"&&opts.run){const res=[];for(const c of r.content)if(c.type==="tool_use"){let v;try{v=await opts.run(c.name,c.input||{})}catch(e){v={blad:e.message}}res.push({type:"tool_result",tool_use_id:c.id,content:JSON.stringify(v).slice(0,20000)})}msgs.push({role:"user",content:res});continue}
  return txtOf(r)}return ""}
async function askJSON(prompt,opts={}){const t=await claudeLoop([{role:"user",content:prompt}],Object.assign({max_tokens:6000},opts));const m=t.match(/\{[\s\S]*\}/);if(!m)throw new Error("Brak odpowiedzi");return JSON.parse(m[0])}
const errTxt=e=>(e&&e.body&&e.body.error&&e.body.error.message)||(e&&e.message)||String(e);
function pageText(html){const d=new DOMParser().parseFromString(String(html),"text/html");d.querySelectorAll("script,style,noscript,svg").forEach(x=>x.remove());
 const meta=[...d.querySelectorAll('meta[name="description"],meta[property="og:description"]')].map(m=>m.content).join(" ");return((d.title||"")+"\n"+meta+"\n"+(d.body?d.body.innerText||d.body.textContent:"")).replace(/\s+/g," ").slice(0,15000)}
async function fromUrl(){readForm();const u=safeUrl(cur.url)||(/^http:\/\//.test(cur.url)?cur.url:"");if(!u){toast("Wklej link do strony firmy");return}if(!needAI())return;aiBusy("Czytam stronę…");
 try{let page="";try{page=pageText(await http(u,{type:"text",headers:{"User-Agent":"Mozilla/5.0 (Linux; Android 14) MapaOkazji"}}))}catch(e){}
  const j=await askJSON(`${STYLE}\nUzupełnij dane firmy dla notatnika okazji biznesowych. ${page?"Oprzyj się na treści strony poniżej.":"Strony nie udało się pobrać, sprawdź firmę w wyszukiwarce."} Zwróć wyłącznie JSON {"firma":"","kraj":"","branza":"","kategoria":"${CATS().length?"jedna z: "+CATS().join(", ")+", albo pusto":"pusto"}","o_firmie":"3 do 5 zdań, czym się zajmuje, dla kogo, skala i co może być ciekawe dla doradcy z profilem: ${PROFILE.slice(0,300)}"}\nAdres ${u}\n${page}`,page?{}:{tools:[SEARCH]});
  if(!cur.company&&j.firma)cur.company=j.firma;if(!cur.country&&j.kraj)cur.country=j.kraj;if(!cur.sector&&j.branza)cur.sector=j.branza;if(!cur.category&&CATS().includes(j.kategoria))cur.category=j.kategoria;cur.profile=j.o_firmie||cur.profile;
  drawSheet();toast("Uzupełniono, sprawdź i zapisz")}
 catch(e){aiDone("Nie udało się. "+errTxt(e))}}
async function findSyn(id,quiet){const d=dealOf(id);if(!d||!AI()||!navigator.onLine)return 0;const others=S.deals.filter(x=>x.id!==id&&x.status!=="Odrzucona");if(!others.length){if(!quiet)aiDone("To pierwsza propozycja w bazie, synergie pojawią się, gdy dojdą kolejne.");return 0}
 if(!quiet)aiBusy("Szukam powiązań z innymi propozycjami…");
 try{const known=S.syns.filter(y=>(y.ids||[]).includes(id)).map(y=>y.ids.slice().sort().join("+"));
  const j=await askJSON(`${PROFILE}\n${STYLE}\nJesteś jego asystentem od okazji biznesowych. Znajdź realne synergie między NOWĄ propozycją a innymi z bazy, także między różnymi źródłami (na przykład technologia jednej firmy plus klient z innej plus finansowanie z trzeciej). Bierz tylko konkretne, sensowne połączenia, najwyżej 4, możesz zwrócić pustą listę. Pomiń już znane pary: ${known.join("; ")||"brak"}.\nZwróć wyłącznie JSON {"synergie":[{"ids":["id nowej","id innej"],"tytul":"krótko","dlaczego":"2 do 3 zdań","pierwszy_krok":"jedno zdanie","finansowanie":"skąd mogą być pieniądze, jedno zdanie albo pusty","ocena":1}]} (ocena od 1 do 5)\nNOWA: ${JSON.stringify(brief(d))}\nINNE: ${JSON.stringify(others.slice(0,120).map(brief))}`);
  let n=0;for(const s of (j.synergie||[])){const ids=(s.ids||[]).filter(x=>dealOf(x));if(ids.length<2||!ids.includes(id))continue;if(known.includes(ids.slice().sort().join("+")))continue;
   await save("synergies",null,{ids,title:s.tytul,why:s.dlaczego,first:s.pierwszy_krok,funding:s.finansowanie,score:+s.ocena||3,status:"nowa"});n++}
  if(!quiet)aiDone(n?`Znalazłem ${n} ${n===1?"synergię":"synergie"}. Są w zakładce Synergie i na mapie.`:"Nie widzę na razie sensownych powiązań z innymi propozycjami.");return n}
 catch(e){if(!quiet)aiDone("Nie udało się. "+errTxt(e));return 0}}
$("#scanAll").onclick=async()=>{if(!needAI())return;const b=$("#scanAll");b.disabled=true;let n=0;
 const arr=S.deals.filter(d=>d.status!=="Odrzucona");for(let i=0;i<arr.length;i++){b.textContent=`Sprawdzam ${i+1} z ${arr.length}…`;n+=await findSyn(arr[i].id,true)}
 b.disabled=false;b.textContent="Przeszukaj całą bazę";toast(n?`Nowe synergie: ${n}`:"Brak nowych synergii")};
async function findFunding(id){if(!needAI())return;const d=dealOf(id);aiBusy("Szukam programów i funduszy…");
 try{const j=await askJSON(`${PROFILE}\n${STYLE}\nWyszukaj w sieci aktualne źródła finansowania (granty, fundusze UE, programy rządowe, banki rozwoju, agencje kredytów eksportowych, fundusze inwestycyjne) dla tej propozycji i wybierz do 5 realnych, z linkiem do strony programu. Propozycja ${JSON.stringify(brief(d))}\nNa końcu zwróć wyłącznie JSON {"fin":[{"name":"","url":"https://...","deadline":"jeśli podany","why":"jedno zdanie, dlaczego pasuje"}]}`,{tools:[SEARCH]});
  const fin=(j.fin||[]).filter(f=>f.name);await save("deals",id,{funding:fin});cur.funding=fin;drawSheet();aiDone(fin.length?"":"Nie znalazłem pasującego finansowania.")}
 catch(e){aiDone("Nie udało się. "+errTxt(e))}}

/* ---- okazje z dokumentów ---- */
let docQueue=[];
const b64buf=buf=>{let s="";const b=new Uint8Array(buf);for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s)};
async function unzip(buf,want){const dv=new DataView(buf),u8=new Uint8Array(buf),out={};let e=u8.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error("Uszkodzony plik");
 let n=dv.getUint16(e+10,true),p=dv.getUint32(e+16,true);const td=new TextDecoder();
 for(let i=0;i<n;i++){const meth=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
  const name=td.decode(u8.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;if(!want(name))continue;
  const ds=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true),raw=u8.subarray(ds,ds+csz);
  if(meth===0)out[name]=td.decode(raw);else if(meth===8)out[name]=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text()}
 return out}
const xmlText=(x,tag)=>[...x.matchAll(new RegExp(`<${tag}[^>]*>([^<]*)</${tag}>`,"g"))].map(m=>m[1]).join(" ").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&apos;/g,"'");
async function fileBlocks(f){const ext=(f.name.split(".").pop()||"").toLowerCase(),buf=await f.arrayBuffer();
 if(ext==="pdf"||f.type==="application/pdf")return[{type:"document",source:{type:"base64",media_type:"application/pdf",data:b64buf(buf)}}];
 if(/^image\//.test(f.type)){const mt=["image/jpeg","image/png","image/gif","image/webp"].includes(f.type)?f.type:"image/jpeg";return[{type:"image",source:{type:"base64",media_type:mt,data:b64buf(buf)}}]}
 if(ext==="pptx"){const z=await unzip(buf,n=>/^ppt\/(slides\/slide\d+|notesSlides\/notesSlide\d+)\.xml$/.test(n));const num=n=>+(n.match(/(\d+)\.xml$/)||[0,0])[1];
  const t=Object.keys(z).filter(n=>n.includes("/slides/")).sort((a,b)=>num(a)-num(b)).map(n=>`Slajd ${num(n)}. ${xmlText(z[n],"a:t")}`).join("\n");return[{type:"text",text:t}]}
 if(ext==="docx"){const z=await unzip(buf,n=>n==="word/document.xml");return[{type:"text",text:(z["word/document.xml"]||"").replace(/<\/w:p>/g,"\n").replace(/<w:tab\/>/g," ").replace(/<[^>]+>/g,"").replace(/&amp;/g,"&")}]}
 if(ext==="xlsx"){const z=await unzip(buf,n=>n==="xl/sharedStrings.xml");return[{type:"text",text:xmlText(z["xl/sharedStrings.xml"]||"","t")}]}
 return[{type:"text",text:new TextDecoder().decode(buf)}]}
function openAddSheet(){$("#linkRow").hidden=true;$("#docMsg").hidden=true;$("#addSheet").classList.add("on");$("#addScrim").classList.add("on")}
function closeAddSheet(){$("#addSheet").classList.remove("on");$("#addScrim").classList.remove("on")}
$("#addScrim").onclick=closeAddSheet;
$$("#addSheet [data-add]").forEach(b=>b.onclick=()=>{const k=b.dataset.add;
 if(k==="manual"){closeAddSheet();openDeal(null);return}
 if(k==="link"){$("#linkRow").hidden=false;$("#linkIn").focus();return}
 if(!needAI())return;const inp=k==="doc"?$("#docIn"):$("#camIn");inp.value="";inp.click()});
$("#linkGo").onclick=()=>{const u=$("#linkIn").value.trim();if(!u)return;closeAddSheet();openDeal(null);$("#e_url").value=u;$("#linkIn").value="";fromUrl()};
$("#camIn").onchange=()=>readDocs([...$("#camIn").files]);
$("#docIn").onchange=()=>readDocs([...$("#docIn").files]);
async function readDocs(files){if(!files.length)return;const m=$("#docMsg");m.hidden=false;$$("#addSheet .tile").forEach(t=>t.disabled=true);
 try{const content=[];for(const f of files){m.textContent=`Czytam ${f.name}…`;content.push({type:"text",text:`Plik: ${f.name}`});const bl=await fileBlocks(f);for(const b of bl)content.push(b.type==="text"?{type:"text",text:b.text.slice(0,120000)}:b)}
  m.textContent="Claude czyta dokument i sprawdza firmy w sieci…";
  content.push({type:"text",text:`${PROFILE}\n${STYLE}\nTo dokumenty, które Maciej dostał (prezentacje, oferty, pisma, notatki). Wyciągnij z nich konkretne okazje biznesowe do jego notatnika, zwykle jedną na firmę lub projekt, najwyżej 6. Dla każdej firmy sprawdź w sieci jej stronę i podstawowe dane (czym się zajmuje, skąd jest, skala), a w polach url i o_firmie wpisz to, co znajdziesz; jeśli nic pewnego nie ma, zostaw puste i niczego nie zmyślaj. Kategorię wybierz z jego listy (${CATS().join(", ")||"lista jest pusta"}), a jeśli nic nie pasuje, zaproponuj krótką nową nazwę po polsku. Zwróć wyłącznie JSON {"okazje":[{"tytul":"krótko po polsku","firma":"","url":"https://... jeśli jest w dokumencie","kategoria":"","kraj":"","branza":"","rodzaj":"jedno z ${TYPES.join(", ")}","opis":"3 do 5 zdań, na czym polega okazja i czego oczekują","o_firmie":"2 do 3 zdań, czym jest firma","termin":"RRRR-MM-DD jeśli podany","nastepny_krok":"jedno zdanie","osoby":[{"name":"","role":"","email":"","phone":""}]}]}`});
  const t=await claudeLoop([{role:"user",content}],{max_tokens:8000,tools:[SEARCH]});const mm=t.match(/\{[\s\S]*\}/);if(!mm)throw new Error("Brak odpowiedzi");const j=JSON.parse(mm[0]);
  const names=files.map(f=>f.name).join(", ");
  docQueue=(j.okazje||[]).filter(o=>o.tytul||o.firma).map(o=>({status:"Nowa",type:TYPES.includes(o.rodzaj)?o.rodzaj:"Partnerstwo",sourceId:"",title:o.tytul||o.firma,company:o.firma||"",url:safeUrl(o.url),category:(o.kategoria||"").trim(),country:o.kraj||"",sector:o.branza||"",desc:o.opis||"",profile:o.o_firmie||"",deadline:/^\d{4}-\d\d-\d\d$/.test(o.termin||"")?o.termin:"",next:o.nastepny_krok||"",people:(o.osoby||[]).filter(p=>p&&(p.name||p.email)),origin:"dokument "+names}));
  m.hidden=true;if(!docQueue.length){toast("Nie znalazłem w dokumencie konkretnej okazji");return}
  closeAddSheet();fromInbox=null;cur=docQueue.shift();drawSheet();$("#side").classList.add("on");toast(docQueue.length?`Znalazłem ${docQueue.length+1} okazje. Sprawdź, wybierz skąd masz i zapisz`:"Sprawdź, wybierz skąd masz i zapisz")}
 catch(e){m.textContent="Nie udało się odczytać dokumentu. "+errTxt(e)}
 finally{$$("#addSheet .tile").forEach(t=>t.disabled=false)}}

/* ---- asystent ---- */
let turns=[],speak=localStorage.getItem("ok_spk")==="1";
const SUG=["Co czeka na mój ruch w tym tygodniu?","Jakie synergie są najbardziej obiecujące?","Które propozycje z Creotechu pasują do Afryki?","Znajdź finansowanie dla najlepszej synergii"];
$("#sug").innerHTML=SUG.map(s=>`<button>${esc(s)}</button>`).join("");$$("#sug button").forEach(b=>b.onclick=()=>ask(b.textContent));
function bub(t,w){const d=document.createElement("div");d.className="b "+w;d.textContent=t;$("#log").append(d);d.scrollIntoView({block:"end",behavior:"smooth"});return d}
const TOOLS=[
 {name:"szukaj_propozycji",description:"Szuka propozycji w bazie po słowach (firma, kraj, opis, osoba, źródło) albo zwraca wszystkie przy pustym zapytaniu.",input_schema:{type:"object",properties:{zapytanie:{type:"string"}}}},
 {name:"synergie",description:"Lista zapisanych synergii z ocenami i statusem.",input_schema:{type:"object",properties:{}}},
 {name:"zapisz_synergie",description:"Zapisuje nową synergię między co najmniej dwiema propozycjami (podaj ich id).",input_schema:{type:"object",properties:{ids:{type:"array",items:{type:"string"}},tytul:{type:"string"},dlaczego:{type:"string"},pierwszy_krok:{type:"string"},finansowanie:{type:"string"},ocena:{type:"number"}},required:["ids","tytul","dlaczego"]}},
 {name:"zmien_propozycje",description:"Zmienia status, termin (RRRR-MM-DD) lub następny krok jednej propozycji. Używaj tylko na wyraźną prośbę.",input_schema:{type:"object",properties:{id:{type:"string"},status:{type:"string",enum:STATUS},termin:{type:"string"},nastepny_krok:{type:"string"}},required:["id"]}},
 SEARCH];
async function runTool(name,i){
 if(name==="szukaj_propozycji"){const q=norm(i.zapytanie||"");return S.deals.filter(d=>!q||q.split(/\s+/).some(w=>w.length>2&&dealHay(d).includes(w))).slice(0,60).map(brief)}
 if(name==="skrzynka")return S.inbox.filter(x=>(x.status||"nowa")==="nowa").map(x=>({kanal:x.channel,skad:x.where,od:x.from,data:x.date,fragment:x.excerpt,propozycja:x.proposal}));
 if(name==="synergie")return S.syns.map(y=>({id:y.id,tytul:y.title,propozycje:(y.ids||[]).map(i=>(dealOf(i)||{}).title),dlaczego:y.why,pierwszy_krok:y.first,finansowanie:y.funding,ocena:y.score,status:y.status}));
 if(name==="zapisz_synergie"){const ids=(i.ids||[]).filter(x=>dealOf(x));if(ids.length<2)throw new Error("Potrzebne dwa istniejące id");await save("synergies",null,{ids,title:i.tytul,why:i.dlaczego,first:i.pierwszy_krok||"",funding:i.finansowanie||"",score:i.ocena||3,status:"nowa"});return{ok:true}}
 if(name==="zmien_propozycje"){if(!dealOf(i.id))throw new Error("Nieznane id");const b={};if(i.status)b.status=i.status;if(i.termin)b.deadline=i.termin;if(i.nastepny_krok)b.next=i.nastepny_krok;await save("deals",i.id,b);return{ok:true}}
 return{blad:"nieznane narzędzie"}}
async function ask(q){q=q.trim();if(!q)return;$("#askIn").value="";bub(q,"me");if(!needAI()){bub(!AI()?"Wpisz klucz API w zakładce Ustawienia.":"Asystent potrzebuje internetu. Bazę możesz przeglądać i uzupełniać bez sieci.","ai2");return}
 const out=bub("…","ai2");out.classList.add("busy");turns.push({role:"user",content:q});
 const sys=`${PROFILE}\n${STYLE}\nJesteś jego asystentem od okazji biznesowych w aplikacji Mapa okazji. Dziś ${today()}. Korzystaj z narzędzi, najpierw baza, potem sieć. Szukaj konkretnych powiązań między propozycjami z różnych źródeł, finansowania i następnych kroków. Odpowiadaj zwięźle, jak w rozmowie, zwykle 3 do 8 zdań, bez markdown, z nazwami propozycji. Zmian w bazie dokonuj tylko na wyraźną prośbę.`;
 try{let msgs=turns.slice(-10);if(msgs[0].role!=="user")msgs=msgs.slice(1);
  const txt=(await claudeLoop(msgs,{system:sys,tools:TOOLS,max_tokens:2500,run:runTool})).replace(/\*\*/g,"").trim();
  out.classList.remove("busy");out.textContent=txt||"…";turns.push({role:"assistant",content:txt||"…"});
  if(speak&&P.TextToSpeech&&txt){P.TextToSpeech.stop().catch(()=>{});P.TextToSpeech.speak({text:txt.slice(0,3500),lang:"pl-PL",rate:1.0}).catch(()=>{})}}
 catch(e){out.classList.remove("busy");out.textContent=(e.status===401?"Klucz API jest nieprawidłowy. ":"")+errTxt(e);turns.pop()}}
$("#askGo").onclick=()=>ask($("#askIn").value);$("#askIn").onkeydown=e=>{if(e.key==="Enter")ask($("#askIn").value)};
function micFor(btn,onText){const R=P.SpeechRecognition;if(!btn||!R)return;btn.hidden=false;
 btn.onclick=async()=>{try{const p=await R.requestPermissions();if(p&&p.speechRecognition&&p.speechRecognition!=="granted")return;btn.classList.add("on");
  const r=await R.start({language:"pl-PL",maxResults:1,prompt:"Słucham…",partialResults:false,popup:true});btn.classList.remove("on");const s=r&&r.matches&&r.matches[0];if(s)onText(s)}catch(e){btn.classList.remove("on")}}}
micFor($("#askMic"),t=>{$("#askIn").value=t;ask(t)});
if(P.TextToSpeech){const b=$("#spk");b.hidden=false;const d=()=>{b.textContent=speak?"Głos włączony":"Głos wyłączony";b.classList.toggle("on",speak)};d();b.onclick=()=>{speak=!speak;localStorage.setItem("ok_spk",speak?"1":"0");d();if(!speak)P.TextToSpeech.stop().catch(()=>{})}}

/* ---- źródła i ustawienia ---- */
$("#nsAdd").onclick=async()=>{const name=$("#nsN").value.trim();if(!name)return;const url=$("#nsU").value.trim();
 await save("sources",null,{name,kind:$("#nsK").value,url,color:COLORS[S.sources.length%COLORS.length]});$("#nsN").value=$("#nsU").value="";toast("Dodano źródło")};
$("#addBtn").onclick=openAddSheet;
const drawKey=()=>{$("#keyState").textContent=AI()?"Klucz zapisany":"Brak klucza"};
$("#keySave").onclick=()=>{const k=$("#apiKey").value.trim();if(k)localStorage.setItem("ok_key",k);$("#apiKey").value="";drawKey();toast("Zapisano")};
$("#ghRepo").value=GH().repo;
$("#ghSave").onclick=()=>{const o=JSON.parse(localStorage.getItem("ok_gh")||"{}");const r=$("#ghRepo").value.trim().replace(/^https?:\/\/github\.com\//,"").replace(/\/$/,""),k=$("#ghTok").value.trim();
 localStorage.setItem("ok_gh",JSON.stringify({repo:r||o.repo||"",tok:k||o.tok||""}));$("#ghTok").value="";toast("Zapisano");sync()};
$("#syncNow").onclick=()=>sync();
$("#ver").textContent="Mapa okazji 1."+BUILD;

/* ---- start ---- */
{let done=false;try{done=localStorage.getItem("ok_reset1")==="1"}catch(e){}
 if(!done){const now=new Date().toISOString();for(const c of Object.keys(COLS))for(const id of Object.keys(DB[c]||{}))DB[c][id]={deleted:true,updated:now};
  try{localStorage.setItem("ok_reset1","1");localStorage.setItem("ok_noseed2","1")}catch(e){}persist();dirty=true;try{localStorage.setItem("ok_dirty","1")}catch(e){}}}
const SEEDED=["pulaski","creotech","gis","omenaa","wb","draba","sobieski","kig","znajomi","wydarzenia"];
derive();renderAll();route();drawKey();drawSync();
let cleaned=false;try{cleaned=localStorage.getItem("ok_noseed2")==="1"}catch(e){}
function dropSeeds(){if(cleaned)return;let n=0;for(const id of SEEDED){const r=DB.sources[id];if(r&&!r.deleted){DB.sources[id]={deleted:true,updated:new Date().toISOString()};n++}}
 cleaned=true;try{localStorage.setItem("ok_noseed2","1")}catch(e){}if(n)changed()}
addEventListener("online",()=>{drawSync();sync(true)});addEventListener("offline",drawSync);
if(P.App){P.App.addListener("resume",()=>sync(true));P.App.addListener("backButton",()=>{if($("#addSheet").classList.contains("on"))closeAddSheet();else if($("#side").classList.contains("on"))closeSheet();else if((location.hash||"#propozycje")!=="#propozycje")location.hash="propozycje";else P.App.minimizeApp?P.App.minimizeApp():P.App.exitApp()})}
sync(true).then(dropSeeds);if(!GH().tok)dropSeeds();setInterval(()=>sync(true),5*60000);
}
