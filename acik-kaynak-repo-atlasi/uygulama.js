(()=>{
const {h,norm,durgun}=Atlas,$=i=>document.getElementById(i);
CATS.forEach(c=>{c.items=c.r.trim().split("\n").map(l=>l.trim()).filter(l=>l.includes("|")).map(l=>{const[n,d,g]=l.split("|"),[o,r]=n.split("/");return{n,o,r,d,g:g||"",c}})});
const HEP=CATS.flatMap(c=>c.items);
const karma=t=>[...t].reduce((a,c)=>(a*31+c.codePointAt(0))>>>0,11);
const renk=g=>LANG[g]||"#8a9a90";
const acik=x=>{const v=[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255).map(c=>c<=.03928?c/12.92:((c+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const yazi=x=>(acik(x)+.05)/.0545>1.05/(acik(x)+.05)?"#06100b":"#fff";
/* ---- raflar ---- */
const kok=$("raflar"),R=$("raf");
CATS.forEach(c=>{
  R.append(h("option",{value:c.id},`${c.t} (${c.items.length})`));
  const raf=h("ul.raf");
  c.items.forEach(x=>{
    const k=karma(x.n),r=renk(x.g),uz=x.r.length;
    const boy=Math.min(246,Math.max(150,uz*11.2+64+k%34)),en=32+(k>>>5)%5*5;
    x.e=h("button.kitap",{type:"button","data-b":(k>>>9)%5,"aria-label":`${x.n}. ${x.d} ${x.g}`,style:{"--r":r,"--y":yazi(r),"--boy":boy+"px","--en":en+"px","--fs":Math.min(23,(boy-58)/uz*2.3).toFixed(1)+"px"},onclick:()=>cek(x)},
      h("span.sirt",h("b",x.r),h("i",x.o)));
    x.li=h("li",x.e,h("div.satir",h("a",{href:"https://github.com/"+x.n,target:"_blank",rel:"noopener"},h("i",x.o+"/"),h("b",x.r)),h("span",x.d),h("em",x.g)));
    x._=norm([x.n,x.d,x.g,c.t].join(" "));
    raf.append(x.li);
  });
  c.sec=h("section",{id:c.id},h("header",h("h2",c.t),h("p",c.i),h("code",c.p)),raf);
  kok.append(c.sec);
});
/* ---- dil süzgeci: aynı zamanda dağılım çizelgesi ---- */
const say={};HEP.forEach(x=>say[x.g]=(say[x.g]||0)+1);
const dl=Object.entries(say).sort((a,b)=>b[1]-a[1]);let dil="";
const ilk=dl.slice(0,14),diger=dl.slice(14);
const D=$("diller");
const dug=(g,n)=>h("button",{type:"button","aria-pressed":"false","data-g":g,style:{"--r":renk(g),"--y":yazi(renk(g)),"flex-grow":n},onclick:()=>{dil=dil===g?"":g;suz()}},h("span",g),h("small",n));
D.append(...ilk.map(([g,n])=>dug(g,n)),h("select",{"aria-label":"Diğer diller",onchange:e=>{dil=e.target.value;suz()}},h("option",{value:""},"Diğer diller"),diger.map(([g,n])=>h("option",{value:g},`${g} (${n})`))));
const q=$("q");
function suz(){
  const v=norm(q.value.trim());let n=0;
  CATS.forEach(c=>{let k=0;c.items.forEach(x=>{const u=(!dil||x.g===dil)&&(!v||x._.includes(v));x.li.hidden=!u;if(u)k++});c.sec.hidden=!k;n+=k});
  D.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.g===dil));
  D.querySelector("select").value=diger.some(x=>x[0]===dil)?dil:"";
  $("sayi").textContent=n?n+" repo":"Uyan repo yok. Başka bir sözcük dene.";
}
q.addEventListener("input",suz);suz();
R.onchange=()=>{if(R.value){const c=CATS.find(c=>c.id===R.value);if(c.sec.hidden){q.value="";dil="";suz()}c.sec.scrollIntoView({behavior:durgun?"auto":"smooth"});R.value=""}};
const G=$("gorunum");
const liste=v=>{document.body.classList.toggle("liste",v);G.setAttribute("aria-pressed",v);G.textContent=v?"Raf":"Liste";try{localStorage.setItem("acik-kaynak-repo-atlasi:liste",v?1:"")}catch{}};
G.onclick=()=>liste(!document.body.classList.contains("liste"));
try{if(localStorage.getItem("acik-kaynak-repo-atlasi:liste"))liste(true)}catch{}
/* ---- kütüphane fişi ---- */
const F=$("fis");let su=null;
function cek(x,degis){
  su&&su.e.classList.remove("cekili");su=x;x.e.classList.add("cekili");
  const g=x.c.items.filter(y=>!y.li.hidden||y===x),i=g.indexOf(x),r=renk(x.g);
  F.style.setProperty("--r",r);F.style.setProperty("--y",yazi(r));
  F.replaceChildren(h("div.kapak",h("i",x.o),h("b",x.r),h("span",x.g)),
    h("div.kart",h("h2#f-ad",x.r),h("p.sahip",x.o),h("p.ozet",x.d),h("dl",h("div",h("dt","Raf"),h("dd",x.c.t)),h("div",h("dt","Dil"),h("dd",x.g||"—")),h("div",h("dt","Komut"),h("dd",h("code","git clone https://github.com/"+x.n)))),
      h("a.git",{href:"https://github.com/"+x.n,target:"_blank",rel:"noopener"},"GitHub'da aç"),
      h("nav",g[i-1]?h("button",{type:"button","data-y":"o",onclick:()=>cek(g[i-1],"o")},"← "+g[i-1].r):h("span"),g[i+1]?h("button",{type:"button","data-y":"s",onclick:()=>cek(g[i+1],"s")},g[i+1].r+" →"):h("span"))),
    h("button.kapat",{type:"button",onclick:()=>F.close()},"Rafa koy"));
  if(!F.open)F.showModal();else if(degis)(F.querySelector(`[data-y=${degis}]`)||F.querySelector(".git")).focus();
  history.replaceState(null,"","#"+x.n);
}
F.addEventListener("close",()=>{su?.e.classList.remove("cekili");su?.e.focus({preventScroll:true});su=null;history.replaceState(null,"",location.pathname)});
F.addEventListener("click",e=>{if(e.target===F)F.close()});
F.addEventListener("keydown",e=>{if(e.key==="ArrowRight")F.querySelector("[data-y=s]")?.click();if(e.key==="ArrowLeft")F.querySelector("[data-y=o]")?.click()});
$("rasgele").onclick=()=>{const g=HEP.filter(x=>!x.li.hidden);if(g.length){const x=g[Math.trunc(Math.random()*g.length)];x.e.scrollIntoView({block:"center",behavior:"instant"});cek(x)}};
function rota(){const k=decodeURIComponent(location.hash.slice(1)),x=k.includes("/")&&HEP.find(x=>x.n===k);if(x){x.li.scrollIntoView({block:"center",behavior:"instant"});cek(x)}else if(k)document.getElementById(k)?.scrollIntoView()}
addEventListener("hashchange",rota);rota();
})();
