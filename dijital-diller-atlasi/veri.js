(()=>{
const c = String.raw;
const LEVELS = [
  ["L6","Bildirimsel diller","SQL · HTML · CSS · YAML · DSL'ler","f-sorgu"],
  ["L5","Uygulama ve betik dilleri","Python · Java · JS · Bash","f-yuksek"],
  ["L4","Sistem ve GPU dilleri","C · C++ · Rust · Zig · GLSL","f-sistem"],
  ["L3","Ara diller, bayt kod","LLVM IR · JVM · Wasm · eBPF","f-ara"],
  ["L2","Assembly","x86 · ARM · RISC-V","f-asm"],
  ["L1","Makine kodu, kodlamalar","opcode baytları · UTF-8","f-makine"],
  ["L0","Devre tanımlama","Verilog · VHDL · Chisel","f-hdl"]
];

const F = [
{id:"f-makine",grp:"Donanıma yakın",lv:"L1",name:"Makine dili",tags:["Doğrudan yürütülür"],
lead:"İşlemcinin anladığı tek dil: bellekteki ikili sayılar. Her komut bir işlem kodu (opcode) ve işlenenlerden oluşur. Komut kümesi mimarisi (ISA) hangi bit dizisinin ne anlama geldiğini tanımlar.",
flow:["Getir: program sayacındaki (PC) adresten komut okunur","Çöz: opcode ve işlenen alanları ayrılır","Yürüt: ALU, yazmaç veya bellek işlemi","Geri yaz: sonuç yazmaca veya belleğe","PC ilerler ya da dallanır"],
subs:[["CISC","Karmaşık, değişken uzunluklu komutlar; tek komut bellekten okuyup hesap yapabilir.","x86, x86-64"],
["RISC","Sabit uzunluklu basit komutlar; belleğe yalnızca load/store ile erişilir.","ARM (AArch64), RISC-V, MIPS, PowerPC"],
["VLIW / DSP","Tek komut kelimesinde paralel çalışan birden çok işlem; zamanlamayı derleyici yapar.","Itanium, TI C6000, Qualcomm Hexagon"],
["Mikrokod","CISC komutlarını işlemcinin içinde daha küçük adımlara bölen gizli katman.","Intel ve AMD mikrokod güncellemeleri"],
["GPU komut kümeleri","Binlerce çekirdekte aynı komutu yürüten SIMT komut kümeleri.","NVIDIA SASS, AMD RDNA ISA"]],
cap:"x86-64: Linux'ta programı 0 koduyla sonlandıran baytlar",
code:c`B8 3C 00 00 00   ; mov eax, 60   (exit sistem çağrısı)
31 FF            ; xor edi, edi  (dönüş kodu 0)
0F 05            ; syscall`},

{id:"f-asm",grp:"Donanıma yakın",lv:"L2",name:"Assembly dilleri",tags:["Çevrilir (assembler)"],
lead:"Makine kodunun insan tarafından okunabilir hali. Her satır genelde tek bir makine komutuna karşılık gelir ve isimler (mnemonic), etiketler ve yönergeler (directive) içerir. Her işlemci ailesinin kendi assembly dili vardır.",
flow:["Kaynak .s / .asm dosyası","Assembler: mnemonic → opcode, etiket → adres","Nesne dosyası: kod + sembol tablosu + yer değiştirme kayıtları","Bağlayıcı (linker) dosyaları birleştirip adresleri çözer","Çalıştırılabilir dosya: ELF, PE veya Mach-O"],
subs:[["x86 Intel sözdizimi","Hedef önce yazılır: mov eax, 1.","NASM, MASM, FASM"],
["x86 AT&T sözdizimi","Kaynak önce yazılır, yazmaçlar % önekli: movl $1, %eax.","GNU as (GAS)"],
["ARM / Thumb","32 ve 16 bit karışık kodlama; gömülü sistemlerde yaygın.","Cortex-M (STM32), AArch64"],
["RISC-V","Açık ve modüler komut kümesi; uzantılar harflerle eklenir (I, M, A, F, D, C, V).","RV32I, RV64GC"],
["Makro assembler","Makro, koşullu derleme ve yapılarla üst düzey kolaylık.","MASM, NASM makroları"],
["Satır içi assembly","C veya Rust kodunun içine gömülen assembly blokları.","asm!(), __asm__"]],
cap:"RISC-V: iki sayıyı toplayıp döndüren fonksiyon",
code:c`topla:
    add  a0, a0, a1   # a0 = a0 + a1
    ret               # çağırana dön`},

{id:"f-ara",grp:"Donanıma yakın",lv:"L3",name:"Ara diller ve bayt kod",tags:["Derleyici içi","Sanal makine"],
lead:"Kaynak dil ile makine kodu arasında duran, belirli bir işlemciye bağlı olmayan diller. Derleyicinin ön yüzünü (dil) arka yüzünden (işlemci) ayırırlar; böylece aynı ara temsil birçok mimariye çevrilebilir.",
flow:["Ön yüz kaynak kodu ara temsile (IR) çevirir","Mimariden bağımsız optimizasyonlar uygulanır","Ya hedef makine koduna derlenir (AOT)","Ya da sanal makinede yorumlanır veya JIT ile derlenir"],
subs:[["SSA tabanlı IR","Her değişkene yalnızca bir kez değer atanır; optimizasyonu kolaylaştırır.","LLVM IR, GCC GIMPLE, MLIR"],
["Yığın tabanlı bayt kod","İşlemler değerleri bir yığından alır, sonucu yığına koyar.","JVM bytecode, .NET CIL, CPython bytecode"],
["WebAssembly","Tarayıcıda ve dışında çalışan güvenli, taşınabilir ikili format.","Wasm, WASI"],
["eBPF","Linux çekirdeğinde doğrulanarak çalışan küçük programlar: ağ, izleme, güvenlik.","bpftrace, XDP, Cilium"],
["GPU ara dilleri","Sürücünün ekran kartına özel koda çevirdiği ara format.","SPIR-V, NVIDIA PTX, DXIL"]],
cap:"LLVM IR: toplama fonksiyonu",
code:c`define i32 @topla(i32 %a, i32 %b) {
entry:
  %t = add nsw i32 %a, %b
  ret i32 %t
}`},

{id:"f-sistem",grp:"Genel programlama",lv:"L4",name:"Sistem programlama dilleri",tags:["Derlenir (AOT)"],
lead:"Donanıma yakın çalışan, bellek düzenini ve performansı programcıya bırakan diller. İşletim sistemleri, sürücüler, gömülü yazılım, tarayıcı motorları ve oyun motorları bu dillerle yazılır.",
flow:["Kaynak kod (.c, .rs, .zig)","Ön işleme ve makro açılımı","Derleyici: AST → IR → makine kodu","Bağlayıcı: nesne dosyaları + kütüphaneler","Yerel ikili dosya; çalışma zamanı yükü az ya da hiç yok"],
subs:[["C","Taşınabilir assembly gibi; işaretçiler ve elle bellek yönetimi (malloc / free).","Linux çekirdeği, gömülü firmware"],
["C++","C üzerine sınıflar, şablonlar ve RAII; sıfır maliyetli soyutlamalar.","Oyun motorları, Qt, Chromium"],
["Rust","Sahiplik ve ödünç alma denetimiyle çöp toplayıcısız bellek güvenliği.","Linux sürücüleri, CLI araçları"],
["Zig","C ile doğrudan çalışan, gizli kontrol akışı olmayan, derleme anında kod çalıştırabilen dil.","Araç zincirleri, oyunlar"],
["Go","Sade sözdizimi, çöp toplayıcı ve goroutine'ler; tek statik ikili üretir.","Docker, Kubernetes"],
["Ada / SPARK","Güvenlik kritik sistemler için sıkı tip sistemi ve biçimsel doğrulama.","Havacılık, demiryolu"]],
cap:"Rust: sahiplik kuralı derleme anında denetlenir",
code:c`fn main() {
    let ad = String::from("atlas");
    let baska = ad;           // sahiplik taşındı
    // println!("{ad}");      // derleme hatası: ad artık geçersiz
    println!("{baska}");
}`},

{id:"f-yuksek",grp:"Genel programlama",lv:"L5",name:"Yüksek seviye uygulama dilleri",tags:["Bayt kod + JIT","Derlenir"],
lead:"Uygulama geliştirmek için tasarlanmış, bellek yönetimini çöp toplayıcıya veya referans sayımına bırakan, zengin standart kütüphanelere sahip diller.",
flow:["Kaynak kod derleyiciden geçer","Bayt koda (JVM, .NET) veya yerel koda (Swift) çevrilir","Sanal makine sınıfları yükler ve doğrular","Önce yorumlar, sık çalışan kodu JIT ile derler","Çöp toplayıcı kullanılmayan nesneleri temizler"],
subs:[["JVM dilleri","Java bayt koduna derlenip her platformda çalışan diller.","Java, Kotlin, Scala, Clojure, Groovy"],
[".NET dilleri","CIL'e derlenir, CLR üzerinde JIT veya AOT ile çalışır.","C#, F#, VB.NET"],
["Apple ekosistemi","LLVM ile yerel koda derlenir; otomatik referans sayımı (ARC).","Swift, Objective-C"],
["Çok platformlu UI dilleri","Geliştirmede JIT, yayında AOT derleme.","Dart (Flutter)"],
["Python","Hem betik hem genel amaçlı; CPython bayt koda derleyip yorumlar.","Veri bilimi, yapay zekâ, otomasyon"]],
cap:"Kotlin: veri sınıfı ve null güvenliği",
code:c`data class Dil(val ad: String, val yil: Int)

fun main() {
    val d: Dil? = Dil("Kotlin", 2011)
    println(d?.ad ?: "bilinmiyor")
}`},

{id:"f-betik",grp:"Genel programlama",lv:"L5",name:"Betik (script) dilleri",tags:["Yorumlanır"],
lead:"Derleme adımı olmadan yazılıp hemen çalıştırılan diller. Başka programları birbirine bağlamak, işleri otomatikleştirmek ve sistem yönetimi için kullanılır.",
flow:["Betik dosyası; #! satırı yorumlayıcıyı seçer","Yorumlayıcı satırları ayrıştırır","Bayt koda veya ağaca dönüştürür","Komutları sırayla yürütür, dış programları çağırır","Çıktı, dönüş kodu ve boru hatları (pipe)"],
subs:[["Kabuk dilleri","Komut satırı ve süreç yönetimi; boru hattı ve yönlendirme.","Bash, Zsh, Fish, POSIX sh, PowerShell, Nushell"],
["Genel betik dilleri","Zengin kütüphaneli, dinamik tipli diller.","Python, Ruby, Perl, PHP"],
["Gömülebilir diller","Bir programın içine yerleştirilip eklenti ve yapılandırma için kullanılır.","Lua, Tcl, QuickJS, Rhai"],
["Metin işleme dilleri","Satır satır akan metin üzerinde desen ve dönüşüm.","awk, sed"],
["Toplu iş dilleri","Ardışık komut dosyaları.","Windows .bat / .cmd, JCL"]],
cap:"Bash: en çok yer kaplayan 5 klasör",
code:c`#!/usr/bin/env bash
set -euo pipefail
du -sh -- */ 2>/dev/null | sort -rh | head -n 5`},

{id:"f-paradigma",grp:"Genel programlama",lv:"L5",name:"Paradigma aileleri",tags:["Kavramsal"],
lead:"Diller yalnızca seviyeye göre değil, problemi nasıl tarif ettiklerine göre de gruplanır. Çoğu modern dil birden fazla paradigmayı birlikte destekler.",
flow:["İmperatif: durumu adım adım değiştir","Bildirimsel: ne istediğini söyle, yolu sisteme bırak","Fonksiyonel: değerleri fonksiyonlarla dönüştür","Mantıksal: gerçek ve kurallardan sonuç çıkar"],
subs:[["Prosedürel","Fonksiyonlara bölünmüş adım adım komutlar.","C, Pascal, Fortran, COBOL"],
["Nesne yönelimli","Veri ve davranış nesnelerde birleşir; kapsülleme, kalıtım, çok biçimlilik.","Java, C#, Smalltalk, Python"],
["Fonksiyonel","Saf fonksiyonlar, değişmez veri, yüksek mertebeden fonksiyonlar; bazıları tembel değerlendirir.","Haskell, OCaml, F#, Elm, Lisp, Clojure"],
["Mantıksal","Gerçekler ve kurallar yazılır; motor birleştirme (unification) ve geri izlemeyle sorguyu çözer.","Prolog, Datalog, Mercury"],
["Aktör / eşzamanlı","Bağımsız süreçler mesajlaşır, paylaşılan bellek yoktur.","Erlang, Elixir, Pony"],
["Dizi programlama","İşlemler tüm dizilere aynı anda uygulanır.","APL, J, K"],
["Yığın tabanlı","Değerler yığına konur, kelimeler yığından alır (ters Leh gösterimi).","Forth, PostScript, Factor"],
["Ezoterik","Dil tasarımının sınırlarını denemek için yazılmış oyuncak diller.","Brainfuck, Befunge, Whitespace"]],
cap:"Aynı iş üç paradigmada: 1'den 5'e karelerin toplamı (55)",
code:c`-- Haskell (fonksiyonel)
sum (map (^2) [1..5])

% Prolog (mantıksal)
kt(0, 0).
kt(N, T) :- N > 0, M is N-1, kt(M, T0), T is T0 + N*N.

# Python (imperatif)
t = 0
for i in range(1, 6):
    t += i * i`},

{id:"f-web",grp:"Web ve belge",lv:"L5",name:"Web dilleri",tags:["JIT","Yorumlanır"],
lead:"Tarayıcıda ve web sunucularında çalışan diller. Tarayıcı HTML, CSS ve JavaScript'i birlikte işleyerek sayfayı ekrana çizer; sunucu tarafı diller bu sayfaları üretir veya API sunar.",
flow:["HTML ayrıştırılır → DOM ağacı","CSS ayrıştırılır → CSSOM","JS motoru (V8, SpiderMonkey) kodu JIT ile derler","DOM + CSSOM → render ağacı → yerleşim","Boyama ve katman birleştirme → ekran"],
subs:[["İstemci betik dilleri","Tarayıcının yerel olarak çalıştırdığı tek betik dili JavaScript'tir; TypeScript tiplerle yazılıp JS'e derlenir.","JavaScript, TypeScript"],
["JS'e derlenen diller","Başka dillerden JavaScript üreten transpiler'lar.","Elm, ReScript, ClojureScript"],
["WebAssembly hedefleri","Rust, C++ veya Go kodu tarayıcıda neredeyse yerel hızda çalışır.","Rust → Wasm, Emscripten"],
["Sunucu tarafı","İstekleri işleyip HTML veya JSON üreten diller.","PHP, Node.js / Deno / Bun, Python, Ruby, Go"],
["Şablon dilleri","HTML içine değişken ve döngü yerleştirir.","Jinja, Twig, Handlebars, EJS, Liquid"],
["Bileşen dilleri","HTML, CSS ve JS'i tek dosyada birleştiren derlenen biçimler.","JSX / TSX, Vue SFC, Svelte"]],
cap:"TypeScript: tipler derleme anında silinir, geriye JS kalır",
code:c`type Dil = { ad: string; yil: number };

const diller: Dil[] = [{ ad: "TypeScript", yil: 2012 }];
diller.forEach(d => console.log(d.ad, d.yil));`},

{id:"f-isaret",grp:"Web ve belge",lv:"L6",name:"İşaretleme (markup) dilleri",tags:["Bildirimsel"],
lead:"Metnin yapısını ve anlamını etiketlerle işaretleyen diller. Hesaplama yapmazlar: bir ayrıştırıcı belgeyi ağaca dönüştürür, başka bir program bu ağacı görüntüler veya işler.",
flow:["Ham metin + etiketler","Ayrıştırıcı açılış ve kapanış etiketlerini eşler","Belge ağacı (DOM, AST) oluşur","Görüntüleyici veya dönüştürücü ağacı işler","Ekran, PDF veya HTML çıktısı"],
subs:[["Web işaretleme","Tarayıcının görüntülediği belge yapısı.","HTML, XHTML"],
["Genel amaçlı işaretleme","Kendi etiketlerini tanımlayabildiğin yapısal belge.","XML, SGML"],
["Hafif işaretleme","Düz metne yakın, okunması kolay sözdizimi.","Markdown, reStructuredText, AsciiDoc, Org-mode"],
["Dizgi (typesetting)","Matematik ve akademik belgeler için hassas sayfa düzeni.","LaTeX, TeX, Typst, groff"],
["Vektör ve formül","Şekilleri veya formülleri XML ile tanımlar.","SVG, MathML"]],
cap:"HTML: her etiket ağaçta bir düğüm olur",
code:c`<article>
  <h1>Dijital Diller</h1>
  <p>Her etiket ağaçta bir <em>düğüm</em> olur.</p>
</article>`},

{id:"f-stil",grp:"Web ve belge",lv:"L6",name:"Stil ve dönüşüm dilleri",tags:["Bildirimsel"],
lead:"Belgenin içeriğine değil görünümüne veya biçimine karar veren diller. Seçicilerle öğeleri bulur, kurallarla onlara özellik atar.",
flow:["Kurallar okunur: seçici + bildirimler","Her öğe için eşleşen seçiciler bulunur","Kaskad: köken, özgüllük ve sıra ile kazanan seçilir","Kalıtım: bazı değerler ebeveynden gelir","Hesaplanan stil yerleşime aktarılır"],
subs:[["CSS","Web sayfalarının stili; seçiciler, kutu modeli, flex ve grid düzeni.","CSS3, @layer, kapsayıcı sorguları"],
["CSS ön işlemcileri","Değişken, iç içe kural ve fonksiyon ekleyip CSS'e derlenir.","Sass / SCSS, Less, Stylus"],
["Son işleme ve yardımcı sınıflar","CSS'i eklentilerle dönüştürür veya hazır sınıflardan üretir.","PostCSS, Tailwind CSS"],
["XML dönüşüm","XML belgelerini başka XML, HTML veya metne dönüştürür.","XSLT, XSL-FO"],
["Masaüstü arayüz stili","Uygulama arayüzlerine CSS benzeri stil.","Qt QSS, GTK CSS"]],
cap:"CSS: daha özgül seçici kazanır",
code:c`p        { color: gray; }   /* özgüllük 0,0,1 */
.not p   { color: navy; }   /* 0,1,1 */
#ana p   { color: teal; }   /* 1,0,1 → kazanır */`},

{id:"f-veri",grp:"Veri ve sorgu",lv:"L6",name:"Veri ve serileştirme formatları",tags:["Veri formatı"],
lead:"Bellekteki yapıları (nesne, liste, sayı) dosyaya yazmak veya ağ üzerinden göndermek için kullanılan formatlar. Serileştirme yapıyı bayta, ters işlem bayttan yeniden yapıya çevirir.",
flow:["Bellekteki nesne","Serileştirici alanları sırayla kodlar","Metin veya ikili bayt akışı","Dosya, ağ veya mesaj kuyruğu","Alıcı ayrıştırır ve yapıyı yeniden kurar"],
subs:[["Metin tabanlı","İnsan okuyabilir, hata ayıklaması kolay.","JSON, YAML, TOML, INI, XML"],
["Tablo verisi","Satır ve sütunlar.","CSV, TSV"],
["İkili, şemasız","JSON'a benzer ama daha küçük ve hızlı.","MessagePack, CBOR, BSON"],
["İkili, şemalı","Önce şema yazılır, koddan sınıflar üretilir; hızlı ve sürümlenebilir.","Protocol Buffers, Avro, Thrift, Cap'n Proto, FlatBuffers"],
["Sütunlu analitik","Büyük veri için sütun bazlı, sıkıştırılmış saklama.","Parquet, ORC, Apache Arrow"],
["Şema dilleri","Verinin hangi biçimde olması gerektiğini tanımlar.","JSON Schema, XSD, OpenAPI"]],
cap:"Aynı veri JSON ve TOML'da",
code:c`{ "proje": "atlas", "sayfalar": 3, "acik": true }

proje = "atlas"
sayfalar = 3
acik = true`},

{id:"f-sorgu",grp:"Veri ve sorgu",lv:"L6",name:"Sorgu dilleri",tags:["Bildirimsel"],
lead:"Veriye nasıl ulaşılacağını değil, hangi verinin istendiğini tarif eden diller. Motor sorguyu bir çalışma planına çevirir ve en ucuz yolu seçer.",
flow:["Sorgu metni ayrıştırılır","Mantıksal plan: ilişkisel cebir ağacı","Optimizatör: indeks, birleştirme sırası, maliyet tahmini","Fiziksel plan yürütülür","Sonuç kümesi döner"],
subs:[["SQL ve lehçeleri","İlişkisel tablolarda seçme, birleştirme ve gruplama.","PostgreSQL, MySQL, SQLite, T-SQL, PL/SQL"],
["Graf sorgu dilleri","Düğüm ve kenarlar üzerinde desen eşleme.","Cypher, GQL, Gremlin, SPARQL"],
["API sorgu dilleri","İstemci hangi alanları istediğini tek sorguda belirtir.","GraphQL, OData"],
["Belge yolu dilleri","JSON veya XML ağacında gezinme.","jq, JSONPath, XPath, XQuery"],
["Zaman serisi ve log","Metrik ve log sorgulama.","PromQL, LogQL, Flux, KQL"],
["Arama dilleri","Tam metin arama ifadeleri.","Lucene, Elasticsearch Query DSL"]],
cap:"SQL: ne istediğini yaz, motor yolunu seçer",
code:c`SELECT paradigma, COUNT(*) AS dil_sayisi
FROM diller
WHERE yil >= 2000
GROUP BY paradigma
ORDER BY dil_sayisi DESC;`},

{id:"f-protokol",grp:"Veri ve sorgu",lv:"L6",name:"Protokol ve komut dilleri",tags:["Mesaj dili"],
lead:"Cihazların ve programların birbirleriyle konuşurken uyduğu biçimsel kurallar. Her mesajın sözdizimi (hangi alan nerede) ve anlamı (hangi yanıt beklenir) protokolde tanımlıdır.",
flow:["İstemci bağlantı açar (TCP, seri port, radyo)","Protokol dilinde istek gönderir","Karşı taraf mesajı ayrıştırır, durum makinesine göre işler","Durum kodu ve gövdeyle yanıt verir","Bağlantı kapanır ya da sürer"],
subs:[["Metin tabanlı uygulama protokolleri","Okunabilir komut ve yanıt satırları.","HTTP/1.1, SMTP, IMAP, FTP, IRC"],
["İkili protokoller","Kompakt çerçeveler, daha az bant genişliği.","HTTP/2, HTTP/3 (QUIC), MQTT, gRPC"],
["Cihaz komut dilleri","Modem ve ölçüm cihazlarını yönetir.","AT komutları, SCPI"],
["Endüstriyel protokoller","Sensör, PLC ve araç içi haberleşme.","Modbus, CAN, OPC UA"],
["Arayüz tanımlama dilleri (IDL)","Bir servisin hangi mesajları kabul ettiğini tanımlar.","Protobuf IDL, OpenAPI, AsyncAPI"]],
cap:"HTTP/1.1: ham istek metni",
code:c`GET /atlas/ HTTP/1.1
Host: example.com
Accept: text/html`},

{id:"f-hdl",grp:"Özel alanlar",lv:"L0",name:"Donanım tanımlama dilleri (HDL)",tags:["Sentezlenir"],
lead:"Yazılım değil devre tarif eden diller. Kod sırayla çalışmaz: her satır aynı anda var olan donanımı (kapılar, flip-flop'lar, kablolar) tanımlar. Sonuç FPGA'ya yüklenir veya çip olarak üretilir.",
flow:["RTL kodu (yazmaç transfer seviyesi)","Simülasyon: dalga formlarıyla doğrulama","Sentez: kapı seviyesinde netlist","Yerleştirme ve yönlendirme (place & route)","FPGA bitstream'i veya ASIC maskesi"],
subs:[["Klasik HDL","Endüstri standardı iki dil.","VHDL, Verilog"],
["Doğrulama odaklı","Sınıflar, kısıtlı rastgele test ve iddialar (assertion).","SystemVerilog, UVM"],
["Gömülü HDL üreteçleri","Bir yazılım dili içinde devre üretir.","Chisel (Scala), SpinalHDL, Amaranth (Python), Clash (Haskell)"],
["Yüksek seviye sentez (HLS)","C veya C++ kodunu devreye çevirir.","Vitis HLS, Intel HLS"],
["Devre ara dilleri","Araçlar arasında ortak ara gösterim.","FIRRTL, CIRCT"]],
cap:"Verilog: her saat kenarında artan 8 bitlik sayaç",
code:c`module sayac(input clk, input rst, output reg [7:0] q);
  always @(posedge clk)
    if (rst) q <= 8'd0;
    else     q <= q + 1;
endmodule`},

{id:"f-shader",grp:"Özel alanlar",lv:"L4",name:"Shader ve GPU dilleri",tags:["Derlenir (GPU)"],
lead:"Ekran kartında binlerce çekirdekte aynı anda çalışan küçük programlar için kullanılır. Bir shader tek bir köşe noktası veya piksel için yazılır; GPU onu milyonlarca kez paralel çalıştırır.",
flow:["Köşe (vertex) shader noktaları ekran uzayına taşır","Rasterleştirme: üçgenler piksellere bölünür","Parça (fragment) shader her pikselin rengini hesaplar","Derinlik testi ve karıştırma (blending)","Çerçeve tamponu → ekran"],
subs:[["Grafik shader dilleri","Grafik API'lerinin kendi dilleri.","GLSL (OpenGL / Vulkan), HLSL (DirectX), MSL (Metal), WGSL (WebGPU)"],
["Ara formatlar","Shader'ların sürücüye verildiği ikili biçim.","SPIR-V, DXIL"],
["Genel amaçlı GPU (GPGPU)","Grafik dışı paralel hesaplama: yapay zekâ, simülasyon.","CUDA, OpenCL, SYCL, HIP"],
["Hesaplama shader'ları","Grafik hattı dışında çalışan iş parçacığı grupları.","Compute shader (GLSL, HLSL, WGSL)"],
["Yapay zekâ çekirdek dilleri","Tensör işlemleri için GPU çekirdeği yazmayı kolaylaştırır.","Triton, Mojo"]],
cap:"GLSL: ekranı soldan sağa renk geçişiyle boyayan fragment shader",
code:c`#version 330 core
out vec4 renk;
uniform vec2 cozunurluk;

void main() {
    vec2 uv = gl_FragCoord.xy / cozunurluk;
    renk = vec4(uv.x, 0.4, 1.0 - uv.x, 1.0);
}`},

{id:"f-dsl",grp:"Özel alanlar",lv:"L6",name:"Alana özgü diller (DSL)",tags:["Bildirimsel","Yorumlanır"],
lead:"Tek bir problem alanı için tasarlanmış küçük diller. Genel amaçlı bir dil kadar güçlü değildir, ama kendi alanında çok daha kısa ve açık ifade sağlar.",
flow:["Kurallar alanın terimleriyle yazılır","Araç dosyayı ayrıştırır","Bağımlılık grafiği veya hedef durum modeli kurar","Hedefe ulaşmak için gereken eylemleri planlar","Komutları çalıştırır veya çıktı üretir"],
subs:[["Derleme sistemleri","Hangi dosyanın neye bağlı olduğunu tanımlar, yalnızca değişeni yeniden derler.","Make, CMake, Meson, Ninja, Bazel"],
["Altyapı ve yapılandırma","Sunucu, konteyner ve paketlerin istenen durumunu tanımlar.","Terraform (HCL), Nix, Dockerfile, Ansible, Kubernetes YAML"],
["Desen eşleme","Metinde arama ve doğrulama için düzenli ifadeler.","Regex (PCRE, POSIX), glob"],
["Bilimsel ve istatistik","Matris, veri çerçevesi ve sayısal hesaplama.","R, MATLAB, Julia, Octave"],
["Diyagram dilleri","Metinden diyagram üretir.","Graphviz DOT, Mermaid, PlantUML, D2"],
["Sistem yapılandırması","Servis ve sunucu ayarları.","systemd unit, nginx.conf, udev kuralları"],
["Dilbilgisi tanımlama","Başka dillerin sözdizimini tanımlar, ayrıştırıcı üretir.","BNF / EBNF, ANTLR, Tree-sitter, PEG"]],
cap:"Makefile: hedef, bağımlılık ve tarif",
code:c`program: main.o util.o
	cc -o program main.o util.o

%.o: %.c
	cc -c $< -o $@`},

{id:"f-gorsel",grp:"Özel alanlar",lv:"L6",name:"Görsel ve blok tabanlı diller",tags:["Yorumlanır","Derlenir"],
lead:"Kod yazmak yerine blok, kutu ve bağlantı yerleştirerek program kurulan diller. Program bir grafiktir: düğümler işlemleri, kenarlar veri veya kontrol akışını gösterir.",
flow:["Bloklar veya düğümler yerleştirilir","Editör grafiği kaydeder (JSON, XML)","Grafik yorumlanır ya da metin koda çevrilir","Veri akışı: girdisi hazır olan düğüm çalışır","Sonuç ekrana, cihaza veya sahneye gider"],
subs:[["Eğitim dilleri","Yapboz parçası gibi birbirine geçen bloklar.","Scratch, Blockly, MakeCode, Snap!"],
["Veri akışı (dataflow)","Kablolarla bağlanan işlem kutuları.","LabVIEW, Node-RED, Max/MSP, Pure Data"],
["Oyun motoru betikleri","Olay ve düğüm tabanlı oyun mantığı.","Unreal Blueprints"],
["Model tabanlı tasarım","Kontrol sistemleri blok diyagramla modellenir, kod üretilir.","Simulink, Modelica"],
["PLC dilleri (IEC 61131-3)","Fabrika otomasyonu: merdiven diyagramı (LD), fonksiyon blok diyagramı (FBD), sıralı fonksiyon şeması (SFC), yapısal metin (ST).","Siemens TIA Portal, CODESYS"],
["Shader ve materyal grafikleri","Düğümlerle görsel efekt ve materyal.","Blender Shader Nodes, Unity Shader Graph"]],
cap:"PLC yapısal metin (ST): motor başlat / durdur",
code:c`IF Baslat AND NOT Durdur THEN
    Motor := TRUE;
ELSIF Durdur THEN
    Motor := FALSE;
END_IF;`},

{id:"f-sozlesme",grp:"Özel alanlar",lv:"L5",name:"Akıllı sözleşme dilleri",tags:["Derlenir (sanal makine)"],
lead:"Blok zinciri üzerinde çalışan, her düğümün aynı sonucu bulması gereken deterministik programlar. Her işlem 'gas' ile ücretlendirilir; kod yayınlandıktan sonra genelde değiştirilemez.",
flow:["Sözleşme kaynak kodu","Derleyici sanal makine bayt kodu üretir (EVM, MoveVM)","Bayt kod bir işlemle zincire yüklenir","Her düğüm çağrıyı aynı şekilde yürütür, gas düşülür","Durum değişikliği bloğa yazılır"],
subs:[["EVM dilleri","Ethereum Sanal Makinesi için.","Solidity, Vyper, Yul"],
["Kaynak odaklı diller","Varlıkları kopyalanamaz kaynak tipleriyle modeller.","Move (Aptos, Sui)"],
["Genel dil + SDK","Genel bir dille yazılıp zincirin bayt koduna derlenir.","Rust (Solana), ink! (Polkadot)"],
["Doğrulamaya uygun diller","Matematiksel kanıta elverişli tasarım.","Michelson (Tezos), Plutus (Cardano)"]],
cap:"Solidity: basit sayaç sözleşmesi",
code:c`// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Sayac {
    uint256 public deger;
    function artir() external { deger += 1; }
}`},

{id:"f-sayfa",grp:"Özel alanlar",lv:"L6",name:"Sayfa tanımlama ve makine kontrol dilleri",tags:["Cihazda yorumlanır"],
lead:"Yazıcıya, çiziciye, CNC tezgâhına veya 3D yazıcıya ne çizeceğini ya da nereye hareket edeceğini söyleyen diller. Cihazdaki yorumlayıcı komutları piksellere veya fiziksel harekete çevirir.",
flow:["Uygulama çıktıyı komutlara çevirir (sürücü, dilimleyici)","Komut dosyası cihaza gönderilir","Cihazın yorumlayıcısı satırları okur","Rasterleştirme veya hareket planlama","Kâğıda baskı ya da motor hareketi"],
subs:[["Sayfa tanımlama","Sayfadaki metni, yazı tiplerini ve vektörleri tanımlar.","PostScript, PDF, PCL, XPS"],
["Etiket yazıcı dilleri","Barkod ve etiket düzeni.","ZPL, EPL, TSPL"],
["CNC ve 3D baskı","Eksen hareketleri, hız ve sıcaklık komutları.","G-code, M-code"],
["Çizici dilleri","Kalemli çizicilere vektör komutları.","HPGL"],
["Fiş yazıcıları","Termal yazıcı kontrol kodları.","ESC/POS"]],
cap:"G-code: 3D yazıcıda 20 mm'lik kare",
code:c`G21              ; birim: milimetre
G90              ; mutlak koordinat
G1 X0  Y0  F1500 ; başlangıç noktası
G1 X20 Y0  E1.0  ; E: itilen filament
G1 X20 Y20 E2.0
G1 X0  Y20 E3.0
G1 X0  Y0  E4.0`},

{id:"f-kodlama",grp:"Temeller",lv:"L1",name:"Kodlama ve sayı sistemleri",tags:["Kodlama"],
lead:"Bilgiyi bitlere dönüştürme kuralları. Kendi başlarına programlama dili değildir, ama her dijital dilin üzerine kurulduğu zemindir: metin, sayı ve ikili veri sonunda bu kodlamalarla saklanır.",
flow:["Karakter veya sayı","Kod noktası ya da sayısal değer belirlenir","Kodlama kuralı onu bayt dizisine çevirir","Saklanır veya iletilir","Alıcı aynı kuralla geri çözer"],
subs:[["Sayı tabanları","Aynı değerin farklı gösterimleri.","İkili (2), sekizli (8), onluk (10), onaltılık (16)"],
["Tamsayı ve kayan nokta","İşaretli tamsayılar için ikiye tümleyen, ondalıklılar için IEEE 754.","int8 … int64, float32, float64"],
["Karakter kodlamaları","Karakter ↔ sayı tabloları.","ASCII, ISO-8859-9, Windows-1254, Unicode"],
["Unicode dönüşüm biçimleri","Unicode kod noktalarını bayta çevirir.","UTF-8, UTF-16, UTF-32"],
["Metin içinde ikili veri","İkili veriyi metin kanalında taşır.","Base64, Base32, Hex, URL (percent) kodlama"],
["Hata denetimi ve sıkıştırma","Bozulmayı yakalar, boyutu küçültür.","CRC, Hamming kodu, Huffman, DEFLATE"]],
cap:"'ş' harfinin bitlere yolculuğu",
code:c`Karakter     : ş
Unicode      : U+015F
İkili        : 101 0101 1111
UTF-8        : 110 00101   10 011111   →  C5 9F
Windows-1254 : FE`}
];
window.LEVELS=LEVELS;window.F=F;
})();
