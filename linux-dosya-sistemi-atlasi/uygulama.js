(()=>{
const {h,s,norm,sema,terim,puan,durgun}=Atlas,$=i=>document.getElementById(i);
const SEMA={r:3,kw:7.5,jeton:(v,s)=>s("path",{d:"M-9 0a9 9 0 0 1 18 0zM-9 2h18v4h-18z"},v)};
const OZEL=[["giris","Giriş"],["karsilastirma","Dosya sistemleri"],["secenekler","Bağlama seçenekleri"]];
/* izler dıştan içe: her kategori bir halka */
const IZ=CATS.map(c=>({c,t:T.filter(t=>t.c===c.id).map(t=>[t.id,t.a])}));
const R0=492,KAL=34,rI=i=>R0-i*KAL;
const svg=s("svg",{viewBox:"0 0 1060 1060",role:"group","aria-label":"Disk: her halka bir konu, her dilim bir kavram"});
const tab=s("g",{class:"tabak"},svg);
s("circle",{r:R0+10,class:"zemin"},tab);
const M=530,dilim={},defs=s("defs",{},svg);
const P=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
function yay(r1,r2,a,b){const [x1,y1]=P(r1,a),[x2,y2]=P(r1,b),[x3,y3]=P(r2,b),[x4,y4]=P(r2,a),L=b-a>Math.PI?1:0;return`M${x1} ${y1}A${r1} ${r1} 0 ${L} 1 ${x2} ${y2}L${x3} ${y3}A${r2} ${r2} 0 ${L} 0 ${x4} ${y4}z`}
const karma=t=>[...t].reduce((a,c)=>(a*33+c.charCodeAt(0))>>>0,5);
function halka(kay,i,liste,kat){
  const r=rI(i),pay=liste.map(([,a])=>a.length+5),top=pay.reduce((x,y)=>x+y),bas=i*.61;let a=bas;
  liste.forEach(([id,ad],k)=>{
    const g=pay[k]/top*Math.PI*2,b=a+g,bos=2.2/r;
    const e=s("a",{href:"#"+id,"aria-label":`${ad}, ${kat}`,class:"dilim","data-t":karma(id)%4},tab);
    s("path",{d:yay(r-1.5,r-KAL+1.5,a+bos,b-bos)},e);
    const rm=r-KAL/2-4.500,sigar=Math.floor(g*rm/8.1);
    if(sigar>=3){const pid="y-"+id,[x1,y1]=P(rm,a+bos),[x2,y2]=P(rm,b-bos);
      s("path",{id:pid,d:`M${x1} ${y1}A${rm} ${rm} 0 ${g>Math.PI?1:0} 1 ${x2} ${y2}`},defs);
      const t=s("text",{},e),tp=s("textPath",{href:"#"+pid,startOffset:"50%","text-anchor":"middle"},t);
      tp.textContent=ad.length>sigar?ad.slice(0,sigar-1)+"…":ad}
    dilim[id]={e,r:r-KAL/2,a:b-Math.min(.09,g*.2),ad,kat};a=b;
  });
}
IZ.forEach((z,i)=>halka(z,i,z.t,z.c.n));
halka(null,CATS.length,OZEL,"Süper blok");
s("circle",{r:rI(CATS.length+1)-3,class:"gobek"},svg).setAttribute("transform",`translate(${M} ${M})`);
const goT=s("text",{"text-anchor":"middle",class:"gob-ad"},svg);
let gobek="";
function yazGobek(m){const l=[];(m||gobek).split(" ").forEach(k=>{const n=l.length-1;if(n>=0&&(l[n]+" "+k).length<12)l[n]+=" "+k;else l.push(k)});
  goT.replaceChildren();l.forEach((k,i)=>s("tspan",{x:M,y:M+8+(i-(l.length-1)/2)*25},goT,k))}
/* kol: pivot sağ altta */
const PV=[M+480,M+480],D=Math.hypot(480,480),L=610;
const kol=s("g",{class:"kol"},svg);
s("path",{d:`M0 -26L${L-60} -7L${L-10} -9L${L+4} 0L${L-10} 9L${L-60} 7L0 26z`},kol);
s("circle",{r:44},kol);s("circle",{r:14,class:"vida"},kol);
s("rect",{x:L-20,y:-11,width:26,height:22,class:"kafa"},kol);
$("disk").append(svg);

function kolAci(r){const b=Math.acos((D*D+L*L-r*r)/(2*D*L));return Math.atan2(M-PV[1],M-PV[0])+b}
function ucAci(k){const x=PV[0]+L*Math.cos(k)-M,y=PV[1]+L*Math.sin(k)-M;return Math.atan2(y,x)}
let dR=0,dH=0,kR=kolAci(R0+30),kH=kR,az=0,bos=true,once=0,sec="";
function yaz(){tab.setAttribute("transform",`translate(${M} ${M}) rotate(${dR*57.29578})`);kol.setAttribute("transform",`translate(${PV}) rotate(${kR*57.29578})`)}
function kare(t){
  const dt=Math.min(50,t-once||16);once=t;
  dR+=(dH-dR)*(1-Math.pow(.0022,dt/1000));kR+=(kH-kR)*(1-Math.pow(.0004,dt/1000));
  yaz();
  if(Math.abs(dH-dR)>.0004||Math.abs(kH-kR)>.0004)az=requestAnimationFrame(kare);else{dR=dH;kR=kH;yaz();az=0}
}
function git(id){
  const d=dilim[id];kH=kolAci(d.r);
  let h=ucAci(kH)-d.a;const T2=Math.PI*2;
  /* disk hep aynı yöne döner: en yakın ileri konum, en az çeyrek tur */
  while(h<dR+.6)h+=T2;
  while(h>dR+.6+T2)h-=T2;
  dH=h;
  if(durgun){dR=dH;kR=kH;yaz()}else if(!az){once=0;az=requestAnimationFrame(kare)}
}

/* ---- okuma ---- */
const ok=$("okuma"),iz=$("iz"),sira=["giris",...T.map(t=>t.id),"karsilastirma","secenekler"];
function ac(id,odak){
  if(CATS.some(c=>c.id===id))id=T.find(t=>t.c===id).id;
  if(!dilim[id])id="giris";
  if(sec)dilim[sec].e.removeAttribute("aria-current");sec=id;dilim[id].e.setAttribute("aria-current","true");
  git(id);
  const t=T.find(x=>x.id===id),i=sira.indexOf(id);
  ok.replaceChildren();
  if(t)ok.append(terim(t,{baslik:"h1",idsiz:true,sema:SEMA}));
  else{ok.append(h("div.sayfa",$("t-"+id).content.cloneNode(true)));
    if(id==="giris")$("g-sema").append(sema({k:"stack",l:["Uygulama|write(fd, buf, n)","VFS|file → inode → işlev tablosu","Sayfa önbelleği|kirli sayfa, geri yazma","Dosya sistemi|ext4 · btrfs · XFS","Aygıt eşleyici|LUKS · LVM (isteğe bağlı)","Blok katmanı|birleştir, kuyruğa al","Sürücü ve disk|NVMe · SATA · USB"]},SEMA),Atlas.anahtar("istek, çağrı, yazma","yanıt, sonuç","olay, hata, sinyal"))}
  const o=sira[i-1],n=sira[i+1];
  ok.append(h("nav.komsu",{"aria-label":"Sıradaki dilimler"},o?h("a",{href:"#"+o},h("small","önceki"),dilim[o].ad):h("span"),n?h("a",{href:"#"+n},h("small","sonraki"),dilim[n].ad):h("span")));
  const c=t&&CATS.find(c=>c.id===t.c);
  gobek=c?c.n:"Süper blok";yazGobek();
  iz.replaceChildren(h("h2",c?c.n:"Süper blok"),h("p",c?c.i:"Diskin en iç halkası: giriş ve karşılaştırma tabloları."),
    h("ul",(c?T.filter(x=>x.c===c.id).map(x=>[x.id,x.a]):OZEL).map(([k,a])=>h("li",h("a",{href:"#"+k,"aria-current":k===id?"true":null},a)))),
    h("label.sec",h("span.gizli","Konu seç"),h("select",{onchange:e=>location.hash=e.target.value},[["giris","Süper blok"],...CATS.map(k=>[k.id,k.n])].map(([v,a])=>h("option",{value:v,selected:c?v===c.id:v==="giris"},a)))));
  document.title=(t?t.a+" · ":"")+"Linux Dosya Sistemi Atlası";
  if(odak){if(innerWidth<=1000)ok.scrollIntoView({behavior:durgun?"auto":"smooth"});else scrollTo(0,0);ok.focus({preventScroll:true})}
}
addEventListener("hashchange",()=>ac(decodeURIComponent(location.hash.slice(1)),true));
svg.addEventListener("pointerover",e=>{const a=e.target.closest(".dilim");yazGobek(a&&a.getAttribute("aria-label").split(", ")[0])});
svg.addEventListener("pointerleave",()=>yazGobek());
document.addEventListener("keydown",e=>{
  if(/INPUT|SELECT|PRE/.test(e.target.tagName)||e.metaKey||e.ctrlKey||e.altKey)return;
  const i=sira.indexOf(sec);if(e.key==="ArrowRight"&&sira[i+1])location.hash=sira[i+1];if(e.key==="ArrowLeft"&&i>0)location.hash=sira[i-1];
});
const q=$("q");
q.addEventListener("input",()=>{const v=norm(q.value.trim());svg.classList.toggle("arama",!!v);let en=[0],n=0;
  T.forEach(t=>{const p=v?puan(t,v):0;dilim[t.id].e.classList.toggle("isabet",!!p);if(p){n++;if(p>en[0])en=[p,t]}});
  q.dataset.en=en[1]?.id||"";yazGobek(v?(n?n+" dilim":"Eşleşme yok"):"")});
q.addEventListener("keydown",e=>{if(e.key==="Enter"&&q.dataset.en){location.hash=q.dataset.en;q.value="";q.dispatchEvent(new Event("input"))}});
yaz();ac(decodeURIComponent(location.hash.slice(1)));
})();
