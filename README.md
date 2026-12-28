<p align="center"><img src=".github/assets/banner.png" alt="DailySaku" width="100%"></p>

<p align="center"><a href="https://github.com/DailySaku/DailySaku-app/releases"><img src="https://img.shields.io/badge/APK-build%20uji%20(debug)-4c1d95" alt="Unduh APK Android build uji"></a> <a href="https://dailysaku.github.io/DailySaku/"><img src="https://img.shields.io/badge/versi%20web-PWA-7c3aed" alt="Buka versi web DailySaku"></a> <a href="#lisensi"><img src="https://img.shields.io/badge/license-MIT-7c3aed" alt="License"></a></p>

# DailySaku — Android App

Aplikasi Android DailySaku (Capacitor), membungkus aplikasi web yang sama. APK yang tersedia saat ini adalah **build uji (debug)**, belum rilis produksi.

## Unduh aplikasi Android

[![Unduh APK DailySaku (build uji)](https://img.shields.io/badge/Unduh%20APK-Android%20(build%20uji)-7c3aed?style=for-the-badge&logo=android&logoColor=white)](https://github.com/DailySaku/DailySaku-app/releases/download/v1.0.0-uji/DailySaku-debug.apk)

**[⬇ Unduh APK langsung (build uji v1.0.0-uji)](https://github.com/DailySaku/DailySaku-app/releases/download/v1.0.0-uji/DailySaku-debug.apk)** · [Lihat halaman rilis](https://github.com/DailySaku/DailySaku-app/releases/tag/v1.0.0-uji)

<p align="center"><img src=".github/assets/mockup.png" alt="Mockup DailySaku" width="260"></p>


## Fitur native

- Ikon adaptif + splash screen ungu
- Kunci PIN opsional
- Pengingat catat pukul 20.00 bila hari ini belum mencatat
- Pindah data lewat ekspor-impor JSON — login Google native belum tersedia di APK, jadi backup Google Drive belum bisa dipakai di sini

## Instalasi APK

Unduh [`DailySaku-debug.apk`](https://github.com/DailySaku/DailySaku-app/releases/download/v1.0.0-uji/DailySaku-debug.apk) (build uji/debug, belum ditandatangani untuk rilis) dari [halaman rilis v1.0.0-uji](https://github.com/DailySaku/DailySaku-app/releases/tag/v1.0.0-uji), buka di HP Android (8+), lalu izinkan instal dari sumber ini bila diminta. Karena ini build uji, pasang hanya bila kamu paham risikonya; versi web/PWA tetap cara pakai utama.

## Build dari sumber

Folder `android/` tidak disimpan di repo; folder itu dihasilkan Capacitor dari `capacitor.config.json` dan `www/` saat build pertama.

```bash
npm install
[ -d android ] || npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```

Atau pakai workflow GitHub Actions `build-apk.yml`: workflow menjalankan `npx cap add android` otomatis bila folder `android/` belum ada, lalu `npx cap sync android` dan menghasilkan artifact `dailysaku-debug-internal-BUKAN-RILIS` (uji internal) dan `dailysaku-release-UNSIGNED-BUKAN-DISTRIBUSI` (release belum ditandatangani keystore rilis, tidak untuk dibagikan/dipasang sebagai rilis).

## Arsitektur

```text
.
├── capacitor.config.json
├── www/        # aplikasi web (sumber: repo DailySaku)
├── android/    # dihasilkan Capacitor (cap add android), paket id.dailysaku.app
└── .github/    # workflow build APK
```

> Catatan: login Google native **belum ada** di APK — itu membutuhkan OAuth client Android terpisah (paket `id.dailysaku.app` + SHA-1 keystore) yang belum dibuat. Sampai itu tersedia, backup Google Drive hanya bisa dipakai di versi web; di APK gunakan ekspor-impor JSON (file polos tanpa enkripsi) untuk pindah data.

## Roadmap (repo Android)

- [x] APK Android build uji pertama (debug)
- [x] Kunci PIN opsional + pengingat catat 20.00
- [ ] Login Google native di Android (OAuth client Android + SHA-1 keystore)
- [x] Kunci PIN PBKDF2
- [ ] Enkripsi lokal
- [ ] APK release bertanda tangan
- [ ] Rilis Play Store

## Kontribusi

Baca [CONTRIBUTING.md](CONTRIBUTING.md). Laporkan bug lewat Issues, jangan sertakan data keuangan pribadi.

## Lisensi

Proyek ini berlisensi [MIT](LICENSE). Nama dan logo DailySaku adalah milik DailySaku Team.

<p align="center">© 2026 DailySaku Team</p>
