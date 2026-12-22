window.CATS=[
 {id:"guc",n:"Güç ve donanım hazırlığı",i:"İşletim sistemi bir yana, işlemcinin ilk komutu çalıştırmasından bile önce olanlar: güç rayları, reset sinyali ve ana çekirdeklerden önce uyanan güvenlik işlemcisi."},
 {id:"firmware",n:"Ürün yazılımı: BIOS ve UEFI",i:"Anakartın üzerindeki ilk yazılım. Donanımı hazırlar, işletim sistemine tablolar bırakır ve önyükleyiciyi bulup çalıştırır."},
 {id:"disk",n:"Disk düzeni",i:"Ürün yazılımının önyükleyiciyi bulabilmesi için diskin nasıl bölümlendiği."},
 {id:"loader",n:"Önyükleyiciler",i:"Çekirdeği ve initramfs'i belleğe koyup çekirdeği doğru parametrelerle başlatan programlar."},
 {id:"kernel",n:"Çekirdeğin açılışı",i:"Sıkıştırılmış çekirdek kendini açar, belleği ve kesmeleri hazırlar, donanımı tanır ve ilk kullanıcı alanı sürecini başlatır."},
 {id:"initramfs",n:"initramfs",i:"Çekirdek ile gerçek kök dosya sistemi arasındaki geçici köprü. Şifreli disk, LVM ya da RAID gibi işler burada çözülür."},
 {id:"systemd",n:"systemd ve PID 1",i:"İlk süreç geri kalan her şeyi başlatır: dosya sistemlerini bağlar, cihazları hazırlar, servisleri bağımlılık sırasına göre ayağa kaldırır."},
 {id:"oturum",n:"Oturum ve masaüstü",i:"Giriş ekranından masaüstüne: kimlik doğrulama, oturum kaydı ve ekranı çizen Wayland bileşimcisi."},
 {id:"gomulu",n:"Kartlarda ve mikrodenetleyicilerde",i:"Raspberry Pi, Arm geliştirme kartları ve STM32 gibi sistemlerde açılış farklı bir yoldan ilerler."},
 {id:"sorun",n:"Sorun giderme",i:"Açılış bir yerde takıldığında kullanılacak araçlar ve kurtarma yolları."}
];

window.T=[
/* ---------- GÜÇ ---------- */
{id:"guc-kaynagi",c:"guc",a:"Power Good",f:"Power-on sequence",tr:"Güç düğmesi ve güç kaynağı",y:"donanım",
o:"Düğmeye basıldığında güç raylarının sırayla açılması ve işlemcinin resetten çıkması.",
h:"Bilgisayar kapalıyken bile güç kaynağı bekleme hattından (+5VSB) anakarta küçük bir akım verir; güç düğmesi bu sayede çalışır. Düğmeye basıldığında anakart PS_ON# hattını düşük seviyeye çeker ve güç kaynağı ana rayları (+12 V, +5 V, +3,3 V) açar. Raylar kararlı hale gelince güç kaynağı PWR_OK (Power Good) sinyalini verir; ATX standardına göre bu 100 ile 500 ms arasında olmalıdır. Yonga seti bu sinyali gördükten sonra işlemcinin reset hattını bırakır. Dizüstü bilgisayarlarda bu işleri gömülü denetleyici (EC) yönetir.",
t:[["Sinyaller","PS_ON# (düşük = aç), PWR_OK"],["Raylar","+12 V, +5 V, +3,3 V, +5VSB (bekleme)"],["PWR_OK gecikmesi","ATX: 100–500 ms"],["Dizüstü","Gömülü denetleyici (EC): düğme, pil, fan"]],
d:{k:"seq",a:["Güç düğmesi","Anakart / EC","Güç kaynağı","CPU"],s:[[0,1,"basıldı","e"],[1,2,"PS_ON# = 0","q"],[2,2,"raylar kararlı hale gelir","n"],[2,1,"PWR_OK","r"],[1,3,"RESET# bırakılır","e"]]},
cap:"İşlemci, güç kararlı olduğu doğrulanmadan çalışmaya başlamaz."},

{id:"reset-vektoru",c:"guc",a:"Reset vector",f:"Reset vector",tr:"Reset vektörü",y:"ilk komut",
o:"İşlemcinin resetten çıktığında ilk komutu getirdiği sabit adres.",
h:"x86 işlemciler resetten çıktığında 16 bitlik gerçek kipte (real mode) başlar ve ilk komutu 4 GB sınırının 16 bayt altından, 0xFFFFFFF0 adresinden getirir. Bu adres RAM'e değil, anakarttaki SPI flash yongasına eşlenmiştir ve orada ürün yazılımına giden bir atlama komutu bulunur. Bu anda DRAM henüz kullanılamaz; ürün yazılımı ilk adımlarını işlemcinin önbelleğini RAM gibi kullanarak (cache-as-RAM) atar ve ardından bellek denetleyicisini başlatıp DRAM'i eğitir. Arm sistemlerde ise ilk kod SoC'nin içindeki değiştirilemez boot ROM'dur.",
t:[["x86 ilk adres","0xFFFFFFF0"],["x86 başlangıç kipi","Real mode"],["İlk bellek","Önbellek, RAM gibi (cache-as-RAM)"],["Arm","SoC içindeki boot ROM"],["Cortex-M","Vektör tablosu (Kartlar bölümüne bak)"]],
d:{k:"seq",a:["CPU","SPI flash"],s:[[0,1,"getir 0xFFFFFFF0","q"],[1,0,"jmp ürün yazılımı","r"],[0,0,"önbelleği RAM gibi kullan","n"],[0,0,"DRAM'i başlat ve eğit","n"]]},
cap:"İlk komut flash'tan gelir; DRAM ancak ürün yazılımı onu hazırladıktan sonra kullanılabilir."},

{id:"psp-me",c:"guc",a:"PSP / CSME",f:"Platform security processor",tr:"Platform güvenlik işlemcisi",y:"gizli çekirdek",
o:"Ana x86 çekirdeklerinden önce çalışan, ürün yazılımını doğrulayan ayrı bir küçük işlemci.",
h:"Modern PC'lerde ilk çalışan kod x86 çekirdeklerinde değildir. AMD işlemcilerde Platform Security Processor (PSP) adlı Arm tabanlı bir çekirdek önce uyanır, ürün yazılımını flash'tan okuyup doğrular ve Zen işlemcilerde DRAM'in başlatılmasını da üstlenir; x86 çekirdekleri ancak ondan sonra serbest bırakılır. Intel'de Converged Security and Management Engine (CSME) benzer bir rol oynar, Boot Guard ise ilk ürün yazılımı bloğunun imzasını donanım düzeyinde denetler. Bu işlemciler yazılım tabanlı TPM'i (fTPM, PTT) de sağlar.",
t:[["AMD","PSP (Arm çekirdekli); DRAM'i x86'dan önce hazırlar"],["Intel","CSME, Boot Guard"],["Görevler","Ürün yazılımını doğrulama, fTPM, güvenlik hizmetleri"],["Linux","AMD: ccp sürücüsü · Intel: mei sürücüsü"]],
d:{k:"seq",a:["PSP / CSME","SPI flash","x86 çekirdekleri"],s:[[0,1,"ürün yazılımını oku","q"],[1,0,"imzalı imaj","r"],[0,0,"imzayı doğrula","n"],[0,2,"reset'i bırak","e"]]},
cap:"x86 çekirdekleri, güvenlik işlemcisi izin verdikten sonra çalışmaya başlar."},

{id:"spi-flash",c:"guc",a:"SPI flash",f:"Firmware flash chip",tr:"Ürün yazılımı belleği",y:"donanım",
o:"Anakarttaki, UEFI'yi ve ürün yazılımı ayarlarını tutan küçük flash bellek yongası.",
h:"Ürün yazılımı diskte değil, anakarta lehimli küçük bir SPI flash yongasında durur; boyutu tipik olarak 16 ile 32 MB arasındadır. Intel sistemlerde yonga bölgelere ayrılır: bölge haritasını tutan descriptor, CSME ürün yazılımı, BIOS/UEFI bölgesi ve bazı kartlarda ağ yongasının ayarları. UEFI değişkenleri (NVRAM), yani önyükleme sırası ve Secure Boot anahtarları da burada saklanır. Linux'ta ürün yazılımı güncellemelerini fwupd, LVFS üzerinden dağıtır; donanım düzeyinde okuma ve yazma için flashrom kullanılır.",
t:[["Boyut","Tipik 16–32 MB"],["Bölgeler (Intel)","Descriptor, ME/CSME, BIOS, GbE"],["Güncelleme","fwupd + LVFS, üretici aracı, flashrom"],["Kurtarma","BIOS Flashback düğmesi, çift BIOS yongası"]],
d:{k:"stack",l:["Flash descriptor|bölge haritası","CSME bölgesi|güvenlik ürün yazılımı","BIOS bölgesi|UEFI imajı: SEC, PEI, DXE","NVRAM|UEFI değişkenleri, önyükleme girdileri"]},
cap:"Tipik bir Intel anakartın SPI flash düzeni."},

/* ---------- ÜRÜN YAZILIMI ---------- */
{id:"bios",c:"firmware",a:"BIOS",f:"Basic Input/Output System (legacy)",tr:"Eski tip BIOS",y:"ürün yazılımı",
o:"1981'deki IBM PC'den kalma, 16 bitlik ürün yazılımı ve önyükleme yöntemi.",
h:"Eski tip BIOS gerçek kipte çalışır ve önyükleme için çok basit bir kural uygular: seçilen diskin ilk 512 baytlık sektörünü bellekte 0x7C00 adresine yükler, son iki baytın 0x55 0xAA olup olmadığına bakar ve öyleyse oraya atlar. Disk ve ekran gibi hizmetler INT 13h ve INT 10h gibi yazılım kesmeleriyle sunulur. Bu yapı 2 TiB disk sınırı, 446 baytlık önyükleme kodu ve 16 bitlik ortam gibi kısıtlar getirir. Bugün UEFI içinde CSM (Compatibility Support Module) olarak öykünülür; birçok yeni sistemde bu destek artık yoktur.",
t:[["Kip","16 bit real mode"],["Önyükleme","İlk sektör 0x7C00'a yüklenir, imza 0x55AA"],["Hizmetler","INT 10h (ekran), INT 13h (disk), INT 15h (bellek haritası)"],["Bugün","UEFI içinde CSM; yeni sistemlerde çoğu zaman yok"]],
d:{k:"seq",a:["BIOS","Disk","MBR kodu"],s:[[0,1,"INT 13h: sektör 0","q"],[1,0,"512 bayt","r"],[0,0,"son 2 bayt 0x55AA mı?","n"],[0,2,"jmp 0000:7C00","q"]]},
cap:"Eski tip önyükleme: tek bir sektör yüklenir ve çalıştırılır."},

{id:"uefi",c:"firmware",a:"UEFI",f:"Unified Extensible Firmware Interface",tr:"Birleşik genişletilebilir ürün yazılımı arayüzü",y:"ürün yazılımı",
o:"Dosya sistemi okuyabilen, sürücüleri olan ve önyükleyiciyi bir dosya olarak çalıştıran modern ürün yazılımı.",
h:"UEFI 32 ya da 64 bitlik kipte çalışır, FAT dosya sistemini okuyabilir ve PE biçimindeki .efi programlarını çalıştırır. Önyükleme yöneticisi, NVRAM'deki BootOrder listesine bakar; her Boot#### girdisi bir diski ve o diskteki bir .efi dosyasını gösterir. Girdi yoksa taşınabilir diskler için varsayılan yol olan \\EFI\\BOOT\\BOOTX64.EFI denenir. UEFI iki tür hizmet sunar: önyükleme hizmetleri, işletim sistemi ExitBootServices() çağırınca sona erer; çalışma zamanı hizmetleri (saat, değişkenler) ise işletim sistemi çalışırken de kullanılabilir. Linux bunlara /sys/firmware/efi üzerinden erişir.",
t:[["Program biçimi","PE/COFF .efi"],["Dosya sistemi","ESP üzerinde FAT32"],["Değişkenler","BootOrder, Boot0000…, /sys/firmware/efi/efivars"],["Hizmetler","Boot Services (ExitBootServices ile biter), Runtime Services"],["Varsayılan yol","\\EFI\\BOOT\\BOOTX64.EFI"]],
d:{k:"seq",a:["Önyükleme yöneticisi","NVRAM","ESP (FAT32)","Önyükleyici"],s:[[0,1,"BootOrder?","q"],[1,0,"0001 → systemd-bootx64.efi","r"],[0,2,"dosyayı oku","q"],[2,0,".efi imajı","r"],[0,3,"çalıştır","q"]]},
cap:"UEFI önyükleme sırasına bakar, dosyayı ESP'den okur ve çalıştırır."
,x:["Linux — UEFI önyükleme girdileri (örnek)",`$ efibootmgr
BootCurrent: 0001
BootOrder: 0001,0000
Boot0000* Windows Boot Manager  HD(1,GPT,…)/\\EFI\\Microsoft\\Boot\\bootmgfw.efi
Boot0001* Linux Boot Manager    HD(1,GPT,…)/\\EFI\\systemd\\systemd-bootx64.efi`]},

{id:"uefi-fazlari",c:"firmware",a:"SEC → BDS",f:"UEFI PI boot phases",tr:"UEFI açılış aşamaları",y:"aşamalar",
o:"UEFI ürün yazılımının kendi içindeki açılış adımları: güvenlikten önyükleme cihazı seçimine.",
h:"UEFI'nin Platform Initialization (PI) şartnamesi açılışı aşamalara böler. SEC aşaması reset vektöründen başlar, önbelleği geçici RAM olarak hazırlar ve sonraki aşamayı doğrular. PEI aşaması DRAM'i başlatır ve en temel donanımı ayağa kaldırır. DXE aşaması asıl sürücüleri yükler: PCIe, USB, depolama, ekran, ağ. BDS aşaması önyükleme cihazını seçer ve önyükleyiciyi çalıştırır. Ardından işletim sistemi yükleyicisi gelir (TSL) ve işletim sistemi ExitBootServices() çağırdıktan sonra yalnızca çalışma zamanı hizmetleri (RT) kalır. Açık kaynak referans gerçekleştirmesi EDK II'dir.",
t:[["Aşamalar","SEC, PEI, DXE, BDS, TSL, RT"],["DRAM","PEI aşamasında başlatılır"],["Sürücüler","DXE aşamasında yüklenir"],["Açık kaynak","EDK II (TianoCore); farklı bir yaklaşım olarak coreboot"]],
d:{k:"stack",l:["SEC|reset, cache-as-RAM, doğrulama","PEI|DRAM'i başlat, temel donanım","DXE|sürücüler: PCIe, USB, NVMe, ekran","BDS|önyükleme cihazını seç","TSL|önyükleyici çalışır","RT|işletim sistemi altında çalışma zamanı hizmetleri"]},
cap:"UEFI'nin altı aşaması. Kullanıcının gördüğü logo ve ayar ekranı DXE ile BDS arasındadır."},

{id:"post",c:"firmware",a:"POST",f:"Power-On Self-Test & memory training",tr:"Açılış öz testi ve bellek eğitimi",y:"denetim",
o:"Ürün yazılımının donanımı denetlediği ve belleği kullanılabilir hale getirdiği ilk saniyeler.",
h:"POST sırasında ürün yazılımı işlemciyi, belleği, ekran kartını ve temel cihazları kontrol eder. En uzun süren iş genellikle bellek eğitimidir (memory training): bellek denetleyicisi her modül için sinyal zamanlamalarını ve gerilimleri deneyerek en uygun ayarları bulur. Bellek değiştirildikten sonraki ilk açılış bu yüzden çok uzun sürebilir; özellikle DDR5 sistemlerde bir dakikayı aşabilir. Sonraki açılışlarda kayıtlı ayarlar kullanılır. Bir sorun çıkarsa anakart bip sesleri, hata LED'leri ya da iki haneli POST kodlarıyla (port 0x80) bunu bildirir.",
t:[["Kontroller","CPU, DRAM, ekran, temel cihazlar"],["Bellek eğitimi","Zamanlamalar ve gerilimler denenir; sonuç kaydedilir"],["İlk açılış","RAM değişiminden sonra uzun sürebilir"],["Hata bildirimi","Bip sesleri, debug LED'leri, POST kodu ekranı (port 0x80)"]],
d:{k:"seq",a:["Ürün yazılımı","DRAM","POST kodu ekranı"],s:[[0,2,"kod: bellek başlatılıyor","e"],[0,1,"eğitim: zamanlamaları dene","q"],[1,0,"kararlı ayar bulundu","r"],[0,2,"kod: önyükleme cihazı aranıyor","e"]]},
cap:"Anakart, her adımda bir kodu ekrana ya da LED'lere yazar; takılırsa son kod sorunun yerini gösterir."},

{id:"acpi",c:"firmware",a:"ACPI",f:"Advanced Configuration and Power Interface",tr:"Gelişmiş yapılandırma ve güç arayüzü",y:"donanım tanımı",
o:"Ürün yazılımının işletim sistemine bıraktığı, donanımı ve güç yönetimini tarif eden tablolar.",
h:"PC'deki donanımın büyük kısmı kendini tanıtamaz; işletim sistemi kaç çekirdek olduğunu, kesme denetleyicilerinin nerede durduğunu ya da kapak sensörünün nasıl okunacağını ACPI tablolarından öğrenir. Zincir RSDP ile başlar ve XSDT'deki tablo listesine gider. DSDT ve SSDT tabloları AML adlı bir bayt kodu içerir; çekirdekteki yorumlayıcı bu kodu çalıştırarak cihazları açıp kapatır. Uyku durumları da ACPI ile tanımlanır: S0 çalışıyor, S3 belleğe uyku, S4 diske uyku, S5 kapalı. Arm sunucuları da ACPI kullanır; gömülü kartlar ise cihaz ağacı kullanır.",
t:[["Tablolar","RSDP, XSDT, FADT, DSDT, SSDT, MADT, MCFG"],["Bayt kodu","AML (derleyici: iasl)"],["Uyku durumları","S0, S0ix (modern bekleme), S3, S4, S5"],["Linux","/sys/firmware/acpi/tables, acpidump"]],
d:{k:"stack",l:["RSDP|kök işaretçi","XSDT|diğer tabloların listesi","FADT|güç yönetimi ayarları, DSDT adresi","DSDT · SSDT|AML kodu: cihazlar ve metotlar","MADT · MCFG|CPU'lar, kesme denetleyicileri, PCIe"]},
cap:"Çekirdek ACPI tablolarını kökten başlayarak zincir halinde okur."},

{id:"secure-boot",c:"firmware",a:"Secure Boot",f:"UEFI Secure Boot",tr:"Güvenli önyükleme",y:"güvenlik",
o:"UEFI'nin yalnızca güvenilir anahtarlarla imzalanmış önyükleyicileri ve çekirdekleri çalıştırması.",
h:"UEFI dört anahtar deposu tutar: PK (platform sahibi), KEK (anahtar değişim anahtarları), db (izin verilen imzalar) ve dbx (iptal edilmiş imzalar). Bir .efi dosyası çalıştırılmadan önce imzası db'ye göre doğrulanır. Çoğu Linux dağıtımı, Microsoft tarafından imzalanmış küçük bir ilk aşama olan shim kullanır; shim dağıtımın kendi anahtarıyla imzalanmış GRUB'u ve çekirdeği doğrular. Kullanıcı kendi anahtarlarını MOK (Machine Owner Key) olarak ekleyebilir. Arch tabanlı dağıtımlarda yaygın bir yol da sbctl ile tamamen kendi anahtarlarını kaydetmektir.",
t:[["Anahtarlar","PK, KEK, db, dbx"],["shim","Microsoft imzalı ilk aşama; dağıtım anahtarını taşır"],["MOK","mokutil --import ile kullanıcı anahtarı"],["Kendi anahtarların","sbctl create-keys, sbctl enroll-keys"],["Durum","mokutil --sb-state, bootctl status"]],
d:{k:"seq",a:["UEFI","shim","GRUB","Çekirdek"],s:[[0,1,"imza db'de mi? (Microsoft CA)","q"],[1,2,"imza dağıtım anahtarı ya da MOK ile mi?","q"],[2,3,"çekirdek imzası doğrulandı","q"],[3,3,"lockdown kipi etkin","n"]]},
cap:"Güven zinciri: her aşama bir sonrakinin imzasını doğrular."},

{id:"tpm",c:"firmware",a:"TPM",f:"Trusted Platform Module & measured boot",tr:"Güvenilir platform modülü, ölçülü önyükleme",y:"güvenlik",
o:"Açılıştaki her aşamanın özetini kaydeden ve bu kayıtlar beklendiği gibiyse sır açan güvenlik yongası.",
h:"Ölçülü önyüklemede her aşama, çalıştırmadan önce bir sonraki aşamanın özetini (hash) TPM'deki bir PCR yazmacına ekler. PCR'ler yalnızca genişletilebilir: yeni değer, eski değer ile ölçümün birleşiminin özetidir; bu yüzden zincirdeki herhangi bir değişiklik sonucu değiştirir. TPM bir anahtarı belirli PCR değerlerine bağlayabilir. Linux'ta systemd-cryptenroll ile LUKS anahtarı TPM'e bağlanırsa disk, açılış zinciri değişmediği sürece parola sorulmadan açılır. Secure Boot kurallar koyar, ölçülü önyükleme ise ne olduğunu kaydeder.",
t:[["Genişletme","PCR = SHA256(PCR ‖ ölçüm)"],["Önemli PCR'ler","0 ürün yazılımı, 4 önyükleyici, 7 Secure Boot durumu, 11 UKI (systemd)"],["Türler","Ayrık yonga (dTPM), ürün yazılımı TPM'i (fTPM, PTT)"],["Araçlar","systemd-cryptenroll --tpm2-device=auto, tpm2-tools"]],
d:{k:"seq",a:["Ürün yazılımı","TPM","Önyükleyici"],s:[[0,1,"PCR0'ı genişlet","e"],[0,1,"PCR4 ← önyükleyici özeti","e"],[0,2,"çalıştır","q"],[2,1,"çekirdek, initrd özetleri","e"],[1,1,"PCR'ler eşleşirse anahtarı ver","n"]]},
cap:"Her aşama bir sonrakini ölçer; TPM yalnızca beklenen zincirde sır açar."},

/* ---------- DİSK ---------- */
{id:"mbr",c:"disk",a:"MBR",f:"Master Boot Record",tr:"Ana önyükleme kaydı",y:"bölüm tablosu",
o:"Diskin ilk 512 baytındaki eski tip önyükleme kodu ve dört girdilik bölüm tablosu.",
h:"MBR üç parçadan oluşur: 446 baytlık önyükleme kodu, her biri 16 bayt olan 4 bölüm girdisi ve son iki bayttaki 0x55 0xAA imzası. Bölüm adresleri 32 bitlik LBA ile tutulur; 512 baytlık sektörlerle bu en fazla 2 TiB demektir. Dörtten fazla bölüm için girdilerden biri genişletilmiş bölüm yapılır ve içinde mantıksal bölümler zinciri tutulur. 446 bayt bir önyükleyiciye yetmediği için GRUB buraya yalnızca küçük bir ilk aşama yazar.",
t:[["Boyut","512 bayt (LBA 0)"],["Bölüm sayısı","4 birincil (biri genişletilmiş olabilir)"],["Sınır","32 bit LBA → 2 TiB (512 B sektörle)"],["Araçlar","fdisk, sfdisk, parted"]],
d:{k:"stack",l:["Bayt 0–445|önyükleme kodu (446 B)","Bayt 446–509|4 bölüm girdisi × 16 B","Bayt 510–511|imza 0x55 0xAA"]},
cap:"512 baytın tamamı: kod, tablo ve imza."},

{id:"gpt",c:"disk",a:"GPT",f:"GUID Partition Table",tr:"GUID bölüm tablosu",y:"bölüm tablosu",
o:"UEFI ile birlikte gelen, 64 bitlik adresli, yedekli ve sağlama toplamlı modern bölüm tablosu.",
h:"GPT diskin başında ve sonunda iki kopya tutar ve her ikisini CRC32 ile korur; biri bozulursa diğerinden kurtarılabilir. LBA 0'da eski araçların diski boş sanmaması için koruyucu bir MBR bulunur, LBA 1'de GPT başlığı, ardından varsayılan olarak 128 girdilik bölüm tablosu gelir. Her bölümün bir tür GUID'i ve benzersiz bir GUID'i vardır. systemd'nin Discoverable Partitions şartnamesi tür GUID'lerini kullanarak kök, home ya da swap bölümünü fstab olmadan bulabilir.",
t:[["Adresleme","64 bit LBA"],["Bölüm sayısı","Varsayılan 128 girdi"],["Koruma","Birincil ve yedek kopya, CRC32"],["ESP türü","C12A7328-F81F-11D2-BA4B-00A0C93EC93B"],["Araçlar","gdisk, sgdisk, fdisk, parted, lsblk -o +PARTTYPE"]],
d:{k:"stack",l:["LBA 0|koruyucu MBR","LBA 1|GPT başlığı (CRC32)","LBA 2–33|bölüm tablosu: 128 girdi","…|bölümler: ESP, kök, home","Son 33 sektör|yedek tablo ve başlık"]},
cap:"GPT'nin disk üzerindeki yerleşimi (512 baytlık sektörlerle)."},

{id:"esp",c:"disk",a:"ESP",f:"EFI System Partition",tr:"EFI sistem bölümü",y:"bölüm",
o:"UEFI'nin önyükleyicileri aradığı, FAT ile biçimlendirilmiş küçük bölüm.",
h:"UEFI yalnızca FAT okuyabildiği için önyükleyiciler ESP'de durur. Her işletim sistemi kendi dosyalarını \\EFI\\<ad>\\ altına koyar; böylece Windows ve Linux aynı ESP'yi paylaşabilir. Boyutu genellikle 300 MB ile 1 GB arasıdır; çekirdekler ve initramfs de buraya konacaksa büyük tutmak gerekir. Linux'ta /boot, /efi ya da /boot/efi altına bağlanır. systemd-boot kullanılıyorsa ESP genellikle /boot olarak bağlanır ki çekirdekler de FAT üzerinde, önyükleyicinin okuyabileceği yerde olsun.",
t:[["Dosya sistemi","FAT32 (FAT12/16 da geçerli)"],["Boyut","Tipik 300 MB – 1 GB"],["Bağlama noktası","/boot, /efi ya da /boot/efi"],["Ek bölüm","XBOOTLDR: ESP küçükse çekirdekler için ayrı bölüm"]],
d:{k:"seq",a:["UEFI","ESP (FAT32)","Linux"],s:[[0,1,"\\EFI\\systemd\\systemd-bootx64.efi","q"],[1,0,"önyükleyici","r"],[0,1,"çekirdek + initramfs (önyükleyici adına)","q"],[2,1,"/boot olarak bağla, güncellemeleri yaz","e"]]},
cap:"ESP hem ürün yazılımının hem işletim sisteminin eriştiği ortak alandır."
,x:["systemd-boot kullanan bir ESP (örnek)",`/boot                         # ESP, FAT32
├── EFI/
│   ├── BOOT/BOOTX64.EFI      # varsayılan yol
│   ├── systemd/systemd-bootx64.efi
│   └── Linux/                # UKI dosyaları buraya
├── loader/
│   ├── loader.conf
│   └── entries/arch.conf
├── vmlinuz-linux
└── initramfs-linux.img`]},

/* ---------- ÖNYÜKLEYİCİLER ---------- */
{id:"grub",c:"loader",a:"GRUB",f:"GNU GRand Unified Bootloader 2",tr:"GRUB önyükleyicisi",y:"önyükleyici",
o:"Hem BIOS hem UEFI'de çalışan, birçok dosya sistemini okuyabilen esnek önyükleyici.",
h:"BIOS sistemlerde GRUB'un küçük ilk aşaması (boot.img) MBR'a, asıl çekirdeği (core.img) GPT'deki küçük bir BIOS boot bölümüne ya da MBR'dan sonraki boşluğa yazılır. UEFI'de ise ESP'deki tek bir grubx64.efi dosyasıdır. GRUB kendi sürücüleriyle ext4, btrfs ve XFS gibi dosya sistemlerini okuyabildiği için çekirdek ayrı bir /boot bölümünde ya da kökte durabilir. Yapılandırma dosyası grub.cfg elle yazılmaz; /etc/default/grub ve /etc/grub.d altındaki betiklerden grub-mkconfig ile üretilir. Bir şey ters giderse grub> ya da grub rescue> kabuğuna düşer.",
t:[["BIOS","boot.img (MBR) → core.img (bios_grub bölümü)"],["UEFI","grubx64.efi"],["Yapılandırma","/etc/default/grub → grub-mkconfig -o /boot/grub/grub.cfg"],["Dosya sistemleri","ext4, btrfs, XFS, FAT, LUKS (sınırlı)"],["Kurulum","grub-install --target=x86_64-efi --efi-directory=/boot"]],
d:{k:"seq",a:["GRUB","Disk","Çekirdek"],s:[[0,0,"grub.cfg oku, menüyü göster","n"],[0,1,"vmlinuz + initramfs oku","q"],[1,0,"dosyalar belleğe","r"],[0,2,"komut satırıyla başlat","q"]]},
cap:"GRUB kendi sürücüleriyle diski okur ve çekirdeği başlatır."},

{id:"systemd-boot",c:"loader",a:"systemd-boot",f:"systemd-boot",tr:"systemd-boot",y:"önyükleyici",
o:"Yalnızca UEFI'de çalışan, düz metin girdileri okuyan sade bir önyükleme yöneticisi.",
h:"systemd-boot kendi dosya sistemi sürücüsü taşımaz, UEFI'nin FAT desteğini kullanır; bu yüzden çekirdekler ESP'de ya da XBOOTLDR bölümünde olmalıdır. Menü girdilerini iki yerden toplar: loader/entries/ altındaki .conf dosyaları (Boot Loader Specification Tip 1) ve EFI/Linux/ altındaki UKI dosyaları (Tip 2). Windows'u ve UEFI kabuğunu da kendiliğinden listeler. bootctl komutuyla kurulur, güncellenir ve durumu görülür. Arch tabanlı birçok dağıtım varsayılan olarak bunu sunar.",
t:[["Ürün yazılımı","Yalnızca UEFI"],["Girdi kaynakları","loader/entries/*.conf, EFI/Linux/*.efi"],["Ayarlar","loader/loader.conf: default, timeout, editor"],["Komutlar","bootctl install, bootctl update, bootctl status, bootctl list"]],
d:{k:"seq",a:["UEFI","systemd-boot","ESP","Çekirdek"],s:[[0,1,"systemd-bootx64.efi","q"],[1,2,"entries/*.conf + EFI/Linux/*.efi","q"],[2,1,"girdiler","r"],[1,1,"menü (varsayılan: loader.conf)","n"],[1,3,"çekirdeği EFI programı olarak çalıştır","q"]]},
cap:"systemd-boot çekirdeği kendisi açmaz; onu bir EFI programı gibi çalıştırır."
,x:["Bir menü girdisi (örnek)",`# /boot/loader/entries/arch.conf
title    Arch Linux
linux    /vmlinuz-linux
initrd   /initramfs-linux.img
options  root=UUID=… rw quiet`]},

{id:"uki",c:"loader",a:"UKI",f:"EFI stub & Unified Kernel Image",tr:"EFI stub ve birleşik çekirdek imajı",y:"imaj biçimi",
o:"Çekirdeği, initramfs'i ve komut satırını tek bir imzalı .efi dosyasında birleştiren biçim.",
h:"CONFIG_EFI_STUB ile derlenen Linux çekirdeği aynı zamanda geçerli bir PE dosyasıdır; ürün yazılımı onu ayrı bir önyükleyici olmadan doğrudan çalıştırabilir. UKI bu fikri bir adım ileri taşır: systemd-stub, çekirdek, initramfs, çekirdek komut satırı, os-release bilgisi ve isteğe bağlı mikrokod ile açılış görseli tek bir .efi dosyasında birleştirilir. Dosya tek parça imzalandığı için Secure Boot artık komut satırını ve initramfs'i de korur. UKI dosyaları ukify, mkinitcpio, dracut ya da kernel-install ile üretilir ve systemd-boot onları kendiliğinden bulur.",
t:[["EFI stub","Çekirdek bir .efi programı olarak çalışabilir"],["UKI bölümleri",".linux, .initrd, .cmdline, .osrel, .ucode, .splash"],["Üretme","ukify build, mkinitcpio (default_uki=), dracut --uefi"],["Fayda","Komut satırı ve initramfs de imzanın kapsamında"]],
d:{k:"stack",l:["systemd-stub|PE giriş noktası","  .linux|çekirdek","  .initrd|initramfs","  .cmdline|çekirdek parametreleri","  .osrel · .ucode|dağıtım bilgisi, mikrokod"]},
cap:"Bir UKI dosyasının içi: hepsi tek bir imzanın altında."},

{id:"cmdline",c:"loader",a:"cmdline",f:"Kernel command line",tr:"Çekirdek komut satırı",y:"parametreler",
o:"Önyükleyicinin çekirdeğe verdiği, açılış davranışını değiştiren parametreler.",
h:"Komut satırı kök diskin nerede olduğunu (root=), ilk sürecin ne olacağını (init=), ne kadar mesaj gösterileceğini (quiet, loglevel=) ve sürücü ayarlarını belirler. Çekirdek tanıdığı parametreleri işler; modül adıyla başlayanları (i915.enable_psr=0 gibi) ilgili sürücüye verir; tanımadıklarını ise ilk sürece argüman ya da ortam değişkeni olarak geçirir. systemd de kendi parametrelerini buradan okur: systemd.unit=rescue.target gibi. Çalışan sistemin komut satırı /proc/cmdline dosyasındadır.",
t:[["Kök","root=UUID=…, rootflags=subvol=@ (btrfs), rw"],["Görünüm","quiet, splash, loglevel=3"],["Hata ayıklama","systemd.unit=rescue.target, init=/bin/sh, console=ttyS0,115200"],["Sürücü","modül.parametre=değer (ör. amdgpu.ppfeaturemask=…)"],["Görmek","cat /proc/cmdline"]],
d:{k:"seq",a:["Önyükleyici","Çekirdek","PID 1"],s:[[0,1,"root=UUID=… rw quiet","q"],[1,1,"bildiklerini işle","n"],[1,2,"tanımadıklarını geçir","q"]]},
cap:"Komut satırı çekirdeğe, oradan da ilk sürece akar."},

/* ---------- ÇEKİRDEK ---------- */
{id:"vmlinuz",c:"kernel",a:"vmlinuz",f:"Compressed kernel image & decompression",tr:"Sıkıştırılmış çekirdek imajı",y:"imaj",
o:"Diskteki çekirdek dosyası; çalışmaya başlayınca önce kendini açan küçük bir programdır.",
h:"x86'daki vmlinuz bir bzImage'dır: küçük bir kurulum kodu ve onun arkasında sıkıştırılmış asıl çekirdek (vmlinux). Önyükleyici dosyayı belleğe koyar ve önyükleme protokolüne göre bir boot_params yapısıyla çağırır. Açıcı kod çekirdeği zstd, xz, lz4 ya da gzip ile açar; KASLR etkinse çekirdeği rastgele bir adrese yerleştirir ve 64 bitlik giriş noktasına atlar. arm64'te ise genellikle sıkıştırılmamış bir Image dosyası kullanılır ve cihaz ağacının adresi x0 yazmacında verilir.",
t:[["x86","bzImage = kurulum kodu + sıkıştırılmış vmlinux"],["Sıkıştırma","zstd, xz, lz4, gzip"],["KASLR","Çekirdeğin rastgele adrese yerleşimi (saldırıları zorlaştırır)"],["arm64","Image; DTB adresi x0'da"],["Belge","Documentation/arch/x86/boot.rst"]],
d:{k:"seq",a:["Önyükleyici","vmlinuz","Açılmış çekirdek"],s:[[0,1,"boot_params ile atla","q"],[1,1,"açıcı: zstd → vmlinux","n"],[1,2,"rastgele adrese yerleştir (KASLR)","q"],[2,2,"start_kernel()","n"]]},
cap:"Çekirdek dosyası önce kendini açar, sonra asıl çekirdek başlar."},

{id:"start-kernel",c:"kernel",a:"start_kernel",f:"start_kernel() and early init",tr:"Çekirdeğin ilk C kodu",y:"çekirdek içi",
o:"Çekirdeğin belleği, zamanlayıcıyı ve kesmeleri hazırlayıp ilk süreçleri oluşturduğu fonksiyon.",
h:"init/main.c içindeki start_kernel(), mimariye özgü kurulumdan (setup_arch: UEFI ya da e820 bellek haritası, sayfa tabloları) sonra çekirdeğin ortak altyapısını sırayla başlatır: bellek yönetimi, zamanlayıcı, kesmeler, saat kaynakları ve konsol. En sonda rest_init() iki çekirdek iş parçacığı oluşturur: PID 1 olarak kernel_init ve PID 2 olarak kthreadd. kernel_init sürücüleri başlatır, ardından initramfs'teki /init programını çalıştırır; o andan sonra PID 1 bir kullanıcı alanı sürecine dönüşür.",
t:[["Dosya","init/main.c"],["Sıra","setup_arch → bellek → zamanlayıcı → kesmeler → konsol → rest_init"],["PID 1","kernel_init (sonra kullanıcı alanı init'i olur)"],["PID 2","kthreadd: bütün çekirdek iş parçacıklarının ebeveyni"]],
d:{k:"stack",l:["setup_arch()|bellek haritası, sayfa tabloları","mm_init · sched_init|bellek ve zamanlayıcı","init_IRQ · time_init|kesmeler ve saat","console_init|ilk konsol çıktısı","rest_init()|PID 1 (kernel_init), PID 2 (kthreadd)"]},
cap:"start_kernel()'in kabaca sırası."},

{id:"surucu",c:"kernel",a:"probe",f:"Initcalls & driver probing",tr:"Sürücülerin başlatılması",y:"donanım tanıma",
o:"Çekirdeğin veri yollarını tarayıp bulduğu her cihaza uygun sürücüyü bağlaması.",
h:"Çekirdeğe gömülü kod, initcall adı verilen fonksiyonlarla seviyeler halinde başlatılır: çekirdek altyapısı, veri yolları, dosya sistemleri, cihazlar. Veri yolu sürücüleri (PCI, USB, platform) cihazları tarar ve her cihazın kimliğini kayıtlı sürücülerin tablolarıyla eşler: PCI'da üretici ve cihaz numarası, cihaz ağacında compatible dizgisi, ACPI'de HID. Eşleşen sürücünün probe() fonksiyonu çağrılır. Bağımlı olduğu bir kaynak henüz hazır değilse probe ertelenir ve sonra yeniden denenir. Modül olarak derlenmiş sürücüler ise daha sonra udev tarafından yüklenir.",
t:[["Seviyeler","core → postcore → arch → subsys → fs → device → late"],["Eşleme","PCI vendor:device, DT compatible, ACPI HID, USB VID:PID"],["Ertelenmiş probe","Bağımlılık hazır değilse sonra tekrar"],["Ölçüm","initcall_debug parametresi, systemd-analyze"]],
d:{k:"seq",a:["Çekirdek","PCI veri yolu","Sürücü"],s:[[0,1,"cihazları tara","q"],[1,0,"vendor:device bulundu","r"],[0,2,"eşleşen sürücü: probe()","q"],[2,0,"cihaz hazır","r"]]},
cap:"Bir cihaz, kimliği bir sürücünün tablosuyla eşleştiğinde canlanır."},

{id:"device-tree",c:"kernel",a:"DT",f:"Device tree",tr:"Cihaz ağacı",y:"donanım tanımı",
o:"Kendini tanıtamayan donanımı çekirdeğe anlatan, Arm ve RISC-V kartlarında kullanılan veri yapısı.",
h:"PC'de bu bilgi ACPI'den gelir; gömülü kartlarda ise cihaz ağacından. Kartın donanımı .dts dosyalarında metin olarak yazılır, dtc ile ikili .dtb dosyasına derlenir ve önyükleyici tarafından çekirdeğe verilir. Her düğüm bir cihazı tarif eder: adres aralığı (reg), kesme numarası ve hangi sürücünün eşleşeceğini belirten compatible dizgisi. Raspberry Pi'deki dtoverlay satırları, temel ağacın üstüne çalışma anında ek parçalar (overlay) uygular. Çalışan sistemde ağaç /proc/device-tree altında görülebilir.",
t:[["Kaynak / ikili",".dts, .dtsi → dtc → .dtb, .dtbo (overlay)"],["Önemli özellikler","compatible, reg, interrupts, clocks, status"],["Verilişi","arm64: x0 yazmacı · RISC-V: a1 yazmacı"],["Görmek","/proc/device-tree, dtc -I fs /proc/device-tree"]],
d:{k:"seq",a:["Önyükleyici","Çekirdek","Sürücü"],s:[[0,1,"DTB adresi (arm64: x0)","q"],[1,1,"düğümleri ayrıştır","n"],[1,2,"compatible eşleşti → probe","q"]]},
cap:"Çekirdek ağacı okur ve compatible dizgisine göre sürücü seçer."
,x:["Bir seri port düğümü (QEMU virt, RISC-V)",`serial@10000000 {
    compatible = "ns16550a";
    reg = <0x0 0x10000000 0x0 0x100>;
    interrupts = <10>;
    clock-frequency = <3686400>;
};`]},

{id:"modul",c:"kernel",a:".ko",f:"Loadable kernel modules",tr:"Çekirdek modülleri",y:"sürücü paketi",
o:"Çekirdeğe çalışırken eklenebilen, çoğu sürücüyü içeren ayrı dosyalar.",
h:"Dağıtım çekirdekleri binlerce sürücüyü modül olarak derler ve yalnızca gerekenleri yükler. Modüller /lib/modules/<sürüm>/ altında .ko dosyaları olarak durur. Çekirdek bir cihaz bulduğunda MODALIAS bilgisini içeren bir olay (uevent) yayar; udev bunu görüp modprobe'u çağırır, modprobe da modules.dep dosyasına bakarak bağımlılıklarla birlikte doğru modülü yükler. İstenmeyen bir modül /etc/modprobe.d/ altında blacklist ile engellenebilir. Çekirdek kaynak ağacının dışındaki modüller (NVIDIA sürücüsü gibi) DKMS ile her çekirdek güncellemesinde yeniden derlenir.",
t:[["Konum","/lib/modules/$(uname -r)/"],["Araçlar","lsmod, modprobe, modinfo, depmod"],["Otomatik yükleme","uevent MODALIAS → udev → modprobe"],["Engelleme","/etc/modprobe.d/*.conf: blacklist <modül>"],["Ağaç dışı","DKMS"]],
d:{k:"seq",a:["Çekirdek","udev","modprobe"],s:[[0,1,"uevent: MODALIAS=pci:v…","e"],[1,2,"modprobe <alias>","q"],[2,0,"modülü ve bağımlılıklarını yükle","q"],[0,0,"sürücü probe()","n"]]},
cap:"Cihaz bulunur, çekirdek haber verir, udev doğru modülü yükletir."},

{id:"dmesg",c:"kernel",a:"dmesg",f:"Kernel log ring buffer",tr:"Çekirdek günlüğü",y:"günlük",
o:"Çekirdeğin açılıştan itibaren yazdığı mesajların tutulduğu halka tampon.",
h:"Çekirdek printk ile mesaj yazar ve her mesajın bir seviyesi vardır: 0 en acil, 7 hata ayıklama. Mesajlar bellekte bir halka tamponda tutulur ve dmesg ya da journalctl -k ile okunur. Her satırın başındaki sayı, açılıştan bu yana geçen saniyedir; açılışta hangi adımın ne kadar sürdüğünü buradan okuyabilirsin. Konsolda gösterilecek en düşük seviye loglevel= parametresiyle ayarlanır; quiet bu eşiği yükseltir. Çok erken aşamadaki sorunlar için earlycon ya da earlyprintk parametreleri, normal konsol hazır olmadan çıktı alınmasını sağlar.",
t:[["Okumak","dmesg, dmesg -w, journalctl -k, journalctl -k -b -1"],["Seviyeler","0 EMERG … 3 ERR, 4 WARNING … 7 DEBUG"],["Erken çıktı","earlycon, earlyprintk"],["Kalıcı","journald (/var/log/journal)"]],
d:{k:"stack",l:["0 · KERN_EMERG|sistem kullanılamaz","3 · KERN_ERR|hata","4 · KERN_WARNING|uyarı","6 · KERN_INFO|bilgi","7 · KERN_DEBUG|hata ayıklama"]},
cap:"Seviye sayısı küçüldükçe mesaj daha acildir."
,x:["dmesg (örnek, kısaltılmış)",`[    0.000000] Linux version 6.x ...
[    0.000000] Command line: initrd=\\initramfs-linux.img root=UUID=… rw quiet
[    0.812345] Run /init as init process
[    2.104567] systemd[1]: Detected architecture x86-64.`]},

/* ---------- INITRAMFS ---------- */
{id:"initramfs",c:"initramfs",a:"initramfs",f:"Initial RAM filesystem",tr:"Başlangıç RAM dosya sistemi",y:"geçici kök",
o:"Çekirdeğin gerçek kök diske ulaşmadan önce bellekte açtığı küçük dosya sistemi.",
h:"Gerçek kök dosya sistemi bir NVMe diskte, LUKS ile şifrelenmiş bir bölümde, LVM üzerinde ya da ağda olabilir. Bunlara erişmek için gereken her sürücüyü çekirdeğe gömmek yerine bu işi küçük bir geçici sisteme bırakırız. initramfs bir cpio arşividir; önyükleyici onu belleğe koyar, çekirdek içeriğini bir tmpfs'e açar ve oradaki /init programını çalıştırır. /init gerekli modülleri yükler, diski bulur, gerekirse şifreyi açar, gerçek kökü bağlar ve kontrolü ona devreder. CPU mikrokodu da genellikle bu arşivin en başına sıkıştırılmadan eklenir.",
t:[["Biçim","cpio arşivi (genellikle zstd ile sıkıştırılmış)"],["Açıldığı yer","rootfs (tmpfs)"],["İlk program","/init"],["Eskisi","initrd: blok cihazı imajı"],["İçeriği görmek","lsinitcpio (Arch), lsinitrd (dracut)"]],
d:{k:"seq",a:["Önyükleyici","Çekirdek","/init","Gerçek kök"],s:[[0,1,"initramfs'i belleğe koy","q"],[1,1,"cpio'yu tmpfs'e aç","n"],[1,2,"/init çalıştır","q"],[2,3,"sürücüleri yükle, kökü bağla","q"],[2,3,"switch_root","e"]]},
cap:"initramfs, çekirdek ile gerçek kök arasında köprü kurar."},

{id:"mkinitcpio",c:"initramfs",a:"mkinitcpio",f:"initramfs generators: mkinitcpio, dracut",tr:"initramfs üreteçleri",y:"araç",
o:"Bu makinenin açılması için gereken dosyaları seçip initramfs arşivini oluşturan araçlar.",
h:"Arch ve türevleri mkinitcpio, Fedora ve RHEL dracut, Debian ve Ubuntu initramfs-tools kullanır. mkinitcpio'da içerik kancalarla (HOOKS) belirlenir: base temel araçları, systemd initramfs içinde systemd'yi, autodetect yalnızca bu makinede kullanılan modülleri, block disk sürücülerini, sd-encrypt LUKS desteğini, filesystems de kök dosya sisteminin sürücüsünü ekler. Kanca sırası önemlidir. Çekirdek güncellemesinde paket yöneticisi initramfs'i otomatik yeniden üretir; elle üretmek için mkinitcpio -P kullanılır.",
t:[["Arch","mkinitcpio (/etc/mkinitcpio.conf), mkinitcpio -P"],["Fedora, RHEL","dracut"],["Debian, Ubuntu","initramfs-tools, update-initramfs -u"],["Diğer","booster, dracut (Arch'ta da kullanılabilir)"]],
d:{k:"stack",l:["base|temel dizinler ve araçlar","systemd|initramfs içinde systemd","autodetect|yalnızca bu makinenin modülleri","microcode|erken CPU mikrokodu","block · sd-encrypt|disk sürücüleri, LUKS","filesystems · fsck|kök dosya sistemi"]},
cap:"Örnek bir mkinitcpio HOOKS dizisi; her kanca arşive bir parça ekler."
,x:["/etc/mkinitcpio.conf (örnek)",`MODULES=()
HOOKS=(base systemd autodetect microcode modconf kms keyboard sd-vconsole block sd-encrypt filesystems fsck)`]},

{id:"luks",c:"initramfs",a:"LUKS",f:"Linux Unified Key Setup (encrypted root)",tr:"Şifreli kök disk",y:"şifreleme",
o:"Kök diskin şifreli olduğu durumda initramfs'in kilidi açıp diski erişilebilir kılması.",
h:"LUKS bölümün başında bir başlık tutar; başlıkta asıl disk anahtarının birden çok anahtar yuvasında farklı yollarla şifrelenmiş kopyaları bulunur. Bir yuva parolayla, bir başkası TPM2 ya da FIDO2 anahtarıyla açılabilir. initramfs açılışta parolayı ister (ya da TPM'den anahtarı alır), bir yuvayı açıp disk anahtarını elde eder ve dm-crypt ile /dev/mapper/root gibi bir sanal cihaz oluşturur. Bu cihaz okunurken çözülür, yazılırken şifrelenir. systemd tabanlı initramfs'te hangi diskin açılacağı rd.luks.name= parametresiyle ya da /etc/crypttab.initramfs ile belirtilir.",
t:[["Sürüm","LUKS2 (Argon2id anahtar türetme)"],["Yuvalar","Parola, anahtar dosyası, TPM2, FIDO2"],["Parametre","rd.luks.name=<UUID>=root, root=/dev/mapper/root"],["Araçlar","cryptsetup, systemd-cryptenroll"]],
d:{k:"seq",a:["initramfs","Kullanıcı / TPM","LUKS başlığı","dm-crypt"],s:[[0,1,"parola iste (ya da TPM)","q"],[1,0,"parola","r"],[0,2,"anahtar yuvasını aç","q"],[2,0,"disk anahtarı","r"],[0,3,"/dev/mapper/root oluştur","q"]]},
cap:"Parola yalnızca bir yuvayı açar; asıl disk anahtarı başlıkta saklıdır."},

{id:"switch-root",c:"initramfs",a:"switch_root",f:"Switching to the real root",tr:"Gerçek köke geçiş",y:"devir",
o:"initramfs'in işini bitirip gerçek kök dosya sistemine geçtiği ve gerçek init'i çalıştırdığı an.",
h:"Gerçek kök /sysroot (systemd tabanlı initramfs) ya da /new_root altına bağlandıktan sonra switch_root çalışır. /proc, /sys, /dev ve /run gibi bağlama noktalarını yeni köke taşır, belleği boşaltmak için initramfs'in içeriğini siler, kök dizini değiştirir ve gerçek /sbin/init'i exec ile çalıştırır. exec aynı süreci yeni bir programla değiştirdiği için PID 1 kimliği korunur. systemd tabanlı initramfs'te bu adım initrd-switch-root.target ile yönetilir ve gerçek systemd, initramfs'teki systemd'nin durumunu devralır.",
t:[["Yeni kök","/sysroot (systemd) ya da /new_root (busybox)"],["Taşınanlar","/proc, /sys, /dev, /run"],["PID 1","exec ile korunur"],["systemd hedefi","initrd-switch-root.target"]],
d:{k:"seq",a:["initramfs PID 1","/sysroot","Gerçek systemd"],s:[[0,1,"kökü bağla","q"],[0,0,"/proc, /sys, /dev, /run taşı","n"],[0,0,"initramfs dosyalarını sil","n"],[0,2,"exec /sbin/init (PID 1 kalır)","e"]]},
cap:"Süreç aynı kalır, altındaki dosya sistemi ve program değişir."},

/* ---------- SYSTEMD ---------- */
{id:"pid1",c:"systemd",a:"PID 1",f:"init process",tr:"İlk süreç",y:"süreç",
o:"Çekirdeğin başlattığı ilk kullanıcı alanı süreci; diğer bütün süreçlerin atası.",
h:"PID 1'in iki özel sorumluluğu vardır. Birincisi sistemi ayağa kaldırmak ve kapatmaktır. İkincisi yetim kalan süreçleri sahiplenmektir: ebeveyni ölen her süreç PID 1'e bağlanır ve PID 1 bu süreçler bitince wait() ile onları toplar, yoksa zombi süreçler birikir. PID 1 çıkarsa çekirdek \"Attempted to kill init!\" diyerek panik yapar. Bugün çoğu dağıtım systemd kullanır; OpenRC, runit, s6 ve dinit gibi alternatifler de vardır (Artix ve Void gibi dağıtımlarda).",
t:[["Görevler","Servisleri başlatmak, yetimleri toplamak, kapatmak"],["Ölürse","Kernel panic"],["Seçenekler","systemd, OpenRC, runit, s6, dinit, SysV init"],["Görmek","ps -p 1 -o comm="]],
d:{k:"seq",a:["Çekirdek","PID 1","Servisler"],s:[[0,1,"exec /sbin/init","q"],[1,2,"servisleri başlat","q"],[2,1,"yetim süreç (ebeveyni öldü)","e"],[1,1,"wait() ile topla","n"]]},
cap:"PID 1 hem başlatan hem de geride kalanları toplayandır."},

{id:"unit",c:"systemd",a:"Unit",f:"systemd units & dependencies",tr:"systemd birimleri",y:"yapılandırma",
o:"systemd'nin yönettiği her şeyin, yani servislerin, bağlama noktalarının, soketlerin ve zamanlayıcıların tarif edildiği dosyalar.",
h:"Her birimin bir türü vardır: .service, .socket, .target, .mount, .timer, .path, .device, .slice. Dağıtımın birimleri /usr/lib/systemd/system altında, yöneticinin değişiklikleri /etc/systemd/system altında durur; systemctl edit ile ek dosyalar (drop-in) oluşturulur. Bağımlılık ile sıralama ayrı kavramlardır: Wants= ve Requires= neyin birlikte başlatılacağını, After= ve Before= hangi sırayla başlatılacağını söyler. Yalnızca Wants= yazıp After= yazmazsan iki birim aynı anda başlar.",
t:[["Türler","service, socket, target, mount, automount, timer, path, device, slice"],["Konumlar","/usr/lib/systemd/system (dağıtım), /etc/systemd/system (yönetici)"],["Bağımlılık","Wants=, Requires=, BindsTo="],["Sıralama","After=, Before="],["Komutlar","systemctl status, enable, edit, cat, list-dependencies"]],
d:{k:"seq",a:["systemctl","systemd","ornek.service"],s:[[0,1,"enable ornek.service","q"],[1,1,"multi-user.target.wants/ bağlantısı","n"],[1,2,"açılışta: After= sağlanınca başlat","q"],[2,1,"çöktü","e"],[1,2,"Restart=on-failure: yeniden başlat","q"]]},
cap:"enable, birimi bir hedefin istek listesine ekler."
,x:["Basit bir servis birimi",`[Unit]
Description=Örnek servis
Wants=network-online.target
After=network-online.target

[Service]
ExecStart=/usr/local/bin/ornek
Restart=on-failure

[Install]
WantedBy=multi-user.target`]},

{id:"target",c:"systemd",a:"Target",f:"systemd targets",tr:"Hedefler",y:"senkronizasyon noktası",
o:"Birimleri gruplayan ve açılışta ulaşılacak durumları tanımlayan özel birimler.",
h:"Hedefler eski runlevel kavramının yerini alır ama daha esnektir. Açılışta systemd, default.target bağlantısının gösterdiği hedefe (masaüstünde genellikle graphical.target) ulaşmaya çalışır ve bunun için gereken bütün bağımlılık zincirini çözer: önce dosya sistemleri (local-fs.target), sonra temel sistem hizmetleri (sysinit.target, basic.target), ardından servisler (multi-user.target) ve en sonda grafik oturum. rescue.target ve emergency.target kurtarma için kullanılır. Varsayılan hedef systemctl get-default ile görülür, set-default ile değiştirilir.",
t:[["Açılış zinciri","local-fs → sysinit → basic → multi-user → graphical"],["Eski karşılıklar","runlevel 1 = rescue, 3 = multi-user, 5 = graphical"],["Kurtarma","rescue.target, emergency.target"],["Komutlar","systemctl get-default, set-default, isolate"],["Belge","man bootup, man systemd.special"]],
d:{k:"stack",l:["local-fs.target|dosya sistemleri bağlandı","sysinit.target|udev, swap, journal, tmpfiles","basic.target|soketler, zamanlayıcılar, yollar","multi-user.target|ağ, sshd, cron…","graphical.target|ekran yöneticisi (SDDM, GDM)"]},
cap:"Masaüstü açılışında ulaşılan hedefler, sırasıyla."},

{id:"soket",c:"systemd",a:"Socket",f:"Parallel start & socket activation",tr:"Paralel başlatma ve soket etkinleştirme",y:"teknik",
o:"Servisleri mümkün olduğunca aynı anda başlatma ve bir servisi ilk bağlantı gelince çalıştırma.",
h:"systemd, aralarında After= ilişkisi olmayan birimleri paralel başlatır; açılışın hızlı olmasının asıl nedeni budur. Soket etkinleştirmede soketi servisin kendisi değil systemd açar. Böylece soket açılışın çok başında hazır olur; bu sokete bağlanmak isteyen başka bir servis, asıl servisin başlamasını beklemek zorunda kalmaz. İlk bağlantı geldiğinde systemd servisi başlatır ve dinleyen soketi ona devreder. D-Bus etkinleştirmesi aynı fikrin D-Bus servisleri için olanıdır.",
t:[["Paralellik","After=/Before= yoksa birimler aynı anda başlar"],["Soket birimi",".socket dosyası: ListenStream=, ListenDatagram="],["Örnekler","systemd-journald.socket, cups.socket, dbus.socket"],["Benzer","D-Bus etkinleştirme, path ve timer birimleri"]],
d:{k:"seq",a:["İstemci","systemd (soket)","cups.service"],s:[[0,1,"bağlan /run/cups/cups.sock","q"],[1,2,"ilk bağlantı: servisi başlat","e"],[1,2,"dinleyen soketi devret","q"],[2,0,"yanıt","r"]]},
cap:"Soket hazırdır; servis ancak gerçekten gerektiğinde başlar."},

{id:"udev",c:"systemd",a:"udev",f:"systemd-udevd device manager",tr:"Cihaz yöneticisi",y:"servis",
o:"Çekirdeğin cihaz olaylarını dinleyip izinleri, kalıcı adları ve modül yüklemeyi ayarlayan servis.",
h:"Cihaz dosyalarını /dev altında çekirdek kendisi (devtmpfs) oluşturur; udev ise bu cihazlara kurallara göre izin, sahip, kalıcı ad ve sembolik bağlantı verir. /dev/disk/by-uuid/ ve /dev/disk/by-id/ altındaki bağlantılar udev'in işidir. Kurallar /usr/lib/udev/rules.d ve /etc/udev/rules.d altındaki dosyalardadır ve cihazın özniteliklerine göre eşleşir. Örneğin bir ST-LINK hata ayıklayıcısının root olmadan kullanılabilmesi için bir udev kuralı gerekir. udevadm monitor olayları canlı izlemeyi, udevadm info bir cihazın özniteliklerini görmeyi sağlar.",
t:[["Kurallar","/usr/lib/udev/rules.d, /etc/udev/rules.d"],["Kalıcı adlar","/dev/disk/by-uuid, by-id, by-path"],["Araçlar","udevadm monitor, udevadm info, udevadm control --reload"],["Erişim","TAG+=\"uaccess\": oturumdaki kullanıcıya erişim"]],
d:{k:"seq",a:["Çekirdek","systemd-udevd","/dev"],s:[[0,1,"uevent: add usb 0483:374b","e"],[1,1,"kural eşleşti","n"],[1,2,"izinleri ayarla (uaccess)","q"]]},
cap:"Bir ST-LINK takıldığında udev, oturumdaki kullanıcıya erişim verir."
,x:["/etc/udev/rules.d/49-stlink.rules (örnek)",`SUBSYSTEM=="usb", ATTR{idVendor}=="0483", ATTR{idProduct}=="374b", \\
    MODE="0660", TAG+="uaccess"`]},

{id:"fstab",c:"systemd",a:"fstab",f:"/etc/fstab & mount units",tr:"Bağlama noktaları",y:"yapılandırma",
o:"Hangi diskin nereye bağlanacağının yazıldığı dosya ve systemd'nin ondan ürettiği bağlama birimleri.",
h:"systemd /etc/fstab dosyasını doğrudan okumaz; açılışın çok başında çalışan systemd-fstab-generator her satır için bir .mount birimi üretir ve bunları /run/systemd/generator altına koyar. Bu birimler local-fs.target'tan önce bağlanır. Böylece fstab'daki seçenekler systemd'nin bağımlılık sistemine katılır: nofail ile bir disk yoksa açılış durmaz, x-systemd.automount ile disk ilk erişimde bağlanır. Kök dosya sistemi initramfs'te salt okunur bağlanmışsa okuma-yazma kipine geçirilmesi de bu aşamada olur.",
t:[["Üreteç","systemd-fstab-generator → /run/systemd/generator/*.mount"],["Seçenekler","nofail, noauto, x-systemd.automount, x-systemd.device-timeout="],["Görmek","findmnt, systemctl list-units -t mount"],["Kimlik","UUID=…, LABEL=…, PARTUUID=…"]],
d:{k:"seq",a:["/etc/fstab","Üreteç","systemd"],s:[[0,1,"açılışın başında okunur","q"],[1,2,"home.mount, boot.mount üret","r"],[2,2,"local-fs.target'tan önce bağla","n"]]},
cap:"fstab satırları systemd birimlerine dönüşür."
,x:["/etc/fstab (btrfs alt birimleriyle, örnek)",`UUID=…  /      btrfs  rw,noatime,subvol=@      0 0
UUID=…  /home  btrfs  rw,noatime,subvol=@home  0 0
UUID=…  /boot  vfat   umask=0077               0 2`]},

{id:"journald",c:"systemd",a:"journald",f:"systemd-journald",tr:"Günlük servisi",y:"servis",
o:"Çekirdeğin ve bütün servislerin çıktısını dizinli bir ikili günlükte toplayan servis.",
h:"journald çekirdek mesajlarını (/dev/kmsg), servislerin standart çıktısını ve syslog mesajlarını tek bir yerde toplar. Her kayda servis adı, PID, açılış kimliği ve öncelik gibi alanlar eklenir; bu yüzden filtrelemek kolaydır. /var/log/journal dizini varsa günlük kalıcıdır ve önceki açılışların kayıtları da okunabilir. Açılış sorunlarında ilk bakılacak yer journalctl -b -p err komutudur: bu açılıştaki hata seviyesindeki bütün mesajları gösterir.",
t:[["Bu açılış","journalctl -b"],["Önceki açılış","journalctl -b -1"],["Yalnız hatalar","journalctl -b -p err"],["Bir servis","journalctl -u sshd"],["Kalıcılık","/var/log/journal (Storage=auto)"]],
d:{k:"seq",a:["Çekirdek","Servisler","journald","journalctl"],s:[[0,2,"/dev/kmsg","e"],[1,2,"stdout, stderr, syslog","e"],[2,2,"dizinli ikili günlük","n"],[3,2,"-b -p err","q"],[2,3,"bu açılıştaki hatalar","r"]]},
cap:"Bütün kaynaklar tek bir günlükte birleşir."},

{id:"analyze",c:"systemd",a:"analyze",f:"systemd-analyze",tr:"Açılış süresini ölçmek",y:"araç",
o:"Açılışın hangi aşamasının ve hangi servisin ne kadar sürdüğünü gösteren araç.",
h:"systemd-analyze açılış süresini beş parçaya böler: ürün yazılımı, önyükleyici, çekirdek, initrd ve kullanıcı alanı. İlk iki değer UEFI'den ve önyükleyiciden alınır (systemd-boot bu bilgiyi verir). blame alt komutu servisleri başlama sürelerine göre sıralar; ama paralel başlayan servislerde en uzun süren her zaman açılışı geciktiren değildir. critical-chain gerçekten bekleten zinciri gösterir. plot ise bütün açılışı bir SVG zaman çizelgesi olarak çizer.",
t:[["Özet","systemd-analyze"],["Servis süreleri","systemd-analyze blame"],["Bekleten zincir","systemd-analyze critical-chain"],["Zaman çizelgesi","systemd-analyze plot > acilis.svg"],["Güvenlik puanı","systemd-analyze security"]],
d:{k:"stack",l:["firmware|UEFI: POST, bellek eğitimi","loader|önyükleyici menüsü ve okuma","kernel|çekirdek, ilk sürücüler","initrd|kök diski bulma, LUKS","userspace|systemd hedefleri, giriş ekranı"]},
cap:"systemd-analyze'ın böldüğü beş aşama."
,x:["systemd-analyze (örnek)",`$ systemd-analyze
Startup finished in 6.102s (firmware) + 1.204s (loader) + 1.391s (kernel)
  + 2.310s (initrd) + 4.812s (userspace) = 15.821s
graphical.target reached after 4.790s in userspace.`]},

/* ---------- OTURUM ---------- */
{id:"getty",c:"oturum",a:"getty",f:"getty & login",tr:"Metin konsolunda giriş",y:"oturum",
o:"Metin konsolunda kullanıcı adını sorup girişi başlatan küçük program.",
h:"systemd sanal konsollar için getty@ttyN.service birimlerini ihtiyaç oldukça başlatır; Ctrl+Alt+F3 ile bir konsola geçince orada agetty çalışır. agetty terminali hazırlar ve kullanıcı adını sorar, ardından login programını çalıştırır. login parolayı PAM aracılığıyla doğrular, oturumu kaydeder ve kullanıcının kabuğunu başlatır. Seri port üzerinden giriş için serial-getty@ttyS0.service kullanılır; console=ttyS0 parametresi verilirse systemd bunu kendiliğinden başlatır.",
t:[["Birimler","getty@tty2.service, serial-getty@ttyS0.service"],["Programlar","agetty → login → kabuk"],["Kimlik doğrulama","PAM (pam_unix, pam_systemd)"],["Konsol değiştirme","Ctrl+Alt+F1 … F6"]],
d:{k:"seq",a:["systemd","agetty (tty2)","login + PAM","Kabuk"],s:[[0,1,"getty@tty2 başlat","q"],[1,2,"kullanıcı adı","q"],[2,2,"parola kontrolü (pam_unix)","n"],[2,3,"exec bash","q"]]},
cap:"Metin konsolunda giriş: üç program sırayla birbirini çağırır."},

{id:"logind",c:"oturum",a:"logind",f:"systemd-logind",tr:"Oturum yöneticisi",y:"servis",
o:"Kullanıcı oturumlarını kaydeden, cihaz erişimini ve güç tuşlarını yöneten servis.",
h:"Bir kullanıcı giriş yaptığında pam_systemd oturumu logind'e kaydeder. logind kullanıcı için user@UID.service adlı kişisel bir systemd örneğini ve /run/user/UID altında geçici bir dizini (XDG_RUNTIME_DIR) hazırlar. Ayrıca aktif oturuma ekran (DRM) ve girdi cihazlarına erişim verir; Wayland bileşimcisi bu cihazları root olmadan logind aracılığıyla açar. Güç düğmesi, kapak kapatma ve boşta kalma davranışları da /etc/systemd/logind.conf ile logind'de ayarlanır.",
t:[["Kayıt","pam_systemd → logind"],["Kullanıcı yöneticisi","user@1000.service (systemd --user)"],["Geçici dizin","/run/user/1000"],["Güç tuşları","HandlePowerKey=, HandleLidSwitch= (logind.conf)"],["Komutlar","loginctl list-sessions, loginctl session-status"]],
d:{k:"seq",a:["Ekran yöneticisi","pam_systemd","logind","user@1000"],s:[[0,1,"oturum aç","q"],[1,2,"oturumu kaydet","q"],[2,3,"kullanıcı yöneticisini başlat","q"],[2,0,"XDG_RUNTIME_DIR=/run/user/1000","r"]]},
cap:"Oturum kaydedilir, kullanıcının kendi systemd örneği başlar."},

{id:"sddm",c:"oturum",a:"SDDM",f:"Display manager",tr:"Ekran yöneticisi (giriş ekranı)",y:"oturum",
o:"Grafik giriş ekranını gösterip seçilen masaüstü oturumunu başlatan program.",
h:"graphical.target, display-manager.service adlı bir takma ada bağlıdır; bu ad KDE'de SDDM'yi, GNOME'da GDM'yi gösterir. Ekran yöneticisi önce karşılama ekranını (greeter) çizer; karşılama ekranı da aslında bir Wayland ya da X istemcisidir. Kullanıcı parolasını girince PAM ile doğrular, logind'e oturumu kaydettirir ve seçilen oturumu /usr/share/wayland-sessions/ altındaki .desktop dosyasına göre başlatır. Otomatik giriş de ekran yöneticisinin ayarıdır.",
t:[["Takma ad","display-manager.service"],["Örnekler","SDDM (KDE), GDM (GNOME), LightDM, greetd"],["Oturum dosyaları","/usr/share/wayland-sessions/, /usr/share/xsessions/"],["SDDM ayarları","/etc/sddm.conf.d/"]],
d:{k:"seq",a:["graphical.target","SDDM","PAM","Plasma"],s:[[0,1,"display-manager.service","q"],[1,1,"karşılama ekranı","n"],[1,2,"kimlik doğrula","q"],[2,1,"başarılı","r"],[1,3,"plasma.desktop oturumunu başlat","q"]]},
cap:"Giriş ekranından masaüstü oturumuna geçiş."},

{id:"wayland",c:"oturum",a:"Wayland",f:"Wayland compositor",tr:"Wayland bileşimcisi",y:"görüntü sunucusu",
o:"Ekranı çizen, girdileri pencerelere dağıtan ve uygulamalarla Wayland protokolüyle konuşan program.",
h:"Wayland'de görüntü sunucusu ile pencere yöneticisi aynı programdır: KDE'de KWin, GNOME'da Mutter. Bileşimci ekran kartını DRM/KMS aracılığıyla, klavye ve fareyi libinput ile kullanır; bu cihazları logind'den alır. Uygulamalar $XDG_RUNTIME_DIR/wayland-0 soketine bağlanır, çizdikleri tamponları gönderir; bileşimci bunları birleştirip ekran yenilemesine (vblank) uygun anda ekrana basar. X11 uygulamaları Xwayland aracılığıyla çalışır. Açılışın daha erken anlarında, GPU sürücüsü yüklenmeden önce görüntüyü simpledrm ya da efifb gibi basit sürücüler sağlar.",
t:[["Ekran","DRM/KMS: /dev/dri/card*"],["Girdi","libinput: /dev/input/event*"],["Soket","$XDG_RUNTIME_DIR/wayland-0"],["X11 uyumu","Xwayland"],["Örnekler","KWin, Mutter, sway, Hyprland"]],
d:{k:"seq",a:["Uygulama","KWin","Çekirdek DRM","Ekran"],s:[[0,1,"wl_surface.commit (tampon)","q"],[1,1,"sahneyi birleştir","n"],[1,2,"atomik KMS commit","q"],[2,3,"tarama (scanout)","e"],[2,1,"vblank: sayfa çevrildi","r"]]},
cap:"Bir karenin uygulamadan ekrana yolculuğu."},

/* ---------- GÖMÜLÜ ---------- */
{id:"raspberry-pi",c:"gomulu",a:"Raspberry Pi",f:"Raspberry Pi boot sequence",tr:"Raspberry Pi açılışı",y:"kart",
o:"Arm çekirdeklerinden önce SoC'deki boot ROM'un ve EEPROM'daki önyükleyicinin çalıştığı açılış.",
h:"Raspberry Pi'de PC'deki UEFI'nin yerini kartın kendi önyükleyicisi alır. Pi 4 ve Pi 5'te SoC'deki boot ROM, kart üzerindeki SPI EEPROM'da duran önyükleyiciyi yükler; Pi 4'te bu kod VideoCore GPU üzerinde çalışır. Önyükleyici, önyükleme sırasına göre SD kart, USB ya da NVMe'deki FAT bölümünü bulur, config.txt dosyasını okur, çekirdeği, cihaz ağacını ve overlay'leri belleğe yükler, cmdline.txt'deki komut satırını ekler ve ancak sonra Arm çekirdeklerini başlatır. Önyükleyici rpi-eeprom-update ile güncellenir.",
t:[["İlk kod","SoC boot ROM → SPI EEPROM önyükleyicisi"],["Yapılandırma","config.txt, cmdline.txt (FAT bölümünde)"],["Çekirdek","kernel8.img (Pi 4, 64 bit), kernel_2712.img (Pi 5)"],["Overlay","dtoverlay=… satırları"],["Araçlar","rpi-eeprom-update, raspi-config"]],
d:{k:"seq",a:["Boot ROM","EEPROM önyükleyici","SD / USB / NVMe","Arm çekirdekleri"],s:[[0,1,"önyükleyiciyi yükle","q"],[1,2,"config.txt oku","q"],[2,1,"çekirdek + DTB + overlay'ler","r"],[1,1,"cmdline.txt, ağacı birleştir","n"],[1,3,"çekirdekleri başlat","e"]]},
cap:"Arm çekirdekleri çalışmaya başladığında çekirdek zaten bellektedir."},

{id:"u-boot",c:"gomulu",a:"U-Boot",f:"Das U-Boot",tr:"U-Boot önyükleyicisi",y:"önyükleyici",
o:"Arm ve RISC-V kartlarının fiilen standart önyükleyicisi; DRAM'i başlatıp Linux'u yükler.",
h:"Birçok SoC'de boot ROM ancak küçük dahili SRAM'e kod yükleyebilir. Bu yüzden U-Boot iki parçalıdır: SPL (Secondary Program Loader) SRAM'e sığar, DRAM'i başlatır ve asıl U-Boot'u DRAM'e yükler. Asıl U-Boot bir komut satırı sunar; ortam değişkenlerinde saklanan bootcmd betiğini çalıştırarak çekirdeği SD karttan, eMMC'den, USB'den ya da ağdan (TFTP) okur ve başlatır. Standart önyükleme (bootstd) extlinux.conf dosyalarını ya da UEFI önyükleyicilerini bulabilir; U-Boot kendisi de bir UEFI arayüzü sunarak GRUB'u çalıştırabilir.",
t:[["Aşamalar","Boot ROM → SPL (SRAM) → U-Boot (DRAM)"],["Ortam","printenv, setenv, saveenv; bootcmd"],["Çekirdek başlatma","booti (arm64 Image), bootz, bootm (FIT)"],["Kaynaklar","SD, eMMC, USB, NVMe, TFTP"],["Uyumluluk","extlinux.conf, UEFI (bootefi)"]],
d:{k:"stack",l:["Boot ROM|SoC içinde, değiştirilemez","SPL|dahili SRAM'de: DRAM'i başlatır","TF-A BL31|arm64: güvenli izleyici","U-Boot|ortam, bootcmd, ağ, USB","Linux|Image + DTB + initramfs"]},
cap:"Tipik bir arm64 kartta açılış zinciri."
,x:["U-Boot komut satırı (örnek)",`=> load mmc 0:1 \${kernel_addr_r} Image
=> load mmc 0:1 \${fdt_addr_r} kart.dtb
=> setenv bootargs console=ttyS0,115200 root=/dev/mmcblk0p2 rw
=> booti \${kernel_addr_r} - \${fdt_addr_r}`]},

{id:"tf-a",c:"gomulu",a:"TF-A",f:"Trusted Firmware-A boot flow",tr:"Güvenilir ürün yazılımı akışı",y:"ürün yazılımı",
o:"arm64 sistemlerde güvenli dünyayı ve EL3 düzeyini hazırlayan, Arm'ın referans ürün yazılımı.",
h:"Arm'ın 64 bitlik mimarisinde en yüksek ayrıcalık seviyesi EL3'tür ve burada güvenli izleyici çalışır. Trusted Firmware-A açılışı aşamalara böler: BL1 genellikle boot ROM'dadır, BL2 sonraki imajları yükleyip doğrular, BL31 EL3'te kalıcı olarak yerleşir. BL32 isteğe bağlı olarak güvenli dünyada çalışan bir işletim sistemidir (OP-TEE gibi), BL33 ise normal dünyanın önyükleyicisidir: U-Boot ya da UEFI. Linux çalışırken diğer çekirdekleri açmak ve kapatmak için PSCI aracılığıyla BL31'e smc çağrısı yapar.",
t:[["Aşamalar","BL1, BL2, BL31, BL32, BL33"],["EL3","BL31: güvenli izleyici, PSCI"],["Güvenli dünya","BL32: OP-TEE"],["Normal dünya","BL33: U-Boot ya da UEFI → Linux"],["PSCI","CPU_ON, CPU_OFF, SYSTEM_RESET (smc çağrısı)"]],
d:{k:"stack",l:["BL1|boot ROM (EL3)","BL2|güvenilir önyükleme, imajları yükler","BL31|EL3'te kalıcı: PSCI, SMC","BL32|OP-TEE (güvenli dünya)","BL33|U-Boot ya da UEFI → Linux"]},
cap:"Trusted Firmware-A'nın açılış aşamaları."},

{id:"cortex-m-reset",c:"gomulu",a:"Reset_Handler",f:"Cortex-M reset sequence",tr:"Mikrodenetleyici açılışı",y:"mikrodenetleyici",
o:"Bir STM32'nin güç geldiği anda vektör tablosundan yığın işaretçisini ve ilk fonksiyonu okuyup main()'e ulaşması.",
h:"Cortex-M çekirdeğinde ürün yazılımı, önyükleyici ya da işletim sistemi zinciri yoktur. Çekirdek resetten çıkınca 0x00000000 adresindeki ilk kelimeyi yığın işaretçisine (MSP), ikinci kelimeyi program sayacına yükler. STM32'de varsayılan durumda bu adres Flash'ın başına (0x08000000) eşlenir. Gösterilen Reset_Handler fonksiyonu başlatma kodudur: başlangıç değerli değişkenleri (.data) Flash'tan SRAM'e kopyalar, .bss bölümünü sıfırlar, SystemInit() ile saatleri ayarlar ve main()'i çağırır. Bütün bu düzeni bağlayıcı betiği (linker script) belirler.",
t:[["İlk iki kelime","[0x0] başlangıç MSP, [0x4] Reset_Handler adresi"],["STM32 Flash","0x08000000 (0x0'a eşlenir)"],["Başlatma kodu",".data kopyala, .bss sıfırla, SystemInit(), main()"],["Belirleyen","Bağlayıcı betiği (.ld) ve startup_*.s"]],
d:{k:"seq",a:["Çekirdek","Flash (0x08000000)","SRAM"],s:[[0,1,"oku [0x0]: başlangıç SP","q"],[0,1,"oku [0x4]: Reset_Handler","q"],[0,2,".data kopyala, .bss sıfırla","q"],[0,0,"SystemInit() → main()","n"]]},
cap:"Bir mikrodenetleyicinin açılışı birkaç mikrosaniye sürer."
,x:["C ile en basit başlatma kodu",`extern uint32_t _estack, _sidata, _sdata, _edata, _sbss, _ebss;

void Reset_Handler(void) {
    uint32_t *src = &_sidata, *dst = &_sdata;
    while (dst < &_edata) *dst++ = *src++;     // .data
    for (dst = &_sbss; dst < &_ebss; ) *dst++ = 0;  // .bss
    SystemInit();
    main();
}

__attribute__((section(".isr_vector")))
const void *vektorler[] = { &_estack, Reset_Handler /* , NMI, HardFault, ... */ };`]},

{id:"boot-pinleri",c:"gomulu",a:"BOOT0",f:"STM32 boot modes & system bootloader",tr:"Önyükleme pinleri ve sistem önyükleyicisi",y:"mikrodenetleyici",
o:"Bir STM32'nin açılışta Flash'tan mı yoksa dahili ROM'daki önyükleyiciden mi başlayacağını seçen pinler.",
h:"STM32'nin BOOT0 pini (bazı ailelerde BOOT1 ya da seçenek baytlarıyla birlikte) resetin ardından hangi belleğin 0x00000000 adresine eşleneceğini belirler. BOOT0 = 0 ise uygulamanın bulunduğu ana Flash'tan başlanır. BOOT0 = 1 ise ST'nin fabrikada yazdığı sistem önyükleyicisi çalışır; bu önyükleyici USART, USB DFU, I2C, SPI ya da CAN üzerinden yeni yazılım yüklemeyi sağlar. Hangi aileyle hangi arabirimin desteklendiği ST'nin AN2606 uygulama notunda listelenir. Bu sayede kart, hata ayıklayıcı olmadan da programlanabilir.",
t:[["BOOT0 = 0","Ana Flash (uygulama)"],["BOOT0 = 1, BOOT1 = 0","Sistem belleği (ROM önyükleyici)"],["BOOT0 = 1, BOOT1 = 1","Dahili SRAM (F4 gibi ailelerde)"],["Araçlar","STM32CubeProgrammer, dfu-util, stm32flash"],["Belge","ST AN2606"]],
d:{k:"seq",a:["BOOT0 pini","Çekirdek","Sistem önyükleyicisi","Bilgisayar"],s:[[0,1,"BOOT0 = 1, reset","e"],[1,2,"ROM'dan başla","q"],[3,2,"USB DFU: yeni yazılım","q"],[2,2,"Flash'a yaz","n"]]},
cap:"BOOT0 yüksekken STM32, USB üzerinden programlanabilir hale gelir."},

/* ---------- SORUN GİDERME ---------- */
{id:"panic",c:"sorun",a:"Kernel panic",f:"Kernel panic on boot",tr:"Çekirdek paniği",y:"hata",
o:"Çekirdeğin devam edemeyeceği bir hatayla karşılaşıp durması; açılışta en sık kök disk bulunamadığında görülür.",
h:"Açılıştaki en bilinen panik mesajı \"VFS: Unable to mount root fs on unknown-block(0,0)\"dır. Genellikle initramfs'in eksik ya da bozuk olduğunu, kök diskin sürücüsünün initramfs'e eklenmediğini veya root= parametresinin yanlış olduğunu gösterir. systemd tabanlı initramfs'te benzer durumda panik yerine bir süre beklenir ve acil durum kabuğuna düşülür. Oops ise daha hafif bir hatadır; çekirdek o işlemi sonlandırıp çalışmaya devam edebilir. panic=10 parametresi panikten 10 saniye sonra otomatik yeniden başlatır; kdump panik anının bellek dökümünü kaydeder.",
t:[["Klasik mesaj","VFS: Unable to mount root fs on unknown-block(0,0)"],["Sık nedenler","initramfs eksik, sürücü eksik, yanlış root="],["Oops","Hafif hata; çekirdek devam edebilir"],["Parametreler","panic=10, oops=panic"],["Döküm","kdump, pstore (/sys/fs/pstore)"]],
d:{k:"seq",a:["Çekirdek","initramfs","Disk"],s:[[0,1,"/init çalıştır","q"],[1,2,"root=UUID=… ara","q"],[2,1,"bulunamadı (sürücü yok)","e"],[1,0,"acil kabuk ya da panik","e"]]},
cap:"Kök disk bulunamazsa açılış burada durur."},

{id:"kurtarma",c:"sorun",a:"rescue",f:"Rescue & emergency boot",tr:"Kurtarma kipleri",y:"kurtarma",
o:"Sistem normal açılmadığında daha az şey başlatan kiplerle içeri girmenin yolları.",
h:"Önyükleyici menüsünde girdiyi düzenleyip komut satırına bir parametre eklemek yeterlidir. systemd.unit=rescue.target dosya sistemlerini bağlar ve root kabuğu açar, ağı ve grafik oturumu başlatmaz. systemd.unit=emergency.target daha da azını yapar: yalnızca kökü salt okunur bağlar. initramfs'te takılan bir sorun için rd.systemd.unit=emergency.target initramfs içinde bir kabuk açar. Son çare olarak init=/bin/bash, systemd'yi hiç çalıştırmadan doğrudan bir kabuk verir; bu durumda kök salt okunurdur ve mount -o remount,rw / ile yazılabilir hale getirilir.",
t:[["rescue","systemd.unit=rescue.target"],["emergency","systemd.unit=emergency.target"],["initramfs içinde","rd.systemd.unit=emergency.target (dracut: rd.break)"],["Son çare","init=/bin/bash, sonra mount -o remount,rw /"],["Düzenleme","systemd-boot: e tuşu · GRUB: e tuşu"]],
d:{k:"stack",l:["graphical.target|normal masaüstü","multi-user.target|grafik yok, ağ var","rescue.target|tek kullanıcı, dosya sistemleri bağlı","emergency.target|yalnızca kök, salt okunur","init=/bin/bash|systemd hiç çalışmaz"]},
cap:"Aşağı indikçe daha az şey başlatılır, sorunu ayırmak kolaylaşır."},

{id:"sysrq",c:"sorun",a:"SysRq",f:"Magic SysRq key",tr:"Sihirli SysRq tuşu",y:"acil durum",
o:"Sistem kilitlendiğinde bile çekirdeğe doğrudan komut göndermeyi sağlayan tuş kombinasyonları.",
h:"Alt + SysRq (Print Screen) + bir harf, kullanıcı alanı tamamen donmuş olsa bile çekirdek tarafından işlenir. Güvenli yeniden başlatma için bilinen sıra REISUB'dur: klavyeyi geri al (R), süreçlere sonlanma sinyali gönder (E), öldür (I), diskleri eşitle (S), salt okunur yeniden bağla (U) ve yeniden başlat (B). Hangi işlevlerin açık olduğunu /proc/sys/kernel/sysrq değeri belirler; systemd'nin varsayılanı 16'dır ve yalnızca eşitlemeye izin verir. Aynı komutlar root olarak /proc/sysrq-trigger dosyasına yazılarak da verilebilir.",
t:[["Sıra","R E I S U B"],["İzin maskesi","/proc/sys/kernel/sysrq (1 = hepsi, systemd varsayılanı 16)"],["Kalıcı ayar","/etc/sysctl.d/*.conf: kernel.sysrq = 1"],["Komutla","echo s > /proc/sysrq-trigger"]],
d:{k:"seq",a:["Klavye","Çekirdek","Diskler"],s:[[0,1,"Alt+SysRq+S","q"],[1,2,"sync","q"],[0,1,"Alt+SysRq+U","q"],[1,2,"salt okunur yeniden bağla","q"],[0,1,"Alt+SysRq+B","q"],[1,1,"hemen yeniden başlat","n"]]},
cap:"Kilitlenen bir sistemi veri kaybetmeden yeniden başlatmanın son üç adımı."},

{id:"chroot",c:"sorun",a:"chroot",f:"Repairing from a live USB",tr:"Canlı USB ile onarım",y:"kurtarma",
o:"Sistem hiç açılmıyorsa canlı bir USB'den başlatıp kurulu sisteme chroot ile girerek önyüklemeyi onarmak.",
h:"Önyükleyici silindiyse, initramfs bozulduysa ya da bir güncelleme yarıda kaldıysa sistem kendi başına açılamaz. Canlı bir USB'den başlatılır, kurulu sistemin kök bölümü ve ESP bağlanır, ardından arch-chroot (ya da elle /proc, /sys, /dev bağlanarak chroot) ile kurulu sistemin içine girilir. Bu noktada çalıştırılan her komut kurulu sistemin araçlarıyla ve onun dosyalarına uygulanır: initramfs yeniden üretilir, önyükleyici yeniden kurulur, paket güncellemesi tamamlanır. Şifreli diskte önce cryptsetup open ile kilit açılır.",
t:[["Kilit açma","cryptsetup open /dev/nvme0n1p2 root"],["Bağlama","mount /dev/mapper/root /mnt; mount /dev/nvme0n1p1 /mnt/boot"],["Girme","arch-chroot /mnt"],["Onarım","mkinitcpio -P; bootctl install ya da grub-install"]],
d:{k:"seq",a:["Canlı USB","Disk","chroot"],s:[[0,1,"kökü ve ESP'yi bağla","q"],[0,2,"arch-chroot /mnt","q"],[2,1,"mkinitcpio -P","q"],[2,1,"bootctl install","q"],[2,0,"çık ve yeniden başlat","r"]]},
cap:"Kurulu sistemin araçlarıyla, kurulu sistemi onarmak."
,x:["Canlı USB'den onarım (Arch, systemd-boot, örnek)",`# lsblk -f                         # bölümleri bul
# mount /dev/nvme0n1p2 /mnt
# mount /dev/nvme0n1p1 /mnt/boot
# arch-chroot /mnt
[chroot]# mkinitcpio -P
[chroot]# bootctl install
[chroot]# exit
# reboot`]}
];
