/* Paylaşım görselleri (1200×630). Kullanım: site 8099'da yayındayken  node araclar/kapak-uret.cjs  (playwright gerekir) */
const {chromium}=require("playwright");
const S=[["","atlas"],["arayuz-atlasi/","arayuz-atlasi","document.querySelector('.harita-kap').scrollIntoView();scrollBy(0,-90)"],["acik-kaynak-repo-atlasi/","acik-kaynak-repo-atlasi","scrollTo(0,60)"],["dijital-diller-atlasi/","dijital-diller-atlasi"],["bilgisayar-mimarisi-atlasi/","bilgisayar-mimarisi-atlasi"],["linux-onyukleme-atlasi/","linux-onyukleme-atlasi","document.body.classList.remove('kapali')"],["linux-dosya-sistemi-atlasi/","linux-dosya-sistemi-atlasi"],["komut-satiri-atlasi/","komut-satiri-atlasi"]];
(async()=>{const b=await chromium.launch();await Promise.all(S.map(async([u,ad,js])=>{
  const p=await b.newPage({viewport:{width:1200,height:630}});await p.goto("http://localhost:8099/"+u);await p.waitForTimeout(1200);if(js)await p.evaluate(js);await p.waitForTimeout(1400);
  await p.screenshot({path:`ortak/kapak/${ad}.jpg`,type:"jpeg",quality:82})}));await b.close()})().catch(e=>{console.error(e);process.exit(1)});
