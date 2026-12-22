/* Ana sayfadaki deniz haritasını atlasların veri.js dosyalarından üretir → ortak/harita.js
   Kullanım: node araclar/harita-uret.mjs <d3-contour ve d3-delaunay kurulu node_modules dizini>
   Yeni atlas: ADALAR'a satır ekle, betiği çalıştır. Aynı girdi hep aynı haritayı verir. */
import fs from "node:fs";import path from "node:path";import {pathToFileURL} from "node:url";
const kok=path.join(import.meta.dirname,"..");
const {contours}=await import(pathToFileURL(path.join(process.argv[2],"d3-contour/dist/d3-contour.mjs")));
const {Delaunay}=await import(pathToFileURL(path.join(process.argv[2],"d3-delaunay/dist/d3-delaunay.mjs")));
const W=3600,H=2100,A=6,NX=W/A,NY=H/A;
// slug, ad, renk, merkez x/y, büyüklük
const ADALAR=[
 ["acik-kaynak-repo-atlasi","Açık Kaynak Repo","#7cc48a",2490,700,470,"~/learn"],
 ["arayuz-atlasi","Arayüz","#f28a80",1560,560,300],
 ["bilgisayar-mimarisi-atlasi","Bilgisayar Mimarisi","#b7a0ee",1500,1450,300],
 ["linux-onyukleme-atlasi","Linux Önyükleme","#f4a35c",2170,1650,255],
 ["linux-dosya-sistemi-atlasi","Linux Dosya Sistemi","#8fb8f0",2900,1610,320],
 ["komut-satiri-atlasi","Komut Satırı","#c9d96a",820,1290,345],
 ["dijital-diller-atlasi","Dijital Diller","#f3cf5a",860,500,285],
];
let t0=20261222;const rnd=()=>{t0|=0;t0=t0+0x6D2B79F5|0;let t=Math.imul(t0^t0>>>15,1|t0);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const P=Array.from({length:512},()=>rnd()),g=(x,y)=>P[Math.trunc(P[x&255]*255+y)&511];
const yum=t=>t*t*(3-2*t);
const gur=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=yum(x-i),v=yum(y-j);return(g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v};
const fbm=(x,y)=>gur(x,y)*.5+gur(x*2.1,y*2.1)*.27+gur(x*4.3,y*4.3)*.15+gur(x*9,y*9)*.08;
function oku(slug){
  const w={};new Function("window",fs.readFileSync(path.join(kok,slug,"veri.js"),"utf8"))(w);
  if(w.F){const L={L6:"Bildirimsel",L5:"Uygulama ve betik",L4:"Sistem ve GPU",L3:"Ara diller",L2:"Assembly",L1:"Makine kodu",L0:"Devre tanımlama"};
    return Object.entries(L).map(([k,n])=>({id:k,n,t:w.F.filter(f=>f.lv===k).flatMap(f=>[[f.id,f.name],...f.subs.map(s=>[f.id,s[0]])])}))}
  if(w.T)return w.CATS.map(c=>({id:c.id,n:c.n,t:w.T.filter(t=>t.c===c.id).map(t=>[t.id,t.a])}));
  return w.CATS.map(c=>({id:c.id,n:c.t,t:c.r.trim().split("\n").filter(l=>l.includes("|")).map(l=>{const n=l.trim().split("|")[0];return[n,n.split("/")[1]]})}));
}
const yuk=new Float32Array(NX*NY).fill(-9),cik=[];
const yol=mp=>mp.coordinates.map(p=>p.map(r=>"M"+r.filter((_,i)=>i%1===0).map(([x,y])=>(x*A).toFixed(0)+" "+(y*A).toFixed(0)).join("L")+"Z").join("")).join("");
for(const [slug,ad,renk,cx,cy,R] of ADALAR){
  const kat=oku(slug),top=kat.reduce((n,c)=>n+c.t.length,0),yk=new Float32Array(NX*NY);
  /* bölge merkezleri: ayçiçeği dizilimi */
  kat.forEach((c,i)=>{const r=R*.74*Math.sqrt((i+.5)/kat.length),a=i*2.39996+cx;c.x=cx+r*Math.cos(a)*1.16;c.y=cy+r*Math.sin(a)*.86;c.g=R*(.30+.42*Math.sqrt(c.t.length/top))});
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=i*A,y=j*A;let v=0;
    kat.forEach(c=>{const d=((x-c.x)**2+(y-c.y)**2)/(c.g*c.g);v+=Math.exp(-d*1.5)});
    v=v*1.15-.62+(fbm(x/150+cx,y/150+cy)-.5)*1.25*Math.min(1,v*2.2);
    yk[j*NX+i]=v;const k=j*NX+i;if(v>yuk[k])yuk[k]=v}
  /* yerleşimler: karada, birbirinden uzak, kendi bölgesinde */
  const D=Delaunay.from(kat.map(c=>[c.x,c.y])),kara=(x,y)=>{const i=Math.trunc(x/A),j=Math.trunc(y/A);return i>=0&&j>=0&&i<NX&&j<NY?yk[j*NX+i]:-9};
  const aday=kat.map(()=>[]);
  for(let n=0;n<60000;n++){const x=cx+(rnd()*2-1)*R*1.8,y=cy+(rnd()*2-1)*R*1.5;if(kara(x,y)>.09)aday[D.find(x,y)].push([x,y])}
  kat.forEach((c,i)=>{const sec=[],h=aday[i];
    c.t.forEach(()=>{let en=null,ed=-1;for(let k=0;k<70&&h.length;k++){const p=h[Math.trunc(rnd()*h.length)];let d=1e9;for(const q of sec)d=Math.min(d,((p[0]-q[0])/1.8)**2+(p[1]-q[1])**2);if(d>ed){ed=d;en=p}}if(en)sec.push(en)});
    if(sec.length<c.t.length)console.log("UYARI yer kalmadı",slug,c.id,sec.length,c.t.length);
    const m=h.reduce((s,p)=>[s[0]+p[0]/h.length,s[1]+p[1]/h.length],[0,0]);c.o=m.map(Math.round);
    c.p=c.t.map((t,k)=>[t[0],t[1],...sec[k].map(Math.round)])});
  /* il sınırları: karaya kırpılmak üzere Voronoi ağı */
  const vor=D.voronoi([cx-R*2,cy-R*2,cx+R*2,cy+R*2]).render().replace(/(\.\d)\d+/g,"$1");
  const ks=contours().size([NX,NY]).thresholds([0,.22,.46,.74,1.05])([...yk]);
  cik.push({slug,ad,renk,x:cx,y:cy,r:R,kara:yol(ks[0]),egri:ks.slice(1).map(yol).filter(Boolean),sinir:vor,k:kat.map(c=>({id:c.id,n:c.n,o:c.o,t:c.p}))});
}
const dz=contours().size([NX,NY]).thresholds([-.5,-.3,-.13])([...yuk]).map(yol);
/* iskandil sayıları */
const isk=[];for(let j=40;j<H;j+=88)for(let i=40;i<W;i+=118){const x=i+rnd()*60,y=j+rnd()*46,v=yuk[Math.trunc(y/A)*NX+Math.trunc(x/A)];if(v<-.16)isk.push([Math.trunc(x),Math.trunc(y),Math.round(4+(-v)*62+rnd()*9)])}
/* deniz yolları: aynı adı taşıyan kavramlar */
const ek={};cik.filter(a=>a.slug!=="acik-kaynak-repo-atlasi").forEach((a,ai)=>a.k.forEach(k=>k.t.forEach(t=>t[1].toLocaleLowerCase("tr").split(/ · | \/ |, /).forEach(n=>{n=n.replace(/2$/,"");if(n.length>2)(ek[n]=ek[n]||[]).push([ai,t[2],t[3],a.slug,t[0]])}))));
const yollar=[];for(const [n,l] of Object.entries(ek))for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)if(l[i][0]!==l[j][0])yollar.push([n,l[i][1],l[i][2],l[j][1],l[j][2]]);
fs.writeFileSync(path.join(kok,"ortak/harita.js"),"/* araclar/harita-uret.mjs üretir; elle düzenleme. */\nwindow.HARITA="+JSON.stringify({W,H,deniz:dz,adalar:cik,iskandil:isk,yollar})+";\n");
console.log(cik.map(a=>a.slug+" "+a.k.reduce((n,k)=>n+k.t.length,0)).join("\n"),"\nyol",yollar.map(y=>y[0]).join(", "),fs.statSync(path.join(kok,"ortak/harita.js")).size);
