# Lapi

**Yakala, yap, süsle!** 8-10 yaş için yaratıcı parçacık oyunu.

Çocuklar yağan kar tanelerini, teknoloji simgelerini, yıldızları veya baloncukları fareyle toplar ve onlardan bir şeyler yapar. Eserlerini sergiye asar, birbirlerinin eserlerini oylar.

## Neler var?

- **4 tema:** Kar, Teknoloji, Uzay, Deniz
- **3 oyun türü:** Serbest yap, Çizgiyi izle, Sürpriz avı
- **Sergi:** takma ad ve simge seçme, eser asma, oylama
- **Yalnızca olumlu oy:** "Çok yaratıcı", "Çok eğlenceli", "Renkleri harika". Kimse kendine oy veremez.

## Çalıştırma

### Tek bilgisayar

`public/index.html` dosyasına çift tıklayın. Çocuklar sırayla takma ad seçip oynar. Veriler o tarayıcıda kalır.

### Sınıf ağı

Tek bir bilgisayara [Node.js](https://nodejs.org) 20 veya üstünü kurun, sonra proje klasöründe:

```
npm start
```

Ek paket kurmak gerekmez. Ekranda "Aynı ağdakiler" için bir adres yazar. Diğer bilgisayarlar o adresi açar. Açılmazsa güvenlik duvarında 3000 numaralı kapıya izin verin.

1. Öğretmen **Oyuncu seç > Oda kur** der ve 6 karakterlik kodu alır.
2. Öğrenciler kodla odaya katılır, takma ad seçer.
3. Eserler **Sergi** ekranında birkaç saniye içinde herkese görünür.

Öğretmen, odayı kurduğu tarayıcıdan oylamayı açıp kapatabilir, eser silebilir, oyuncu çıkarabilir ve odayı silebilir. Öğretmen yetkisi o tarayıcıda saklanır; tarayıcı verileri silinirse veya odadan çıkılırsa geri gelmez.

### İnternet

Projeyi Node.js çalıştıran bir barındırma hizmetine kurun. Başlatma komutu `npm start`. 
İnternete açmadan önce:

- `LAPI_SIFRE` ayarlayın. Yoksa adresi bilen herkes oda kurabilir.
- HTTPS kullanın.
- Kalıcı disk seçin ve `LAPI_DATA` ile gösterin. Disk kalıcı değilse sunucu yeniden başlayınca sergi silinir.

| Ayar | Anlamı | Varsayılan |
|---|---|---|
| `PORT` | Kapı numarası | `3000` |
| `LAPI_SIFRE` | Oda kurmak için öğretmen şifresi | boş |
| `LAPI_DATA` | Verilerin klasörü | `data` |
| `LAPI_GUN` | Kullanılmayan odanın silineceği gün sayısı | `30` |
| `LAPI_PROXY` | Sunucu bir ters vekilin arkasındaysa `1` | kapalı |

### GitHub Pages (github.io)

Sunucu gerekmez ama odalar çalışmaz: oyun tek bilgisayar modunda açılır.

1. Depoda **Settings > Pages > Source** bölümünden **GitHub Actions** seçin.
2. **Actions > Siteyi yayınla > Run workflow** ile yayınlayın. Sonraki her `main` gönderiminde site kendiliğinden güncellenir.

## Çocukların gizliliği

- Gerçek ad, e-posta veya fotoğraf istenmez. Sohbet yoktur.
- Sunucu takma adı, simgeyi, eser resmini, eser adını ve oyları tutar.
- 30 gün kullanılmayan oda kendiliğinden silinir.
- `data/` klasörü `.gitignore` içindedir. GitHub'a yüklemeyin.
- Takma adlar ve eserler önceden denetlenmez. Sergiyi bir yetişkin takip etmelidir.
- Yazı tipi Google Fonts'tan gelir. İnternet yoksa oyun yedek yazı tipiyle çalışır.
- İnternette kullanmadan önce okulunuzun kurallarına ve KVKK kapsamında veli izni gerekip gerekmediğine bakın.

## Klasörler

```
public/index.html      sayfa
public/css/style.css   görünüm
public/js/temalar.js   temalar: parçacıklar, süsler, şekiller, arka planlar
public/js/oyun.js      oyun: çizim, aletler, modlar
public/js/galeri.js    takma adlar, sergi, oylama
server.js              odalar için sunucu
test/                  sunucu testleri
```

## Birlikte geliştirme

1. `git switch -c ozellik-adi` ile bir dal açın.
2. Değişikliği yapın, `npm test` çalıştırın.
3. Dalı gönderip GitHub'da bir pull request açın. Testler orada da kendiliğinden çalışır.

Başlangıç için iyi bir iş: `temalar.js` içine yeni bir süs, fikir veya şekil eklemek. Yeni bir **tema** eklerken aynı adı `server.js` içindeki `AVATAR` satırına da yazın.

## Lisans

Henüz seçilmedi. Projeyi herkese açmadan önce bir `LICENSE` dosyası ekleyin.

## Oyun linki:
https://github.com/seyitalikara/lapi#lapi

## Giriş linki:
https://seyitalikara.github.io/lapi
