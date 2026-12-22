/* Atlas çekirdeği: DOM yardımcıları, arama, canlı şema motoru, terim makalesi. Bağımlılık yok. */
(()=>{
const NS="http://www.w3.org/2000/svg";
const durgun=matchMedia("(prefers-reduced-motion: reduce)").matches;
const norm=s=>s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i");

/* h("div.sinif#id",{oznitelik},...çocuklar) */
function h(sec,oz,...cocuk){
  const [,ad,rest]=sec.match(/^([\w-]*)(.*)$/);
  const e=document.createElement(ad||"div");
  rest.replace(/([.#])([\w-]+)/g,(_,t,v)=>t==="."?e.classList.add(v):e.id=v);
  if(oz&&(typeof oz!=="object"||oz.nodeType||Array.isArray(oz))){cocuk.unshift(oz);oz=null}
  for(const k in oz||{}){const v=oz[k];if(v==null||v===false)continue;
    if(k.startsWith("on"))e.addEventListener(k.slice(2),v);
    else if(k==="style"&&typeof v==="object")for(const p in v)e.style.setProperty(p,v[p]);
    else e.setAttribute(k,v===true?"":v)}
  cocuk.flat().forEach(c=>c!=null&&e.append(c));
  return e;
}
function s(ad,oz,ebeveyn,metin){
  const e=document.createElementNS(NS,ad);
  for(const k in oz)if(oz[k]!=null)e.setAttribute(k,oz[k]);
  if(metin!=null)e.textContent=metin;
  if(ebeveyn)ebeveyn.append(e);
  return e;
}

/* ---- şema çizimi ---- */
const ok=(g,x,y,yon)=>s("path",{class:"uc",d:`M${x} ${y}l${-9*yon} -4.6v9.2z`},g);

function dizi(d,o){
  const n=d.a.length,kw=o.kw;
  const aw=d.a.map(a=>Math.max(84,a.length*kw*1.06+22));
  const g=[];for(let i=0;i<n-1;i++)g[i]=Math.max(118,(aw[i]+aw[i+1])/2+14);
  d.s.filter(x=>x[0]!==x[1]).sort((a,b)=>Math.abs(a[0]-a[1])-Math.abs(b[0]-b[1])).forEach(([a,b,t])=>{
    const i=Math.min(a,b),j=Math.max(a,b),ger=t.length*kw+34;
    let top=0;for(let k=i;k<j;k++)top+=g[k];
    if(top<ger)for(let k=i;k<j;k++)g[k]+=(ger-top)/(j-i);
  });
  const x=[0];for(let i=1;i<n;i++)x[i]=x[i-1]+g[i-1];
  let sol=-aw[0]/2,sag=x[n-1]+aw[n-1]/2;
  d.s.forEach(([a,b,t])=>{if(a===b){const w=t.length*kw/2+16;sol=Math.min(sol,x[a]-w);sag=Math.max(sag,x[a]+w)}});
  const W=Math.ceil(sag-sol)+8,rh=42,ust=60,H=ust+d.s.length*rh+6;
  x.forEach((v,i)=>x[i]=v-sol+4);
  const svg=s("svg",{viewBox:`0 0 ${W} ${H}`,style:`width:100%;max-width:${W}px;min-width:${Math.round(W*(W>460?.8:.7))}px`});
  d.a.forEach((a,i)=>{
    s("line",{class:"omur",x1:x[i],x2:x[i],y1:34,y2:H},svg);
    s("rect",{class:"aktor",x:x[i]-aw[i]/2,y:3,width:aw[i],height:31,rx:o.r},svg);
    s("text",{class:"aktor-t",x:x[i],y:23,"text-anchor":"middle"},svg,a);
  });
  const adim=d.s.map(([a,b,t,k],i)=>{
    const y=ust+i*rh+14,gr=s("g",{class:"adim k-"+(k||"q")},svg);
    if(a===b){
      const w=t.length*kw+24;
      s("rect",{class:"not",x:x[a]-w/2,y:y-13,width:w,height:27,rx:o.r},gr);
      s("text",{class:"not-t",x:x[a],y:y+5,"text-anchor":"middle"},gr,t);
      return{gr,x1:x[a]-w/2,y1:y,x2:x[a]+w/2,y2:y,anlat:`${d.a[a]}: ${t}`};
    }
    const yon=x[b]>x[a]?1:-1;
    s("line",{class:"ok",x1:x[a]+2*yon,x2:x[b]-8*yon,y1:y+8,y2:y+8},gr);
    ok(gr,x[b]-1.5*yon,y+8,yon);
    s("text",{class:"etk",x:(x[a]+x[b])/2,y:y,"text-anchor":"middle"},gr,t);
    return{gr,x1:x[a],y1:y+8,x2:x[b],y2:y+8,anlat:`${d.a[a]} → ${d.a[b]}: ${t}`};
  });
  return{svg,adim,sure:1050};
}
function yigin(d,o){
  const it=d.l.map(v=>v.split("|")),kw=o.kw;
  const W=Math.ceil(Math.max(400,...it.map(v=>(v[0].length*1.06+(v[1]||"").length)*kw+76))),bh=42,ara=16;
  const H=it.length*(bh+ara)-ara+6;
  const svg=s("svg",{viewBox:`0 0 ${W} ${H}`,style:`width:100%;max-width:${W}px;min-width:${Math.round(W*(W>460?.8:.7))}px`});
  const adim=it.map((v,i)=>{
    const y=3+i*(bh+ara);
    if(i)s("line",{class:"bag",x1:W/2,x2:W/2,y1:y-ara,y2:y},svg);
    const gr=s("g",{class:"adim"},svg);
    s("rect",{class:"kat",x:3,y,width:W-6,height:bh,rx:o.r},gr);
    s("text",{class:"kat-t",x:20,y:y+26},gr,v[0]);
    if(v[1])s("text",{class:"kat-c",x:W-20,y:y+26,"text-anchor":"end"},gr,v[1]);
    return{gr,x1:W/2,x2:W/2,y1:i?y-ara-6:y+4,y2:y+4,anlat:v[1]?`${v[0]}: ${v[1]}`:v[0]};
  });
  return{svg,adim,sure:800};
}
function boru(d,o){
  const ST=d.st||["IF","ID","EX","MEM","WB"],r=d.r.map(v=>({ad:v[0],b:v[1],q:v[2]||ST}));
  const nk=Math.max(...r.map(v=>v.b+v.q.length)),lw=Math.max(...r.map(v=>v.ad.length))*o.kw+16;
  const cw=Math.max(46,Math.max(...r.flatMap(v=>v.q.map(q=>q.length)))*o.kw+14),rh=34,ust=32,W=Math.ceil(lw+nk*cw+4),H=ust+r.length*rh+4;
  const svg=s("svg",{viewBox:`0 0 ${W} ${H}`,style:`width:100%;max-width:${W}px;min-width:${Math.round(W*.8)}px`});
  const adim=[];
  for(let c=0;c<nk;c++){s("text",{x:lw+c*cw+cw/2,y:12,"text-anchor":"middle"},svg,c+1);
    adim.push({gr:s("g",{class:"adim"},svg),x1:lw+Math.max(0,c-1)*cw+cw/2,x2:lw+c*cw+cw/2,y1:22,y2:22,an:[]})}
  r.forEach((v,i)=>{const y=ust+i*rh;s("text",{x:0,y:y+21},svg,v.ad);
    v.q.forEach((q,k)=>{const c=v.b+k,dur=q==="·";
      s("rect",{class:dur?"dur":"huc",x:lw+c*cw+2,y:y+2,width:cw-4,height:rh-5,rx:o.r},adim[c].gr);
      s("text",{class:dur?"":"huc-t",x:lw+c*cw+cw/2,y:y+21,"text-anchor":"middle"},adim[c].gr,dur?"dur":q);
      adim[c].an.push(`${v.ad} ${dur?"bekler":q}`)})});
  adim.forEach((a,c)=>a.anlat=`${c+1}. çevrim: ${a.an.join(", ")}`);
  return{svg,adim,sure:900};
}

/* ---- oynatıcı ---- */
const canli=new Set();let dongu=0;
const goz=new IntersectionObserver(es=>es.forEach(e=>{const p=e.target._sema;if(p){const k=p.kok.firstChild;k.scrollWidth>k.clientWidth+1?k.tabIndex=0:k.removeAttribute("tabindex");p.gor=e.isIntersecting;if(p.gor)uyan()}}),{rootMargin:"40px"});
function uyan(){if(!dongu)dongu=requestAnimationFrame(kare)}
function kare(t){
  let is=false;
  canli.forEach(p=>{if(!p.kok.isConnected){canli.delete(p);goz.unobserve(p.kok);return}if(p.gor&&p.oynat){is=true;p.ilerle(t)}});
  dongu=is?requestAnimationFrame(kare):0;
}
const IK={geri:"M11 1 4 7l7 6zM2 1h2v12H2z",oyna:"M3 1l10 6-10 6z",dur:"M2 1h4v12H2zM8 1h4v12H8z",ileri:"M3 1l7 6-7 6zM10 1h2v12h-2z"};
const ikon=k=>{const v=s("svg",{viewBox:"0 0 14 14","aria-hidden":"true"});s("path",{d:IK[k]},v);return v};

function sema(spec,ayar={}){
  const o={kw:7.25,r:0,...ayar};
  const c=spec.k==="stack"?yigin(spec,o):spec.k==="pipe"?boru(spec,o):dizi(spec,o);
  c.svg.setAttribute("role","img");
  c.svg.setAttribute("aria-label","Şema. "+c.adim.map(a=>a.anlat).join(". "));
  const j=o.jeton?o.jeton(c.svg,s):s("circle",{r:6},c.svg);
  j.classList.add("jeton");
  const cik=h("output"),bO=h("button",{type:"button"});
  const kok=h("div.sema",h("div.sema-kaydir",c.svg),
    h("div.sema-kol",h("button",{type:"button","aria-label":"Önceki adım",onclick:()=>elle(-1)},ikon("geri")),bO,
      h("button",{type:"button","aria-label":"Sonraki adım",onclick:()=>elle(1)},ikon("ileri")),cik));
  const p={kok,gor:false,oynat:!durgun,i:0,t0:0};
  const yer=(a,e)=>{const x=a.x1+(a.x2-a.x1)*e,y=a.y1+(a.y2-a.y1)*e;
    j.setAttribute("transform",`translate(${x} ${y})`+(a.x2<a.x1?" scale(-1 1)":""))};
  const goster=()=>{c.adim.forEach((a,i)=>{a.gr.classList.toggle("simdi",i===p.i);a.gr.classList.toggle("gecti",i<p.i)});
    cik.textContent=`${p.i+1}/${c.adim.length}  ${c.adim[p.i].anlat}`};
  const dugme=()=>{bO.replaceChildren(ikon(p.oynat?"dur":"oyna"));bO.setAttribute("aria-label",p.oynat?"Duraklat":"Oynat")};
  const elle=y=>{p.oynat=false;dugme();p.i=(p.i+y+c.adim.length)%c.adim.length;goster();yer(c.adim[p.i],1)};
  bO.onclick=()=>{p.oynat=!p.oynat;p.t0=0;dugme();uyan()};
  p.ilerle=t=>{
    if(!p.t0)p.t0=t;
    const son=p.i===c.adim.length-1,g=t-p.t0,e=Math.min(1,g/(c.sure*.62));
    yer(c.adim[p.i],1-Math.pow(1-e,3));
    if(g>c.sure+(son?1400:0)){p.t0=t;p.i=son?0:p.i+1;goster()}
  };
  kok.classList.add("oynuyor");dugme();goster();yer(c.adim[0],durgun?1:0);
  kok._sema=p;canli.add(p);goz.observe(kok);
  return kok;
}

/* Ok türlerinin açıklaması; her atlasta giriş şemasının altında bir kez durur */
const anahtar=(q,r,e)=>h("ul.sema-anahtar",{"aria-label":"Şemalardaki oklar"},[["q",q],["r",r],["e",e]].map(([k,t])=>{
  const v=s("svg",{viewBox:"0 0 40 12","aria-hidden":"true"}),g=s("g",{class:"k-"+k},v);s("line",{class:"ok",x1:0,x2:32,y1:6,y2:6},g);ok(g,39,6,1);return h("li",v,t)}));

/* `kod` işaretlerini <code> yapar */
const metin=t=>t.split(/(`[^`]+`)/).map(p=>/^`.+`$/.test(p)?h("code",p.slice(1,-1)):p);

/* Terim makalesi. Parçalar hep aynı; yerleşim atlasın CSS'inde. */
function terim(t,ayar={}){
  const b=ayar.baslik||"h3";
  return h("article.terim",{id:ayar.idsiz?null:t.id,"data-c":t.c},
    h("header.t-bas",h("span.t-kod",t.a),h(b+".t-ad",{lang:/^[\x00-\x7f]+$/.test(t.f)?"en":null},t.f),h("p.t-tr",t.tr),h("span.t-tur",t.y)),
    h("p.t-oz",metin(t.o)),
    h("div.t-nasil",h("h4",ayar.nasil||"Nasıl çalışır"),h("p",metin(t.h))),
    h("dl.t-tek",t.t.map(([k,v])=>h("div",h("dt",k),h("dd",metin(v))))),
    h("figure.t-sema",sema(t.d,ayar.sema),h("figcaption",metin(t.cap||""))),
    t.x?h("figure.t-ornek",h("figcaption",t.x[0]),h("pre.ornek",{tabindex:0},h("code",t.x[1]))):null);
}
const dizge=t=>norm([t.a,t.f,t.tr,t.o,t.h,t.y,...t.t.flat(),t.x?t.x.join(" "):""].join(" "));
/* Arama puanı: 0 = eşleşme yok. Ad eşleşmesi gövde eşleşmesinden önce gelir. */
function puan(t,q){
  if(!q)return 1;
  const a=norm(t.a),f=norm(t.f+" "+t.tr);
  if(a===q)return 9;if(a.startsWith(q))return 7;if(a.includes(q))return 6;if(f.includes(q))return 4;
  t._d=t._d||dizge(t);return t._d.includes(q)?2:0;
}
window.Atlas={h,s,norm,sema,anahtar,terim,puan,metin,durgun};
})();
