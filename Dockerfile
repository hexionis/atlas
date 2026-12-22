# Root yetkisi olmayan nginx, 8080 kapısı. Yalnızca yayınlanacak dosyalar tek tek kopyalanır.
# Yeni atlas eklenince klasörü için bir COPY satırı da ekle.
FROM nginxinc/nginx-unprivileged:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
WORKDIR /usr/share/nginx/html
COPY index.html 404.html stil.css uygulama.js LICENSE ./
COPY ortak ortak
COPY arayuz-atlasi arayuz-atlasi
COPY acik-kaynak-repo-atlasi acik-kaynak-repo-atlasi
COPY dijital-diller-atlasi dijital-diller-atlasi
COPY bilgisayar-mimarisi-atlasi bilgisayar-mimarisi-atlasi
COPY linux-onyukleme-atlasi linux-onyukleme-atlasi
COPY linux-dosya-sistemi-atlasi linux-dosya-sistemi-atlasi
COPY komut-satiri-atlasi komut-satiri-atlasi
EXPOSE 8080
