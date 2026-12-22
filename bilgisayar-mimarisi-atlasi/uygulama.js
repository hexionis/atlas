(()=>{
const {h,norm,sema,terim,puan,durgun}=Atlas,$=i=>document.getElementById(i);
/* maske katmanları: Mead & Conway renkleri */
const KAT={temel:["#ffd21f","nwell"],cekirdek:["#ff3b4e","poly"],isa:["#e8e9ee","pad"],boru:["#2fdc5c","diffusion"],bellek:["#3f7bff","metal 1"],sanal:["#c04dff","metal 2"],gc:["#ff8a1f","contact"],cok:["#19d3e6","metal 3"],olcum:["#ff5fb0","probe"]};
const zar=$("zar"),lev=$("levha"),hucre={};
const tuval=h("canvas",{"aria-hidden":"true"});zar.append(tuval);
const karma=t=>[...t].reduce((a,c)=>(a*31+c.codePointAt(0))>>>0,7);
const TAB=[["gecikmeler","Erişim süreleri","olcum"],["karsilastirma","ISA tablosu","isa"]];
CATS.forEach(c=>{
  const b=h("section.blok",{"data-c":c.id,style:{"--k":KAT[c.id][0],"grid-area":c.id}},h("h2",c.n));
  const ic=h("div.hucreler");b.append(ic);
  const ek=(id,ad,tr,tablo)=>{const a=h("a.hucre"+(tablo?".tab":""),{href:"#"+id,title:tr,style:{"flex-grow":Math.max(4,ad.length)+karma(id)%6}},h("span",ad));hucre[id]=a;ic.append(a)};
  T.filter(t=>t.c===c.id).forEach(t=>ek(t.id,t.a,t.tr));
  TAB.filter(x=>x[2]===c.id).forEach(x=>ek(x[0],x[1],"Tablo",true));
  zar.append(b);
});
const sira=T.map(t=>t.id);
const SEMA={r:0,kw:7.6,jeton:(v,s)=>{const g=s("g",{},v);s("rect",{x:-7,y:-7,width:14,height:14},g);s("path",{d:"M-7-7 7 7M7-7-7 7",stroke:"#fff","stroke-width":1.5},g);return g}};

let secili="";
function ac(id,odak){
  const t=T.find(x=>x.id===id),tb=TAB.find(x=>x[0]===id),c=t?t.c:tb?tb[2]:CATS.some(k=>k.id===id)?id:null;
  Object.values(hucre).forEach(a=>a.removeAttribute("aria-current"));
  secili=t||tb?id:"";
  lev.style.setProperty("--k",c?KAT[c][0]:"#ffd21f");lev.replaceChildren();
  if(t||tb){
    hucre[id].setAttribute("aria-current","true");
    const i=sira.indexOf(id),k=CATS.find(k=>k.id===c);
    lev.append(h("div.l-ust",h("a",{href:"#"+c},k.n),h("a.kapat",{href:"#","aria-label":"Yongaya dön"},"kapat")));
    if(t){lev.append(terim(t,{baslik:"h2",idsiz:true,sema:SEMA}));
      const o=T[i-1],n=T[i+1];
      lev.append(h("nav.komsu",{"aria-label":"Sıradaki hücreler"},o?h("a",{href:"#"+o.id},"← "+o.a):h("span"),n?h("a",{href:"#"+n.id},n.a+" →"):h("span")));
    }else lev.append($("t-"+id).content.cloneNode(true));
    if(id==="gecikmeler")log();
    document.title=(t?t.a:tb[1])+" · Bilgisayar Mimarisi Atlası";
  }else if(c){
    const k=CATS.find(k=>k.id===c);
    lev.append(h("div.l-ust",h("a.kapat",{href:"#"},"kapat")),h("h2",k.n),h("p.t-oz",k.i),
      h("ul.liste",T.filter(t=>t.c===c).map(t=>h("li",h("a",{href:"#"+t.id},h("b",t.a),h("span",t.o))))));
    document.title=k.n+" · Bilgisayar Mimarisi Atlası";
  }else{
    lev.append($("t-giris").content.cloneNode(true));
    $("g-sema").append(sema({k:"stack",l:["C kodu|x = a + b;","Derleyici|lw · lw · add · sw","Getir ve çöz|PC → komut → opcode, yazmaçlar","Yürüt|ALU: a + b","Bellek|L1 → L2 → L3 → DRAM","Geri yaz|sonuç → yazmaç"]},SEMA),Atlas.anahtar("istek, komut","yanıt, sonuç","olay, kesme, sinyal"));
    document.title="Bilgisayar Mimarisi Atlası";
  }
  lev.scrollTop=0;
  if(odak){
    lev.focus({preventScroll:true});
    if(innerWidth<=960)lev.scrollIntoView({behavior:"smooth"});
    darbe(c);
  }
}
function log(){
  /* ns cinsinden orta değerler; ölçek 0,1 ns → 10 ms (8 on kat) */
  const V=[["Yazmaç",.25,"0,3 ns"],["L1",1,"1 ns"],["L2",3.5,"3–4 ns"],["L3",15,"10–20 ns"],["DRAM",85,"70–100 ns"],["NVMe SSD",6e4,"20–100 µs"],["Sabit disk",7.5e6,"5–10 ms"]];
  $("g-log").append(...V.map(([a,n,t])=>h("div.lg",h("span",a),h("i",{style:{"--w":(Math.log10(n)+1)/8}}),h("b",t))));
}
addEventListener("hashchange",()=>ac(decodeURIComponent(location.hash.slice(1)),true));

/* ---- veri yolları: bloklar arasındaki kanallarda akan darbeler ---- */
const cx=tuval.getContext("2d");let teller=[],kutu={},dar=[],W=0,H=0;
function ciz(){
  const r=zar.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;
  tuval.width=W*d;tuval.height=H*d;cx.setTransform(d,0,0,d,0,0);
  zar.querySelectorAll(".blok").forEach(b=>{const q=b.getBoundingClientRect();kutu[b.dataset.c]={x:q.left-r.left,y:q.top-r.top,w:q.width,h:q.height}});
  const L=[["cekirdek","boru",7],["cekirdek","bellek",9],["cekirdek","sanal",5],["temel","cekirdek",5],["isa","boru",4],["isa","temel",5],["bellek","sanal",6],["sanal","gc",4],["cok","gc",6],["cok","cekirdek",6],["olcum","cok",3],["olcum","boru",2],["temel","bellek",3]];
  teller=[];
  L.forEach(([a,b,n])=>{const A=kutu[a],B=kutu[b];if(!A||!B)return;
    const ox=[Math.max(A.x,B.x),Math.min(A.x+A.w,B.x+B.w)],oy=[Math.max(A.y,B.y),Math.min(A.y+A.h,B.y+B.h)];
    for(let i=0;i<n;i++){const f=(i+1)/(n+1);
      if(ox[1]-ox[0]>20){const x=Math.round(ox[0]+(ox[1]-ox[0])*(.2+.6*f)),t=A.y<B.y;teller.push({a,b,p:t?[x,A.y+A.h,x,B.y]:[x,A.y,x,B.y+B.h],k:KAT[a][0]})}
      else if(oy[1]-oy[0]>20){const y=Math.round(oy[0]+(oy[1]-oy[0])*(.2+.6*f)),t=A.x<B.x;teller.push({a,b,p:t?[A.x+A.w,y,B.x,y]:[A.x,y,B.x+B.w,y],k:KAT[a][0]})}}});
  boya(0);
}
function boya(t){
  cx.clearRect(0,0,W,H);
  teller.forEach(w=>{cx.strokeStyle=w.k+"88";cx.lineWidth=2;cx.beginPath();cx.moveTo(w.p[0],w.p[1]);cx.lineTo(w.p[2],w.p[3]);cx.stroke()});
  dar=dar.filter(d=>t-d.t<520);
  dar.forEach(d=>{const e=Math.max(0,(t-d.t)/520),[x1,y1,x2,y2]=d.w.p,u=d.g?1-e:e;cx.fillStyle="#fff";cx.fillRect(x1+(x2-x1)*u-3,y1+(y2-y1)*u-3,6,6)});
}
let calis=0,sonD=0;
function kare(t){
  if(t-sonD>160&&!document.hidden){sonD=t;const w=teller[Math.trunc(Math.random()*teller.length)];if(w)dar.push({w,t,g:Math.random()<.4})}
  boya(t);if(calis)requestAnimationFrame(kare);
}
function darbe(c){if(durgun)return;const n=performance.now();teller.filter(w=>w.a===c||w.b===c).forEach((w,i)=>{for(let k=0;k<3;k++)dar.push({w,t:n+k*160+i*20,g:w.b===c})})}
new ResizeObserver(ciz).observe(zar);
if(!durgun)new IntersectionObserver(e=>{const g=e[0].isIntersecting;if(g&&!calis){calis=1;requestAnimationFrame(kare)}else if(!g)calis=0}).observe(zar);

/* imleç koordinatı, yerleşim aracındaki gibi */
const kn=$("konum");
zar.addEventListener("pointermove",e=>{const r=zar.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  const b=e.target.closest(".blok");
  kn.textContent=`${b?KAT[b.dataset.c][1]:"kanal"}  X ${Math.trunc(x*8.4)}  Y ${Math.trunc(y*8.4)} µm`});

const q=$("q");
q.addEventListener("input",()=>{
  const v=norm(q.value.trim());let en=[0];
  T.forEach(t=>{const p=puan(t,v);hucre[t.id].classList.toggle("sonuk",!p);if(p>en[0])en=[p,t.id]});
  TAB.forEach(x=>hucre[x[0]].classList.toggle("sonuk",!!v&&!norm(x[1]).includes(v)));
  q.dataset.en=v?en[1]||"":"";
  q.setCustomValidity("");kn.textContent=v&&!en[1]?"Eşleşen hücre yok":v?"Enter: "+T.find(t=>t.id===en[1]).a:"";
});
q.addEventListener("keydown",e=>{if(e.key==="Enter"&&q.dataset.en)location.hash=q.dataset.en;if(e.key==="Escape"){q.value="";q.dispatchEvent(new Event("input"))}});
document.addEventListener("keydown",e=>{
  if(/INPUT|PRE/.test(e.target.tagName)||e.metaKey||e.ctrlKey||e.altKey||!secili)return;
  const i=sira.indexOf(secili);if(i<0)return;
  if(e.key==="ArrowRight"&&sira[i+1])location.hash=sira[i+1];
  if(e.key==="ArrowLeft"&&i)location.hash=sira[i-1];
});
ac(decodeURIComponent(location.hash.slice(1)));
})();
