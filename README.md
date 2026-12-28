<p align="center"><img src=".github/assets/banner.png" alt="DailySaku" width="100%"></p>

<p align="center"><a href="https://dailysaku.github.io/DailySaku/"><img src="https://img.shields.io/badge/live-GitHub%20Pages-7c3aed" alt="GitHub Pages"></a> <a href="#"><img src="https://img.shields.io/badge/PWA-installable-4c1d95" alt="PWA"></a> <a href="#lisensi"><img src="https://img.shields.io/badge/license-MIT-7c3aed" alt="License"></a></p>

# DailySaku — Android App

Aplikasi Android DailySaku (Capacitor), membungkus aplikasi web yang sama. **Unduh APK uji:** [Releases](https://github.com/DailySaku/DailySaku-app/releases)

<p align="center"><img src=".github/assets/mockup.png" alt="Mockup DailySaku" width="260"></p>


## Fitur native

- Ikon adaptif + splash screen ungu
- Kunci PIN opsional
- Pengingat catat pukul 20.00 bila hari ini belum mencatat
- Data pindah lewat backup Drive / ekspor-impor JSON

## Instalasi APK

Unduh `DailySaku-debug.apk` dari Releases, buka di HP Android (8+), izinkan instal dari sumber ini.

## Build dari sumber

Folder `android/` tidak disimpan di repo; folder itu dihasilkan Capacitor dari `capacitor.config.json` dan `www/` saat build pertama.

```bash
npm install
[ -d android ] || npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```

Atau pakai workflow GitHub Actions `build-apk.yml`: workflow menjalankan `npx cap add android` otomatis bila folder `android/` belum ada, lalu `npx cap sync android` dan menghasilkan artifact APK debug + release unsigned.

## Arsitektur

```text
.
├── capacitor.config.json
├── www/        # aplikasi web (sumber: repo DailySaku)
├── android/    # dihasilkan Capacitor (cap add android), paket id.dailysaku.app
└── .github/    # workflow build APK
```

> Catatan: login Google native membutuhkan OAuth client Android terpisah (paket `id.dailysaku.app` + SHA-1 keystore); sampai itu dibuat, gunakan ekspor-impor JSON untuk pindah data.

## Roadmap

- [x] Aplikasi web + PWA offline
- [x] Backup Google Drive opsional
- [x] Landing page + halaman legal
- [x] APK Android uji pertama
- [ ] Login Google native di Android
- [ ] Kunci PIN PBKDF2 + enkripsi lokal
- [ ] Rilis Play Store

## Kontribusi

Baca [CONTRIBUTING.md](CONTRIBUTING.md). Laporkan bug lewat Issues, jangan sertakan data keuangan pribadi.

## Lisensi

Proyek ini berlisensi [MIT](LICENSE). Nama dan logo DailySaku adalah milik DailySaku Team.

<p align="center">© 2026 DailySaku Team</p>
