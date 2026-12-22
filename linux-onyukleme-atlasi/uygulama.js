(()=>{
const {h,s,norm,sema,terim,puan,durgun}=Atlas,$=i=>document.getElementById(i);
/* aşama → [benzetilen süre başlangıcı, süre, kontrol kimde] (tablodaki tipik değerler) */
const Z={guc:[0,.4,"güç kaynağı"],firmware:[.4,4.2,"UEFI"],disk:[4.6,.2,"UEFI"],loader:[4.8,1.1,"systemd-boot"],kernel:[5.9,1.2,"Linux"],initramfs:[7.1,1.6,"/init"],systemd:[8.7,3.1,"PID 1"],oturum:[11.8,1.4,"KWin"],gomulu:null,sorun:null};
const TOP=13.2;
const GUNLUK={
 guc:["+5VSB var","PS_ON# düşük","12V 5V 3.3V kararlı","PWR_OK yüksek","RESET# bırakıldı"],
 firmware:["UEFI  Bellek eğitimi ............ tamam","CPU, PCIe, NVMe, USB taranıyor","BootOrder: 0001, 0003","F2 Kurulum   F12 Önyükleme menüsü"],
 disk:["nvme0n1: GPT, 3 bölüm","p1 ESP vfat   p2 swap   p3 linux"],
 loader:["  Arch Linux (linux)","  Arch Linux (linux-lts)","  UEFI ürün yazılımı ayarları"],
 kernel:["[    0.000000] Linux version 6.18 (gcc 15) #1 SMP PREEMPT_DYNAMIC","[    0.000000] Command line: root=UUID=… rw quiet","[    0.412873] smpboot: Total of 12 processors activated","[    1.181204] Run /init as init process"],
 initramfs:[":: running hook [udev]",":: running hook [encrypt]","A password is required to access the cryptroot volume:","********"],
 systemd:["OK|Mounted /home","OK|Reached target Local File Systems","OK|Started Journal Service","OK|Started Network Manager","OK|Reached target Graphical Interface"],
 oturum:[],
 gomulu:["U-Boot 2026.10","DRAM:  4 GiB","Hit any key to stop autoboot:  0"],
 sorun:["Kernel panic - not syncing: VFS: Unable to mount root fs on unknown-block(0,0)"]};
const piksel=(v,s)=>s("path",{d:"M-6-6H6V6H-6z"},v);
$("g-sema").append(sema({k:"stack",l:["Güç ve ürün yazılımı|PSU → UEFI → POST","Önyükleyici|systemd-boot · GRUB","Çekirdek|açılır, sürücüleri başlatır","initramfs|kök diski bulur, LUKS kilidini açar","systemd (PID 1)|hedefler ve servisler","Masaüstü|SDDM → KWin (Wayland)"]},{jeton:piksel,kw:8.6}),Atlas.anahtar("istek, komut, çalıştırma","yanıt, sonuç","olay, sinyal, devir"));
const KW={guc:8.6,firmware:8.6,disk:8.6,loader:8.6};
const kok=$("asamalar"),cz=$("cizelge");
CATS.forEach(c=>{
  const ts=T.filter(t=>t.c===c.id),g=GUNLUK[c.id];
  const ek=$("t-"+c.id);
  const sec=h("section.asama."+c.id,{id:c.id},
    h("div.ic",
      h("header.a-bas",
        g.length?h("div.gunluk",{"aria-hidden":"true"},g.map((l,i)=>{const [a,b]=l.split("|");return h("span",{style:{"--i":i}},b?[h("i",a),b]:l)})):null,
        h("h2",c.n),h("p",c.i)),
      h("div.pencereler",ts.map(t=>terim(t,{sema:{jeton:piksel,kw:KW[c.id]||7.5}}))),
      ek?ek.content.cloneNode(true):null));
  kok.append(sec);
  const z=Z[c.id];
  cz.append(h("a",{href:"#"+c.id,"data-a":c.id,title:c.n,style:{"flex-grow":z?Math.max(.55,z[1]):.7}},h("span",c.n)));
});
/* ---- saat: kaydırma konumu = açılıştan beri geçen süre ---- */
const gec=$("gecen"),asa=[...document.querySelectorAll(".asama")],link=[...cz.children];
function izle(){
  const y=innerHeight*.45;let k=-1,o=0;
  asa.forEach((a,i)=>{const r=a.getBoundingClientRect();if(r.top<=y){k=i;o=Math.min(1,(y-r.top)/r.height)}});
  link.forEach((l,i)=>{l.style.setProperty("--d",i<k?1:i===k?o:0);l.toggleAttribute("aria-current",i===k)});
  const c=k<0?null:CATS[k].id,z=c&&Z[c];
  document.body.dataset.asama=c||"";
  gec.textContent=!c?"0,000 s":z?(z[0]+z[1]*o).toFixed(3).replace(".",",")+" s  "+z[2]:c==="gomulu"?"kart":"arıza";
}
let bek=0;addEventListener("scroll",()=>{if(!bek)bek=requestAnimationFrame(()=>{bek=0;izle()})},{passive:true});izle();
const yak=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("yandi");yak.unobserve(e.target)}}),{rootMargin:"0px 0px -25% 0px"});
document.querySelectorAll(".gunluk").forEach(g=>yak.observe(g));

/* ---- güç düğmesi ---- */
$("dugme").addEventListener("click",()=>{
  const ac=document.body.classList.toggle("kapali");
  $("dugme").setAttribute("aria-label",ac?"Gücü aç":"Gücü kapat");
  if(!ac)setTimeout(()=>document.querySelector(".zincir").scrollIntoView({behavior:durgun?"auto":"smooth"}),durgun?0:900);
});
if(location.hash){document.body.classList.remove("kapali");document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({behavior:"instant"})}
addEventListener("scroll",()=>{if(scrollY>200)document.body.classList.remove("kapali")},{passive:true});

/* ---- arama ---- */
const q=$("q"),so=$("sonuc"),pn=$("ara"),bt=$("ara-ac");
const ac=v=>{pn.hidden=!v;bt.setAttribute("aria-expanded",v);if(v)q.focus()};
bt.onclick=()=>ac(pn.hidden);
q.addEventListener("input",()=>{const v=norm(q.value.trim());
  const r=v?T.map(t=>[puan(t,v),t]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,8):[];
  so.replaceChildren(...r.map(([,t])=>h("li",h("a",{href:"#"+t.id,onclick:()=>ac(false)},h("b",t.a),h("span",t.tr)))),...(v&&!r.length?[h("li.yok","Uyan kavram yok. Kısaltma, İngilizce ad ya da Türkçe karşılık dene.")]:[]))});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!pn.hidden){ac(false);bt.focus()}if(e.key==="Enter"&&e.target===q)so.querySelector("a")?.click();if(e.key==="/"&&!/INPUT/.test(e.target.tagName)){e.preventDefault();ac(true)}});
})();
