(()=>{
const {h,norm,sema,terim,puan,durgun}=Atlas,$=i=>document.getElementById(i);
const SEMA={kw:7.6,r:0,jeton:(v,s)=>s("path",{d:"M-5-9H5V9H-5z"},v)};
$("g-sema").append(sema({k:"stack",l:["Okuma|satır düzenleyici, geçmiş","Sözcüklere ayırma|tırnaklar, operatörler","Genişletme|{ }  ~  $VAR  $( )  $(( ))","Sözcük bölme ve glob|IFS · * ? [ ]","Yönlendirme ve borular|>  <  2>&1  |","Komut arama|alias · yerleşik · PATH","fork + execve|yeni süreç","wait|çıkış kodu → $?"]},SEMA),Atlas.anahtar("istek, çağrı, girdi","yanıt, çıktı","sinyal, hata, uyarı"));
const EK=[["kabuklar","Kabuklar"],["modern","Modern araçlar"],["kisayollar","Kısayollar"]];
const ck=$("cikti");
$("dizin").append(...CATS.map(c=>h("section",h("h2",h("a",{href:"#"+c.id},c.n)),h("ul",T.filter(t=>t.c===c.id).map(t=>h("li",h("a",{href:"#"+t.id},t.a)))))),
  h("section",h("h2","Tablolar"),h("ul",EK.map(([i,a])=>h("li",h("a",{href:"#"+i},a))))));
CATS.forEach(c=>ck.append(h("section.sayfa",{id:c.id},h("h2",c.n),h("p.bol-i",c.i),T.filter(t=>t.c===c.id).map(t=>terim(t,{sema:SEMA})))));

/* başlıklar kâğıda yazıcı kafasıyla iner */
if(!durgun){const g=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("bas");g.unobserve(e.target)}}),{rootMargin:"0px 0px -12% 0px"});
  document.querySelectorAll(".sayfa>h2,.kapak h1,.t-kod").forEach(e=>{if(e.getBoundingClientRect().top>innerHeight){e.classList.add("bekler");g.observe(e)}else e.classList.add("bas")})}

/* ---- istem: man, ls, grep, cd, history, help, clear ---- */
const fis=$("fis"),k=$("k"),gecmis=[];let gi=0;
const git=id=>{const e=document.getElementById(id);if(!e)return;history.pushState(null,"","#"+id);e.scrollIntoView({behavior:"instant",block:"start"});e.classList.remove("vur");void e.offsetWidth;e.classList.add("vur")};
const bag=t=>h("a",{href:"#"+t.id,onclick:e=>{e.preventDefault();git(t.id);kapat()}},t.a);
const kapat=()=>{fis.hidden=true};
const satir=(...x)=>h("p",...x);
const bul=v=>T.map(t=>[Math.max(puan(t,v),t.id===v?9:0),t]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]);
const bolum=v=>CATS.find(c=>c.id===v)||CATS.find(c=>norm(c.n).includes(v))||null;
const KOM={
  help:()=>[satir(h("b","man <komut>")," sayfasına gider"),satir(h("b","grep <sözcük>")," bütün metinde arar"),satir(h("b","ls [bölüm]")," bölümleri ya da içindekileri listeler"),satir(h("b","cd <bölüm>")," bölüme gider, cd .. ana sayfaya döner"),satir(h("b","history"),", ",h("b","clear"),", ",h("b","exit"))],
  ls:a=>{if(!a)return[satir(...CATS.flatMap(c=>[h("a",{href:"#"+c.id,onclick:e=>{e.preventDefault();git(c.id);kapat()}},c.id+"/"),"  "]))];
    const c=bolum(norm(a.replace(/\/$/,"")));return c?[satir(...T.filter(t=>t.c===c.id).flatMap(t=>[bag(t),"  "]))]:[satir(`ls: '${a}' bölümüne erişilemedi. Bölümler için: ls`)]},
  cd:a=>{if(!a||a==="~"){scrollTo({top:0});return}if(a===".."||a==="/"){location.href="../";return}const c=bolum(norm(a.replace(/\/$/,"")));if(!c)return[satir(`cd: ${a}: Böyle bir bölüm yok`)];git(c.id)},
  man:a=>{if(!a)return[satir("Hangi kılavuz sayfasını istiyorsun? Örnek: man ssh")];const r=bul(norm(a));if(!r.length)return[satir(`${a} için kılavuz girdisi yok. Dene: grep ${a}`)];git(r[0][1].id)},
  grep:a=>{a=(a||"").replace(/^(-\w+\s+)+/,"").replace(/^["']|["']$/g,"");if(!a)return[satir("Kullanım: grep <sözcük>")];const r=bul(norm(a));
    return r.length?[satir(`${r.length} sayfa`),...r.slice(0,14).map(([,t])=>satir(bag(t),"  "+t.o))]:[satir("(çıktı yok, çıkış kodu 1)")]},
  history:()=>gecmis.slice(-12).map((g,i)=>satir(`${i+1}  ${g}`)),
  clear:()=>{kapat()},exit:()=>{location.href="../"},pwd:()=>[satir("/atlas/komut-satiri-atlasi")],whoami:()=>[satir("okur")],
  echo:a=>[satir((a||"").replace(/^["']|["']$/g,""))],sudo:()=>[satir("okur sudoers dosyasında değil. Bu olay bildirilecek.")],
  rm:()=>[satir("rm: kâğıda basılmış satır silinemez")]
};
KOM["?"]=KOM.help;KOM.less=KOM.man;KOM.rg=KOM.grep;KOM.tldr=KOM.man;
function calis(v){
  v=v.trim();if(!v)return;gecmis.push(v);gi=gecmis.length;
  const [ad]=v.split(/\s/,1),arg=v.slice(ad.length).trimStart(),f=Object.hasOwn(KOM,ad)&&KOM[ad];let cik;
  if(f)cik=f(arg);
  else{const r=bul(norm(v));cik=r.length&&r[0][0]>=6?(git(r[0][1].id),null):[satir(`${ad}: komut bulunamadı. `,h("b","help")," yaz.")]}
  if(cik){fis.replaceChildren(satir(h("b","atlas $ "+v)),...cik);fis.hidden=false}else kapat();
}
$("f").addEventListener("submit",e=>{e.preventDefault();calis(k.value);k.value=""});
const ADAY=()=>{const [a,...b]=k.value.split(" ");if(!b.length)return Object.keys(KOM).filter(x=>x.startsWith(a));
  const v=norm(b.join(" "));return(/^(cd|ls)$/.test(a)?CATS.map(c=>c.id):T.map(t=>t.id)).filter(x=>x.startsWith(v)).map(x=>a+" "+x)};
k.addEventListener("keydown",e=>{
  if(e.key==="Tab"&&k.value.trim()){const c=ADAY();if(c.length){e.preventDefault();if(c.length===1)k.value=c[0]+(c[0].includes(" ")?"":" ");
    else{let p=c[0];c.forEach(x=>{while(!x.startsWith(p))p=p.slice(0,-1)});k.value=p;fis.replaceChildren(satir(c.slice(0,40).map(x=>x.split(" ").pop()).join("  ")));fis.hidden=false}}}
  if(e.key==="ArrowUp"&&gi>0){e.preventDefault();k.value=gecmis[--gi]}
  if(e.key==="ArrowDown"&&gi<gecmis.length){e.preventDefault();k.value=gecmis[++gi]||""}
  if(e.key==="Escape")kapat();
});
document.querySelectorAll(".dene").forEach(b=>b.onclick=()=>calis(b.dataset.k));
document.addEventListener("keydown",e=>{if(e.key==="/"&&e.target!==k){e.preventDefault();k.focus()}});
if(location.hash)document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({behavior:"instant"});
})();
