/* Ana sayfa: ortak/harita.js verisinden çizilen, gezilebilir deniz haritası */
(()=>{
const {h,norm,durgun}=Atlas,M=HARITA,$=i=>document.getElementById(i);
const tv=$("harita"),c=tv.getContext("2d"),MUR="#e3f0f5",MG="#ff6abf",GECE="#071019",DENIZ=[GECE,"#0a1824","#0e2332","#153447"];
const dz=M.deniz.map(d=>new Path2D(d)),YER=[];
/* gece: kara, ada renginin koyusu; yerleşimler ve kıyı ada renginde ışır */
const koyu=x=>"#"+[1,3,5].map((i,j)=>Math.round(Number.parseInt(x.slice(i,i+2),16)*.2+[7,12,18][j]).toString(16).padStart(2,"0")).join("");
M.adalar.forEach(a=>{a.zemin=koyu(a.renk);a.pk=new Path2D(a.kara);a.pe=a.egri.map(d=>new Path2D(d));a.ps=new Path2D(a.sinir);
  let s=0;a.k.forEach(k=>k.t.forEach(([id,ad,x,y])=>{YER.push({a,k,id,ad,x,y,o:s++%7,n:norm(ad)})}))});
YER.sort((p,q)=>p.o-q.o);
$("yer").textContent=YER.length;
const adres=y=>`./${y.a.slug}/#${encodeURIComponent(y.id).replace(/%2F/g,"/")}`;
let W=0,H=0,D=1,v={x:M.W/2,y:M.H/2,k:.4},k0=.4,ust=null,isaret=null,sol=0,kirli=0,ucus=0;
const boya=()=>{if(!kirli)kirli=requestAnimationFrame(ciz)};
const X=x=>(x-v.x)*v.k+W/2,Y=y=>(y-v.y)*v.k+H/2;
function tum(){ /* bütün adalar kartuşun sağında kalan alana sığar */
  const bx=[450,3390],by=[170,2010],w=W-sol-40,hh=H-70;
  const k=Math.min(w/(bx[1]-bx[0]),hh/(by[1]-by[0]));
  return{k,x:(bx[0]+bx[1])/2-(sol/2)/k,y:(by[0]+by[1])/2};
}
function boyut(){
  const r=tv.getBoundingClientRect(),ilk=!W,tam=Math.abs(v.k-k0)<.001;W=r.width;H=r.height;D=Math.min(2,devicePixelRatio||1);
  tv.width=W*D;tv.height=H*D;sol=innerWidth>860?$("levhalar").getBoundingClientRect().right+10:0;
  const t=tum();k0=t.k;
  if(ilk||tam)v=t;
  ciz();
}
function yaz(t,x,y,f,renk,hale,ara){c.font=f;c.letterSpacing=(ara||0)+"px";if(hale){c.lineWidth=4;c.strokeStyle=hale;c.lineJoin="round";c.strokeText(t,x,y)}c.fillStyle=renk;c.fillText(t,x,y)}
function gul(x,y,r){ /* pusula gülü */
  c.save();c.translate(x,y);c.strokeStyle=MG;c.fillStyle=MG;c.lineWidth=1;
  [1,.94,.66].forEach(f=>{c.beginPath();c.arc(0,0,r*f,0,7);c.stroke()});
  for(let i=0;i<72;i++){c.save();c.rotate(i*Math.PI/36);c.beginPath();c.moveTo(0,-r*.94);c.lineTo(0,-r*(i%6?.89:.82));c.stroke();c.restore()}
  for(let i=0;i<8;i++){c.save();c.rotate(i*Math.PI/4);const l=i%2?.5:.8;c.beginPath();c.moveTo(0,-r*l);c.lineTo(r*.07,-r*.12);c.lineTo(0,0);c.closePath();c.fill();c.beginPath();c.moveTo(0,-r*l);c.lineTo(-r*.07,-r*.12);c.lineTo(0,0);c.closePath();c.stroke();c.restore()}
  c.textAlign="center";yaz("K",0,-r*1.08,`800 ${Math.max(11,r*.17)}px Archivo`,MG);c.restore();
}
function ciz(z){
  kirli=0;const k=v.k,o=k/k0;
  c.setTransform(D,0,0,D,0,0);c.fillStyle=DENIZ[0];c.fillRect(0,0,W,H);
  const dunya=()=>c.setTransform(D*k,0,0,D*k,D*(W/2-v.x*k),D*(H/2-v.y*k)),ekran=()=>c.setTransform(D,0,0,D,0,0);
  dunya();dz.forEach((p,i)=>{c.fillStyle=DENIZ[i+1];c.fill(p,"evenodd");c.strokeStyle="#2a5870";c.lineWidth=.7/k;c.stroke(p)});
  /* kerte hatları */
  c.strokeStyle=MG+"30";c.lineWidth=1/k;for(let i=0;i<16;i++){const a=i*Math.PI/8;c.beginPath();c.moveTo(1945,1200);c.lineTo(1945+5000*Math.cos(a),1200+5000*Math.sin(a));c.stroke()}
  M.adalar.forEach(a=>{
    c.fillStyle=a.zemin;c.fill(a.pk,"evenodd");
    c.save();c.clip(a.pk,"evenodd");
    c.globalAlpha=.07;c.fillStyle=a.renk;a.pe.forEach(p=>c.fill(p,"evenodd"));
    c.globalAlpha=.32;c.strokeStyle=a.renk;c.lineWidth=.8/k;a.pe.forEach(p=>c.stroke(p));
    c.globalAlpha=.75;c.setLineDash([9/k,4/k,2/k,4/k]);c.lineWidth=1.3/k;c.stroke(a.ps);c.restore();
    c.strokeStyle=a.renk;c.lineWidth=(ust&&ust.ada===a?3.4:1.6)/k;c.stroke(a.pk)});
  /* deniz yolları */
  c.strokeStyle=MG;c.lineWidth=1.8/k;c.setLineDash([8/k,6/k]);
  M.yollar.forEach(([,x1,y1,x2,y2])=>{c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo((x1+x2)/2+(y2-y1)*.16,(y1+y2)/2-(x2-x1)*.16,x2,y2);c.stroke()});c.setLineDash([]);
  ekran();c.textBaseline="middle";c.textAlign="center";
  /* iskandiller */
  if(o>.8&&(W>600||o>2)){c.font="italic 400 12px Newsreader";c.fillStyle="#6b9fb3";c.letterSpacing="0px";M.iskandil.forEach(([x,y,s],i)=>{if(o<1.7&&i%2)return;const a=X(x),b=Y(y);if(a>0&&a<W&&b>0&&b<H)c.fillText(s,a,b)})}
  gul(X(1945),Y(1200),150*k);
  /* etiketler: önce büyük olan yer kapar */
  const dolu=[],sig=(x,y,w,hh)=>{const r=[x-w/2,y-hh/2,x+w/2,y+hh/2];if(dolu.some(d=>r[0]<d[2]&&r[2]>d[0]&&r[1]<d[3]&&r[3]>d[1]))return false;dolu.push(r);return true};
  const alan=[];
  if(isaret)sig(X(isaret.x),Y(isaret.y)-26,170,30);
  const kuc=o<2.1;
  if(kuc)M.adalar.forEach(a=>{const bl=a.ad.toLocaleUpperCase("tr").replace("LİNUX","LINUX").split(" "),b=Math.max(W<600?9.5:13,Math.min(34,a.r*k*.17)),f=`800 ${b}px Archivo`;c.fontStretch="expanded";c.font=f;c.letterSpacing=b*.1+"px";
    const st=bl.length>2?[bl.slice(0,-1).join(" "),bl.at(-1)]:bl,w=Math.max(...st.map(s=>c.measureText(s).width));
    sig(X(a.x),Y(a.y),w+10,st.length*b*1.12+6);st.forEach((s,i)=>yaz(s,X(a.x),Y(a.y)+(i-(st.length-1)/2)*b*1.12,f,MUR,a.zemin,b*.1))});
  c.fontStretch="normal";
  if(o>1.25)M.adalar.forEach(a=>a.k.forEach(q=>{const x=X(q.o[0]),y=Y(q.o[1]);if(x<-100||x>W+100||y<-20||y>H+20)return;const b=o>3?19:14,f=`700 ${b}px Archivo`;c.font=f;c.letterSpacing="1px";const w=c.measureText(q.n).width;if(sig(x,y,w+8,b+7)){yaz(q.n,x,y,f,MUR,a.zemin,1)}}));
  const nad=dolu.length,nok=Math.min(4,(W<600?.5:1)+o*.6),yz=o>1.7,bo=o>4?14.5:13;
  c.textAlign="left";
  YER.forEach(p=>{const x=X(p.x),y=Y(p.y);if(x<-150||x>W+10||y<-10||y>H+10)return;
    if(!yz&&dolu.some((d,i)=>i<nad&&x>d[0]&&x<d[2]&&y>d[1]&&y<d[3]))return;
    c.fillStyle=p.a.renk;c.beginPath();c.arc(x,y,nok,0,7);c.fill();
    if(o>2.4){c.fillStyle="#fff";c.beginPath();c.arc(x,y,nok*.45,0,7);c.fill()}
    let w=0;if(yz){const f=`500 ${bo}px Archivo`;c.font=f;c.letterSpacing="0px";w=c.measureText(p.ad).width;if(sig(x+w/2+8,y,w+6,bo+4))yaz(p.ad,x+8,y,f,MUR,p.a.zemin);else w=0}
    alan.push([x-9,y-10,x+w+12,y+10,p])});
  ciz.alan=alan;
  const v2=isaret||(ust&&ust.yer);
  if(v2){const x=X(v2.x),y=Y(v2.y);c.strokeStyle=MG;c.lineWidth=3;c.beginPath();c.arc(x,y,11,0,7);c.stroke();
    c.font="700 16px Archivo";c.letterSpacing="0px";const w=c.measureText(v2.ad).width,bx=Math.max(8,Math.min(W-w-32,x-w/2-12)),by=y>60?y-46:y+18;c.fillStyle=MG;c.fillRect(bx,by,w+24,30);c.fillStyle="#1c0412";c.fillText(v2.ad,bx+12,by+16)}
  /* bölüntülü çerçeve */
  c.fillStyle=GECE;c.fillRect(0,0,W,14);c.fillRect(0,H-14,W,14);c.fillRect(0,0,14,H);c.fillRect(W-14,0,14,H);
  c.fillStyle=MUR;const ad=100*k*(o>3?.5:1),ox=((X(0)%(ad*2))+ad*2)%(ad*2),oy=((Y(0)%(ad*2))+ad*2)%(ad*2);
  for(let x=ox-ad*2;x<W;x+=ad*2){c.fillRect(x,5,ad,4);c.fillRect(x,H-9,ad,4)}for(let y=oy-ad*2;y<H;y+=ad*2){c.fillRect(5,y,4,ad);c.fillRect(W-9,y,4,ad)}
  c.strokeStyle=MUR;c.lineWidth=1.5;c.strokeRect(14,14,W-28,H-28);c.strokeRect(4.5,4.5,W-9,H-9);
}
const kis=()=>{v.k=Math.max(k0*.8,Math.min(k0*14,v.k));v.x=Math.max(-200,Math.min(M.W+200,v.x));v.y=Math.max(-200,Math.min(M.H+200,v.y))};
function uc(h2,s=900){
  cancelAnimationFrame(ucus);if(durgun){v={...h2};ciz();return}
  const b={...v},t0=performance.now(),l1=Math.log(b.k),l2=Math.log(h2.k),uz=Math.hypot(h2.x-b.x,h2.y-b.y)*Math.min(b.k,h2.k)/W,cok=Math.min(1.1,uz*.5);
  (function f(t){const p=Math.min(1,Math.max(0,(t-t0)/s)),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
    v={x:b.x+(h2.x-b.x)*e,y:b.y+(h2.y-b.y)*e,k:Math.exp(l1+(l2-l1)*e-cok*Math.sin(Math.PI*e))};ciz();if(p<1)ucus=requestAnimationFrame(f)})(t0);
}
const adaya=a=>{const k=Math.min((W-sol)/(a.r*3.1),H/(a.r*2.6));uc({k,x:a.x-(sol/2)/k,y:a.y})};
const yere=y=>{const k=k0*5;isaret=y;uc({k,x:y.x-(sol/2)/k,y:y.y},700)};
const yak=(f,x=W/2+sol/2,y=H/2)=>{cancelAnimationFrame(ucus);const wx=(x-W/2)/v.k+v.x,wy=(y-H/2)/v.k+v.y;v.k*=f;kis();v.x=wx-(x-W/2)/v.k;v.y=wy-(y-H/2)/v.k;boya()};

/* ---- işaretçiler ---- */
function neresi(x,y){
  let en=null,ed=1e9;if(v.k/k0>1.5)for(const [a,b,e,f,p] of ciz.alan||[])if(x>=a&&x<=e&&y>=b&&y<=f){const d=Math.hypot(x-X(p.x),y-Y(p.y));if(d<ed){ed=d;en=p}}
  const wx=(x-W/2)/v.k+v.x,wy=(y-H/2)/v.k+v.y;c.setTransform(1,0,0,1,0,0);
  return{yer:en,ada:M.adalar.find(a=>c.isPointInPath(a.pk,wx,wy,"evenodd"))};
}
const el=new Map();let gez=0,ara=0;
const nk=e=>{const r=tv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
tv.addEventListener("pointerdown",e=>{tv.setPointerCapture(e.pointerId);el.set(e.pointerId,nk(e));gez=el.size>1?99:0;ara=0;cancelAnimationFrame(ucus)});
tv.addEventListener("pointermove",e=>{const p=nk(e),b=el.get(e.pointerId);
  if(b){const dx=p[0]-b[0],dy=p[1]-b[1];el.set(e.pointerId,p);gez+=Math.abs(dx)+Math.abs(dy);
    if(el.size===1&&gez>5){v.x-=dx/v.k;v.y-=dy/v.k;isaret=null;kis();boya()}
    if(el.size===2){const [q,w]=[...el.values()],u=Math.hypot(q[0]-w[0],q[1]-w[1]);v.x-=dx/2/v.k;v.y-=dy/2/v.k;if(ara)yak(u/ara,(q[0]+w[0])/2,(q[1]+w[1])/2);ara=u}
  }else if(e.pointerType==="mouse"){const n=neresi(...p);if(n.yer!==ust?.yer||n.ada!==ust?.ada){ust=n;tv.style.cursor=n.yer||(n.ada&&v.k/k0<1.7)?"pointer":"grab";boya()}}});
const birak=e=>{const b=el.get(e.pointerId);el.delete(e.pointerId);ara=0;if(!b||e.type==="pointercancel"||gez>8)return;
  const n=neresi(...b);if(n.yer)location.href=adres(n.yer);else if(n.ada&&v.k/k0<1.7)adaya(n.ada)};
tv.addEventListener("pointerup",birak);tv.addEventListener("pointercancel",birak);
tv.addEventListener("pointerleave",()=>{if(!el.size&&ust){ust=null;boya()}});
tv.addEventListener("wheel",e=>{e.preventDefault();yak(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)*(e.deltaMode?18:1)),...nk(e))},{passive:false});
tv.addEventListener("keydown",e=>{const d=90/v.k,m={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,-d],ArrowDown:[0,d]}[e.key];
  if(m){e.preventDefault();v.x+=m[0];v.y+=m[1];kis();boya()}else if(e.key==="+"||e.key==="=")yak(1.4);else if(e.key==="-")yak(1/1.4);else if(e.key==="0"||e.key==="Escape")uc(tum())});
$("art").onclick=()=>yak(1.6);$("eks").onclick=()=>yak(1/1.6);$("tum").onclick=()=>{isaret=null;uc(tum())};

/* ---- kartuş: liste ve arama haritayı gezdirir ---- */
let bekle=0;const sonra=(f,ms)=>{clearTimeout(bekle);bekle=setTimeout(f,ms)};
document.querySelectorAll("#levhalar a").forEach(l=>{const a=M.adalar.find(a=>a.slug===l.dataset.s);
  const git=()=>{ust={ada:a};boya();sonra(()=>adaya(a),220)};if(matchMedia("(hover:hover)").matches){l.addEventListener("mouseenter",git);l.addEventListener("focus",git)}});
$("levhalar").addEventListener("mouseleave",()=>{ust=null;sonra(()=>{if(!isaret)uc(tum())},500)});
const q=$("q"),so=$("sonuc");
q.addEventListener("input",()=>{const s=norm(q.value.trim());so.hidden=!s;document.body.classList.toggle("ariyor",!!s);if(!s){isaret=null;uc(tum());return}
  const r=YER.map(y=>[y.n===s?4:y.n.startsWith(s)?3:y.n.includes(s)?2:norm(y.id).includes(s)?1:0,y]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]||a[1].ad.length-b[1].ad.length).slice(0,8);
  so.replaceChildren(...(r.length?r.map(([,y])=>h("li",h("a",{href:adres(y),style:{"--r":y.a.renk},onmouseenter:()=>sonra(()=>yere(y),160),onfocus:()=>yere(y)},h("b",y.ad),h("span",y.a.ad)))):[h("li.yok","Haritada böyle bir yer yok. Kısaltma ya da İngilizce adını dene.")]));
  if(r.length)sonra(()=>yere(r[0][1]),350)});
q.addEventListener("keydown",e=>{if(e.key==="Enter")so.querySelector("a")?.click();if(e.key==="ArrowDown"){e.preventDefault();so.querySelector("a")?.focus()}if(e.key==="Escape"){q.value="";q.dispatchEvent(new Event("input"))}});
so.addEventListener("keydown",e=>{const l=e.target.closest("li");if(e.key==="ArrowDown"){e.preventDefault();l.nextSibling?.firstChild.focus()}if(e.key==="ArrowUp"){e.preventDefault();(l.previousSibling?.firstChild||q).focus()}});
new ResizeObserver(boyut).observe(tv);
Promise.all(["800 20px Archivo","italic 12px Newsreader"].map(f=>document.fonts.load(f,"ğA1"))).then(boyut,()=>{});
})();
