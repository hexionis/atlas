# Atlas

Bilgisayarın bilgisini haritalayan yedi atlas. Ana sayfa bir gece deniz haritasıdır: her atlas bir ada, her kavram ışığı yanan bir yerleşim. Bütün sayfalar koyu temalıdır. Derleme adımı ve çalışma zamanı bağımlılığı yoktur.

Yayın adresi: **https://atlas.romlab.dev/**

## Atlaslar

Her atlasın arayüzü kendi konusundan gelir.

| Atlas | İçerik | Tasarım |
|---|---|---|
| [Arayüz Atlası](https://atlas.romlab.dev/arayuz-atlasi/) | Yazılımların birbiriyle nasıl konuştuğu: API'ler, protokoller, kimlik doğrulama, ajanlar. | Metro ağı: kategoriler hat, terimler durak |
| [Açık Kaynak Repo Atlası](https://atlas.romlab.dev/acik-kaynak-repo-atlasi/) | Öne çıkan 453 GitHub reposunun aranabilir dizini. | Kitaplık: her repo bir kitap, sırt rengi dili |
| [Dijital Diller Atlası](https://atlas.romlab.dev/dijital-diller-atlasi/) | Devre tanımlamadan SQL'e bilgisayar dili aileleri. | Jeolojik kesit: indikçe yazı sıkışır ve ağırlaşır |
| [Bilgisayar Mimarisi Atlası](https://atlas.romlab.dev/bilgisayar-mimarisi-atlasi/) | İşlemci çekirdeği, önbellek, sanal bellek, kesmeler. | VLSI yonga yerleşimi ve veri föyü |
| [Linux Önyükleme Atlası](https://atlas.romlab.dev/linux-onyukleme-atlasi/) | Güç düğmesinden masaüstüne açılış zinciri. | Sayfa da önyüklenir: LED, BIOS, günlük, masaüstü |
| [Linux Dosya Sistemi Atlası](https://atlas.romlab.dev/linux-dosya-sistemi-atlasi/) | Inode'dan btrfs anlık görüntülerine, VFS'ten LUKS'a. | Dönen disk: halkalar konu, okuma kafası seçim |
| [Komut Satırı Atlası](https://atlas.romlab.dev/komut-satiri-atlasi/) | Kabuk, borular, metin araçları, betikler. | Yeşil şeritli yazıcı kâğıdı ve çalışan bir istem |

## Yapı

```
index.html, stil.css, uygulama.js   ana sayfa (deniz haritası)
404.html                            tek başına çalışır, dış dosya istemez
ortak/cekirdek.js, cekirdek.css     DOM yardımcıları, arama, canlı şema motoru
ortak/harita.js                     üretilen harita verisi
ortak/yazi.css, yazi/               siteyle birlikte sunulan yazı tipleri (SIL OFL)
ortak/kapak/                        paylaşım görselleri
<atlas>/veri.js                     içerik; metin düzeltmek için yalnız bu dosyaya dokun
<atlas>/stil.css, uygulama.js       o atlasa özgü tasarım ve davranış
araclar/                            harita, yazı tipi ve kapak üreteçleri
Dockerfile, nginx.conf              kendi sunucunda yayın
```

## İçerik değiştirme

1. `<atlas>/veri.js` içinde düzelt ya da ekle.
2. Kavram eklediysen ya da adını değiştirdiysen haritayı yenile:
   ```sh
   npm i --prefix /tmp/harita d3-contour d3-delaunay
   node araclar/harita-uret.mjs /tmp/harita/node_modules
   ```

## Yeni atlas ekleme

1. Türkçe karakter içermeyen, tireli bir klasör aç (`veri-yapilari-atlasi`): `index.html`, `veri.js`, `stil.css`, `uygulama.js`.
2. `araclar/harita-uret.mjs` içindeki `ADALAR` dizisine ada, renk ve konum ekle; betiği çalıştır.
3. Kökteki `index.html` içinde `#levhalar` listesine bir satır ekle.

Yollar göreli yazılır, `localStorage` anahtarları klasör adıyla başlar (`acik-kaynak-repo-atlasi:liste`).

## Yerelde çalıştırma

```sh
python3 -m http.server 8099
```

## Lisans

Bu repodaki içerik [Creative Commons Atıf 4.0 Uluslararası (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/deed.tr) lisansıyla paylaşılmaktadır. Atıf vermek koşuluyla ticari amaçlar dahil kopyalayabilir, dağıtabilir ve değiştirebilirsiniz.

Atıf örneği: *"Atlas — Efe Çelik, https://github.com/hexionis/atlas, CC BY 4.0"*

Lisansın tam metni: [LICENSE](LICENSE)
