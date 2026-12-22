(()=>{
const {h,s,norm,sema,terim,puan,durgun}=Atlas;
const RENK={temel:["#f2f4f7","#10131a"],ag:["#3d95ee","#06101c"],stil:["#ff5145","#1c0402"],veri:["#ffcf00","#10131a"],auth:["#22b573","#04140b"],ai:["#ee55b0","#1a0511"],sistem:["#f07d1a","#10131a"],arac:["#4db8e0","#10131a"]};
/* Hat güzergâhları: elle çizildi. d = yol, ilk/adim/y = durakların dizilişi */
const YOL={
  ai:{d:"M260 150H1530",x:372,dx:113,y:150},
  arac:{d:"M260 300H866",x:360,dx:82,y:300},
  auth:{d:"M1012 450L1162 300H1530",x:1196,dx:58,y:300},
  stil:{d:"M260 450H1530",x:340,dx:96,y:450},
  ag:{d:"M340 450L490 600H856",x:520,dx:62,y:600},
  veri:{d:"M916 450V750",dik:true,x:916,y:555,dy:90},
  sistem:{d:"M260 750H1330",x:400,dx:150,y:750},
  temel:{d:"M260 150V750",dik:true,x:260,sira:{sdk:150,api:450,abi:750}}
};
const kod=(c,cls="")=>{const i=CATS.findIndex(k=>k.id===c)+1;return h("span.hat"+cls,{style:{"--r":RENK[c][0],"--y":RENK[c][1]}},"M"+i)};

/* ---- ağ haritası ---- */
const svg=s("svg",{viewBox:"60 30 1540 760",role:"group","aria-label":"Sekiz hatlı metro haritası"});
const yollar={};
for(const c of ["ai","arac","auth","stil","ag","veri","sistem","temel"]){
  const g=s("g",{class:"h-hat","data-c":c},svg);
  yollar[c]=s("path",{d:YOL[c].d,class:"h-yol",stroke:RENK[c][0]},g);
}
const duraklar=s("g",{},svg);
CATS.forEach(c=>{
  const Y=YOL[c.id],ts=T.filter(t=>t.c===c.id);
  ts.forEach((t,i)=>{
    const x=Y.dik?Y.x:Y.x+i*Y.dx,y=Y.sira?Y.sira[t.id]??(150+i*300):Y.dik?Y.y+i*Y.dy:Y.y;
    const a=s("a",{href:"#"+t.id,class:"h-dur","data-c":c.id,"aria-label":`${t.a}, ${t.tr}`},duraklar);
    s("rect",{x:x-(Y.dik?10:22),y:y-(Y.dik?20:26),width:Y.dik?150:44,height:44,fill:"transparent"},a);
    const aktarma=c.id==="temel"||(c.id==="stil"&&[340,1012,916].includes(x));
    s("circle",{cx:x,cy:y,r:aktarma?12:7.5,class:aktarma?"h-akt":"h-nok",stroke:aktarma?"#f2f4f7":RENK[c.id][0]},a);
    if(c.id==="temel")s("text",{x:x-24,y:y+7,"text-anchor":"end",class:"h-ad buyuk"},a,t.a);
    else if(Y.dik)s("text",{x:x+20,y:y+5,class:"h-ad"},a,t.a);
    else if(t.id==="webhook")s("text",{x:x+8,y:y+28,class:"h-ad"},a,t.a);
    else s("text",{x:x+3,y:y-16,class:"h-ad",transform:`rotate(-38 ${x+3} ${y-16})`},a,t.a);
  });
});
/* hat uçları */
[["ai",1530,150],["auth",1530,300],["stil",1530,450],["sistem",1330,750],["arac",866,300],["ag",856,600]].forEach(([c,x,y])=>{
  const a=s("a",{href:"#"+c,class:"h-uc","aria-label":CATS.find(k=>k.id===c).n},svg);
  s("rect",{x:x-4,y:y-17,width:44,height:34,fill:RENK[c][0]},a);
  s("text",{x:x+18,y:y+6,"text-anchor":"middle",fill:RENK[c][1]},a,"M"+(CATS.findIndex(k=>k.id===c)+1));
});
/* trenler */
const tren=Object.keys(yollar).map((c,i)=>{
  return{p:yollar[c],e:s("rect",{x:-15,y:-5,width:30,height:10,rx:3,class:"h-tren"},svg),f:i*.137,h:c==="temel"||c==="veri"?.05:.028};
});
document.getElementById("harita").append(svg,
  h("nav.anahtar",{"aria-label":"Hatlar"},CATS.map(c=>h("a",{href:"#"+c.id,onmouseenter:()=>vurgu(c.id),onmouseleave:()=>vurgu(),onfocus:()=>vurgu(c.id),onblur:()=>vurgu()},kod(c.id),c.n))));
function vurgu(c){svg.classList.toggle("secili",!!c);svg.querySelectorAll("[data-c]").forEach(e=>e.classList.toggle("parla",e.dataset.c===c))}
if(!durgun){
  let gor=true;new IntersectionObserver(e=>{gor=e[0].isIntersecting;if(gor)requestAnimationFrame(git)}).observe(svg);
  tren.forEach(t=>t.L=t.p.getTotalLength());
  function git(z){
    tren.forEach(t=>{
      const u=(z/1000*t.h+t.f)%2,k=u<1?u:2-u,a=t.p.getPointAtLength(k*t.L),b=t.p.getPointAtLength(Math.min(t.L,k*t.L+2)),c=k>.995?t.p.getPointAtLength(t.L-3):a;
      const ac=k>.995?Math.atan2(a.y-c.y,a.x-c.x):Math.atan2(b.y-a.y,b.x-a.x);
      t.e.setAttribute("transform",`translate(${a.x} ${a.y}) rotate(${ac*57.296})`)});
    if(gor)requestAnimationFrame(git);
  }
  requestAnimationFrame(git);
}else tren.forEach(t=>t.e.remove());

/* ---- hatlar ve duraklar ---- */
const jeton=(v,s)=>{const g=s("g",{},v);s("rect",{x:-14,y:-7,width:28,height:14,rx:3},g);s("path",{d:"M-10-3h6v4h-6zM-1-3h6v4h-6z",fill:"#fff"},g);return g};
document.getElementById("yigin").append(sema({k:"stack",l:["Senin kodun|client.messages.create()","SDK|JSON gövde + API anahtarı","Web API (REST)|POST /v1/messages","HTTP/2|başlık + veri çerçeveleri","TLS 1.3|şifreleme","TCP / QUIC|güvenilir taşıma","IP · DNS · CDN|adresleme ve yönlendirme"]},{jeton}));
document.getElementById("yigin").append(Atlas.anahtar("istek, çağrı","yanıt, sonuç","olay, akış, bildirim"));
const kok=document.getElementById("hatlar");
CATS.forEach(c=>{
  const ts=T.filter(t=>t.c===c.id);
  kok.append(h("section.hatlik",{id:c.id,style:{"--r":RENK[c.id][0],"--y":RENK[c.id][1]}},
    h("header.hat-bas",kod(c.id,".dev"),h("div",h("h2",c.n),h("p",c.i))),
    ts.map(t=>terim(t,{sema:{jeton,r:0}}))));
});

/* ---- üstteki durak göstergesi ---- */
const gost=document.getElementById("durak"),hepsi=[...document.querySelectorAll(".terim")];
let son;
function izle(){
  const cz=innerHeight*.4;let k=-1;
  for(let i=0;i<hepsi.length;i++){if(hepsi[i].getBoundingClientRect().top<cz)k=i;else break}
  const sonra=k>=0&&hepsi[k].getBoundingClientRect().bottom<0?-1:k;
  if(sonra===son)return;son=sonra;
  if(sonra<0){gost.replaceChildren();return}
  const t=T.find(x=>x.id===hepsi[sonra].id),n=hepsi[sonra+1]&&T.find(x=>x.id===hepsi[sonra+1].id);
  gost.replaceChildren(kod(t.c),h("b",t.a),n?h("span","sonraki durak "+n.a):h("span","son durak"));
}
addEventListener("scroll",()=>requestAnimationFrame(izle),{passive:true});izle();

/* ---- arama ---- */
const q=document.getElementById("q"),so=document.getElementById("sonuc");
q.addEventListener("input",()=>{
  const v=norm(q.value.trim());so.hidden=!v;if(!v)return;
  const r=T.map(t=>[puan(t,v),t]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,9);
  so.replaceChildren(...(r.length?r.map(([,t])=>h("li",h("a",{href:"#"+t.id,onclick:()=>{so.hidden=true}},kod(t.c),h("b",t.a),h("span",t.tr)))):[h("li.yok","Bu ada uyan durak yok. Kısaltma, tam ad ya da Türkçe karşılık dene.")]));
});
q.addEventListener("keydown",e=>{if(e.key==="Enter")so.querySelector("a")?.click();if(e.key==="Escape"){so.hidden=true;q.blur()}if(e.key==="ArrowDown"){e.preventDefault();so.querySelector("a")?.focus()}});
so.addEventListener("keydown",e=>{const l=e.target.closest("li");if(e.key==="ArrowDown"){e.preventDefault();l?.nextSibling?.firstChild.focus()}if(e.key==="ArrowUp"){e.preventDefault();(l?.previousSibling?.firstChild||q).focus()}if(e.key==="Escape"){so.hidden=true;q.focus()}});
document.addEventListener("click",e=>{if(!e.target.closest(".ara"))so.hidden=true});
if(location.hash)document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
})();
