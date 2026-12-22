(()=>{
const {h,s,norm,durgun}=Atlas,$=i=>document.getElementById(i);
/* katman: [ad, zemin, yazı, doku rengi, yazı genişliği %, ağırlık] — derine indikçe yazı sıkışır */
const K={L6:["Bildirimsel diller","#1b3020","#dcf0cf","#38593a",150,480],L5:["Uygulama ve betik dilleri","#46330e","#ffecb8","#74571c",134,520],L4:["Sistem ve GPU dilleri","#54200c","#ffe5d6","#7a371c",116,580],L3:["Ara diller ve bayt kod","#561f36","#ffe8ef","#77364f",98,640],L2:["Assembly","#2a1e44","#ece5ff","#443466",82,740],L1:["Makine kodu ve kodlamalar","#110f18","#e6e4ee","#2a2639",68,780],L0:["Devre tanımlama","#260a04","#ffd0b5","#7d2a0e",56,760]};
const ORN={L6:"SQL, HTML, CSS, YAML",L5:"Python, Java, JS, Bash",L4:"C, C++, Rust, Zig, GLSL",L3:"LLVM IR, JVM, Wasm, eBPF",L2:"x86, ARM, RISC-V",L1:"opcode baytları, UTF-8",L0:"Verilog, VHDL, Chisel"};
const SIRA=Object.keys(K);
/* jeoloji haritalarındaki litoloji desenleri */
const DESEN={L6:'<path d="M6 34q3-9 0-16M9 34q0-8 6-13M30 14q3-7 0-12M33 14q1-6 6-10"/>',L5:'<g fill="C" stroke="none"><circle cx="6" cy="8" r="1.6"/><circle cx="24" cy="5" r="1.1"/><circle cx="35" cy="20" r="1.7"/><circle cx="14" cy="26" r="1.200"/><circle cx="29" cy="35" r="1.500"/></g>',L4:'<path d="M0 10h40M0 30h40M10 10v20M30 30v10M30 0v10"/>',L3:'<path d="M2 8h14M24 8h12M12 20h16M2 32h12M22 32h14"/>',L2:'<path d="M5 10h8M9 6v8M27 28h8M31 24v8"/>',L1:'<path d="m6 6 6 6m0-6-6 6M26 26l6 6m0-6-6 6M28 8h6M8 30h6"/>',L0:'<path d="M20 0 40 20 20 40 0 20zM20 10l10 10-10 10-10-10z"/>'};
const doku=k=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><g fill="none" stroke="${K[k][3]}" stroke-width="1.6">${DESEN[k].replace(/"C"/g,`"${K[k][3]}"`)}</g></svg>`)}")`;
const kenar=(t,renk)=>{let y=26,d=`M0 80V${y}`,r=t*97+13;for(let x=0;x<=1440;x+=36){r=(r*1103515245+12345)&0x7fffffff;y=Math.max(4,Math.min(58,y+(r%25)-12));d+=`L${x} ${y}`}
  const v=s("svg",{viewBox:"0 0 1440 80",preserveAspectRatio:"none",class:"kenar","aria-hidden":"true"});s("path",{d:d+"V80z",fill:renk},v);return v};

/* Anybody'nin İ noktası çok silik: noktayı CSS çizer, metin I değil İ olarak kalır */
const nokta=t=>t.split(/(İ)/).map(p=>p==="İ"?h("span.nok",p):p);

/* ---- katmanlar ---- */
const kk=$("katmanlar");
SIRA.forEach((k,i)=>{
  const [ad,z,y,,g,w]=K[k],fs=F.filter(f=>f.lv===k);
  const sec=h("section.katman."+k,{id:k,style:{"--z":z,"--y":y,"--dc":K[k][3],"--doku":doku(k),"--g":g+"%","--w":w}},kenar(i+1,z),
    h("header.k-bas",h("h2",ad),h("p",h("b",k)," "+ORN[k])));
  fs.forEach(f=>{
    sec.append(h("article.aile",{id:f.id},
      h("div.a-bas",h("h3",nokta(f.name)),h("p.etiket",[...f.tags,f.grp].join(" · "))),
      h("p.a-oz",f.lead),
      h("ol.akis",f.flow.map(x=>h("li",x))),
      h("dl.turler",f.subs.map(x=>h("div",h("dt",nokta(x[0])),h("dd",x[1],h("span",x[2]))))),
      h("figure",h("figcaption",f.cap),h("pre.ornek",{tabindex:0},h("code",f.code)))));
  });
  kk.append(sec);
});
/* ---- karot: başlıktaki sondaj örneği ---- */
$("karot").append(h("nav.karot",{"aria-label":"Katmana in"},SIRA.map(k=>h("a",{href:"#"+k,style:{"--z":K[k][1],"--y":K[k][2],"--doku":doku(k),"--g":K[k][4]+"%","--w":K[k][5],"flex-grow":Math.sqrt(F.filter(f=>f.lv===k).length)+1}},h("b",k),h("span",K[k][0])))),);
/* ---- sonda: kenardaki derinlik göstergesi ---- */
const sn=$("sonda");
sn.append(...SIRA.map(k=>h("a",{href:"#"+k,"data-k":k,style:{"--z":K[k][1],"--y":K[k][2]},"aria-label":k+" "+K[k][0]},k)),h("i"));
const ks=[...document.querySelectorAll(".katman")],uc=sn.querySelector("i");let bek=0;
function izle(){bek=0;const m=innerHeight*.5;let p=0,su=null;
  ks.forEach((e,i)=>{const r=e.getBoundingClientRect();if(r.top<=m){p=i+Math.min(1,(m-r.top)/r.height);su=e.id}});
  uc.style.transform=`translateY(${p/7*sn.clientHeight}px)`;sn.classList.toggle("gor",!!su);
  sn.querySelectorAll("a").forEach(a=>a.toggleAttribute("aria-current",a.dataset.k===su))}
addEventListener("scroll",()=>{if(!bek)bek=requestAnimationFrame(izle)},{passive:true});izle();

/* ---- derleme hattı ---- */
(()=>{
  const v=s("svg",{viewBox:"0 0 1240 330",role:"img","aria-label":"Derleme hattı: kaynak kod, lexer, parser, anlam analizi, ara temsil, optimizasyon, kod üretimi, makine kodu. Yan yollar: transpiler, yorumlayıcı ve JIT."});
  const top=[["Kaynak kod","metin"],["Lexer","token akışı"],["Parser","AST ağacı"],["Anlam analizi","tip, kapsam"],["Ara temsil","IR, bayt kod"],["Optimizasyon","satır içi, döngü"],["Kod üretimi","yazmaç ataması"],["Makine kodu","CPU yürütür"]],X=i=>78+i*155;
  s("path",{d:`M${X(0)} 70H${X(7)}`,class:"ana"},v);
  const yan=[[2.55,"Transpiler","AST → başka dil (TS → JS)",`M${X(2)} 70V170Q${X(2)} 240 ${X(2.45)} 240`],[4.35,"Yorumlayıcı / VM","bayt kodu tek tek yürütür",`M${X(4)} 70V170Q${X(4)} 240 ${X(4.27)} 240`],[6.1,"JIT derleyici","sık çalışan kodu anında derler",`M${X(4.45)} 240H${X(6)}M${X(6.2)} 240H${X(6.6)}Q${X(7)} 240 ${X(7)} 170V90`]];
  yan.forEach(y=>s("path",{d:y[3],class:"yan"},v));
  top.forEach((b,i)=>{s("circle",{cx:X(i),cy:70,r:i%7?13:20,class:"dgm"},v);s("text",{x:X(i),y:30,"text-anchor":"middle",class:"b"},v,b[0]);s("text",{x:X(i)+(i===2||i===4?14:i===7?-14:0),y:116,"text-anchor":i===2||i===4?"start":i===7?"end":"middle"},v,b[1])});
  yan.forEach(y=>{s("text",{x:X(y[0]),y:276,"text-anchor":"middle",class:"b"},v,y[1]);s("text",{x:X(y[0]),y:300,"text-anchor":"middle"},v,y[2]);s("circle",{cx:X(y[0]),cy:240,r:11,class:"dgm"},v)});
  if(!durgun){const c=s("circle",{r:7,class:"damla"},v);s("animateMotion",{dur:"9s",repeatCount:"indefinite",path:`M${X(0)} 70H${X(7)}`,calcMode:"spline",keyTimes:"0;1",keySplines:".3 0 .4 1"},c)}
  $("hat").append(v,h("p","Düz çizgi önceden derleme (AOT) ana yoludur, kesikli çizgiler yan yollar. Python ve Java IR'de ayrılıp VM'e gider; V8 ve HotSpot JIT ile makine koduna geri döner."));
})();
/* ---- arama ---- */
const q=$("q"),so=$("sonuc"),top=F.reduce((n,f)=>n+f.subs.length,0);
const D=F.flatMap(f=>[{f,ad:f.name,ek:K[f.lv][0],d:norm([f.name,f.lead,f.tags.join(" "),f.flow.join(" "),f.code].join(" ")),n:norm(f.name)},...f.subs.map(x=>({f,ad:x[0],ek:x[2],d:norm(x.join(" ")),n:norm(x[0]+" "+x[2])}))]);
const bos=`${F.length} aile, ${top} alt tür`;$("sayi").textContent=bos;
q.addEventListener("input",()=>{const v=norm(q.value.trim());so.hidden=!v;if(!v){$("sayi").textContent=bos;return}
  const r=D.map(x=>[x.n.includes(v)?2:x.d.includes(v)?1:0,x]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]);$("sayi").textContent=r.length?r.length+" sonuç":"Uyan dil yok. Daha kısa bir sözcük dene.";so.hidden=!r.length;
  so.replaceChildren(...r.slice(0,8).map(([,x])=>h("li",h("a",{href:"#"+x.f.id,style:{"--z":K[x.f.lv][1],"--y":K[x.f.lv][2]}},h("b",x.f.lv),h("span",x.ad,h("small",x.ek))))))});
q.addEventListener("keydown",e=>{if(e.key==="Enter")so.querySelector("a")?.click();if(e.key==="Escape")so.hidden=true});
if(location.hash)document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({behavior:"instant"});
})();
