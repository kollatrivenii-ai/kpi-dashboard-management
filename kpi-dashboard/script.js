const SAMPLE=[
{id:1,name:"Monthly Revenue",cat:"Sales",unit:"$k",target:500,actual:540,hist:[410,440,480,540],low:false},
{id:2,name:"New Customers",cat:"Sales",unit:"",target:120,actual:96,hist:[80,88,92,96],low:false},
{id:3,name:"Customer Satisfaction",cat:"Support",unit:"%",target:92,actual:85,hist:[88,86,84,85],low:false},
{id:4,name:"Avg Response Time",cat:"Support",unit:"hrs",target:4,actual:5.2,hist:[7,6.4,5.8,5.2],low:true},
{id:5,name:"Employee Turnover",cat:"HR",unit:"%",target:8,actual:6.5,hist:[9,8,7,6.5],low:true},
{id:6,name:"Operating Margin",cat:"Finance",unit:"%",target:25,actual:15,hist:[22,20,18,15],low:false}
];
let kpis=load(),editId=null;
function load(){try{const s=localStorage.getItem("kpis");if(s)return JSON.parse(s)}catch(e){}return JSON.parse(JSON.stringify(SAMPLE))}
function save(){try{localStorage.setItem("kpis",JSON.stringify(kpis))}catch(e){}}
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pct=k=>{const r=k.low?(k.actual>0?k.target/k.actual:2):(k.target?k.actual/k.target:0);return Math.round(r*100)};
const status=k=>{const p=pct(k);return p>=100?"good":p>=80?"warn":"bad"};
const label={good:"On track",warn:"At risk",bad:"Off track"};
const color=s=>`var(--${s})`;

function spark(h){if(!h||h.length<2)return"–";const w=70,hh=22,mn=Math.min(...h),mx=Math.max(...h),r=mx-mn||1;
 const pts=h.map((v,i)=>`${(i/(h.length-1))*w},${hh-2-((v-mn)/r)*(hh-4)}`).join(" ");
 return `<svg width="${w}" height="${hh}"><polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="2"/></svg>`}

function filtered(){const q=$("q").value.toLowerCase(),c=$("catFilter").value,s=$("statusFilter").value;
 return kpis.filter(k=>(!q||k.name.toLowerCase().includes(q))&&(!c||k.cat===c)&&(!s||status(k)===s))}

function render(){
 // category filter
 const cur=$("catFilter").value,cats=[...new Set(kpis.map(k=>k.cat))].sort();
 $("catFilter").innerHTML='<option value="">All categories</option>'+cats.map(c=>`<option ${c===cur?"selected":""}>${esc(c)}</option>`).join("");
 // cards
 const cnt={good:0,warn:0,bad:0};kpis.forEach(k=>cnt[status(k)]++);
 const avg=kpis.length?Math.round(kpis.reduce((a,k)=>a+Math.min(pct(k),150),0)/kpis.length):0;
 $("cards").innerHTML=[["Total KPIs",kpis.length,""],["On track",cnt.good,"good"],["At risk",cnt.warn,"warn"],["Off track",cnt.bad,"bad"],["Avg achievement",avg+"%",""]]
  .map(([l,v,c])=>`<div class="card stat"><b style="${c?"color:"+color(c):""}">${v}</b><span>${l}</span></div>`).join("");
 // table
 const list=filtered();
 $("tbody").innerHTML=list.length?list.map(k=>{const s=status(k),p=pct(k);return `<tr>
  <td><b>${esc(k.name)}</b>${k.low?' <span class="sub">(lower is better)</span>':""}</td><td>${esc(k.cat)}</td>
  <td>${k.actual}${esc(k.unit)}</td><td>${k.target}${esc(k.unit)}</td>
  <td><div style="display:flex;gap:8px;align-items:center"><div class="bar"><i style="width:${Math.min(p,100)}%;background:${color(s)}"></i></div>${p}%</div></td>
  <td>${spark(k.hist)}</td><td><span class="pill ${s}">${label[s]}</span></td>
  <td><button class="ghost sm" data-e="${k.id}">Edit</button> <button class="ghost sm" data-d="${k.id}">Delete</button></td></tr>`}).join(""):`<tr><td colspan="8" class="empty">No KPIs found.</td></tr>`;
 // bar chart
 const W=Math.max(480,kpis.length*80),H=240,base=200,max=Math.max(150,...kpis.map(k=>Math.min(pct(k),200)));
 let g=`<svg width="${W}" height="${H}" role="img" aria-label="Achievement by KPI">`;
 const y100=base-(100/max)*170;
 g+=`<line x1="30" x2="${W}" y1="${y100}" y2="${y100}" stroke="var(--muted)" stroke-dasharray="4 4"/><text x="0" y="${y100+4}">100%</text>`;
 kpis.forEach((k,i)=>{const p=Math.min(pct(k),200),h=(p/max)*170,x=40+i*((W-50)/kpis.length),bw=Math.min(40,(W-50)/kpis.length-14);
  g+=`<rect x="${x}" y="${base-h}" width="${bw}" height="${h}" rx="4" fill="${color(status(k))}"/><text x="${x+bw/2}" y="${base-h-5}" text-anchor="middle">${pct(k)}%</text>
  <text x="${x+bw/2}" y="${base+16}" text-anchor="middle">${esc(k.name.length>11?k.name.slice(0,10)+"…":k.name)}</text>`});
 $("chart").innerHTML=kpis.length?g+"</svg>":'<div class="empty">Add a KPI to see the chart.</div>';
 // donut
 const tot=kpis.length||1,R=52,C=2*Math.PI*R;let off=0,d=`<svg width="100%" height="150" viewBox="0 0 330 150"><g transform="translate(75,75) rotate(-90)">`;
 ["good","warn","bad"].forEach(s=>{const len=(cnt[s]/tot)*C;if(len)d+=`<circle r="${R}" fill="none" stroke="${color(s)}" stroke-width="22" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}"/>`;off+=len});
 d+=`</g><text x="75" y="80" text-anchor="middle" style="font-size:20px;fill:var(--text);font-weight:700">${kpis.length}</text>`;
 ["good","warn","bad"].forEach((s,i)=>{d+=`<rect x="160" y="${40+i*26}" width="12" height="12" rx="3" fill="${color(s)}"/><text x="180" y="${51+i*26}" style="fill:var(--text);font-size:13px">${label[s]}: ${cnt[s]}</text>`});
 $("donut").innerHTML=d+"</svg>";
}

function openForm(k){editId=k?k.id:null;$("formTitle").textContent=k?"Edit KPI":"Add KPI";
 $("f_name").value=k?k.name:"";$("f_cat").value=k?k.cat:"";$("f_unit").value=k?k.unit:"";
 $("f_target").value=k?k.target:"";$("f_actual").value=k?k.actual:"";$("f_hist").value=k?(k.hist||[]).join(","):"";$("f_low").checked=k?k.low:false;
 $("formcard").style.display="block";$("f_name").focus();window.scrollTo({top:0,behavior:"smooth"})}

$("addBtn").onclick=()=>openForm();
$("cancel").onclick=()=>$("formcard").style.display="none";
$("form").onsubmit=e=>{e.preventDefault();
 const hist=$("f_hist").value.split(",").map(s=>parseFloat(s)).filter(n=>!isNaN(n));
 const o={name:$("f_name").value.trim(),cat:$("f_cat").value.trim(),unit:$("f_unit").value.trim(),target:+$("f_target").value,actual:+$("f_actual").value,hist,low:$("f_low").checked};
 if(editId){kpis=kpis.map(k=>k.id===editId?{...k,...o}:k)}else{o.id=Date.now();kpis.push(o)}
 save();$("formcard").style.display="none";render()};

let pendingDel=null;
$("tbody").onclick=e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.e)openForm(kpis.find(k=>k.id==b.dataset.e));
 if(b.dataset.d){ // in-page two-step confirm
  if(pendingDel===b.dataset.d){kpis=kpis.filter(k=>k.id!=pendingDel);pendingDel=null;save();render()}
  else{pendingDel=b.dataset.d;b.textContent="Confirm?";b.classList.add("danger");setTimeout(()=>{pendingDel=null;render()},3000)}}};
["q","catFilter","statusFilter"].forEach(id=>$(id).oninput=render);
$("reset").onclick=()=>{kpis=JSON.parse(JSON.stringify(SAMPLE));save();render()};
$("theme").onclick=()=>{const r=document.documentElement,dark=getComputedStyle(r).colorScheme==="dark";r.setAttribute("data-theme",dark?"light":"dark")};
render();
