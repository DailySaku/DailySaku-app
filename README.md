<p align="center"><img src=".github/assets/banner.png" alt="DailySaku — patokan jatah harian dari sisa uang tercatatmu" width="100%"></p>

<p align="center"><a href="https://github.com/DailySaku/DailySaku-app/actions/workflows/build-apk.yml"><img src="https://github.com/DailySaku/DailySaku-app/actions/workflows/build-apk.yml/badge.svg" alt="Build APK"></a> <a href="https://github.com/DailySaku/DailySaku-app/releases"><img src="https://img.shields.io/badge/APK-build%20uji%20(debug)-4c1d95" alt="Unduh APK Android build uji"></a> <a href="https://dailysaku.github.io/DailySaku/"><img src="https://img.shields.io/badge/versi%20web-PWA-7c3aed" alt="Buka versi web DailySaku"></a> <a href="#lisensi"><img src="https://img.shields.io/badge/license-MIT-7c3aed" alt="License"></a></p>

# DailySaku — Android App

Aplikasi Android DailySaku (Capacitor), membungkus aplikasi web yang sama. APK yang tersedia saat ini adalah **build uji (debug)**, belum rilis produksi.

## Unduh aplikasi Android

[![Unduh APK DailySaku (build uji)](https://img.shields.io/badge/Unduh%20APK-Android%20(build%20uji)-7c3aed?style=for-the-badge&logo=android&logoColor=white)](https://github.com/DailySaku/DailySaku-app/releases/download/v1.0.3-uji/DailySaku-v1.0.3-uji.apk)

**[⬇ Unduh APK langsung (build uji v1.0.3-uji)](https://github.com/DailySaku/DailySaku-app/releases/download/v1.0.3-uji/DailySaku-v1.0.3-uji.apk)** · [Lihat halaman rilis](https://github.com/DailySaku/DailySaku-app/releases/tag/v1.0.3-uji)

<p align="center"><img src="https://github.com/DailySaku/DailySaku/raw/HEAD/.github/assets/mockup.png" alt="Mockup contoh ilustrasi DailySaku, angka contoh bukan data nyata" width="260"></p>

<p align="center"><em>Mockup contoh ilustrasi — angka bukan data nyata. Jatah aman adalah perkiraan patokan dari sisa uang tercatat, bukan jaminan uang cukup sampai akhir bulan; setoran tabungan tercatat sebagai pengeluaran.</em></p>


## Fitur native

- Ikon adaptif + splash screen ungu
- Kunci PIN opsional
- Pengingat catat pukul 20.00 bila hari ini belum mencatat
- Pindah data lewat ekspor-impor JSON — login Google native belum tersedia di APK, jadi backup Google Drive belum bisa dipakai di sini

## Instalasi APK

Unduh [`DailySaku-v1.0.3-uji.apk`](https://github.com/DailySaku/DailySaku-app/releases/download/v1.0.3-uji/DailySaku-v1.0.3-uji.apk) (build uji/debug, belum ditandatangani untuk rilis) dari [halaman rilis v1.0.3-uji](https://github.com/DailySaku/DailySaku-app/releases/tag/v1.0.3-uji), buka di HP Android (8+), lalu izinkan instal dari sumber ini bila diminta. Karena ini build uji, pasang hanya bila kamu paham risikonya; versi web/PWA tetap cara pakai utama.

## Build dari sumber

Folder `android/` tidak disimpan di repo; folder itu dihasilkan Capacitor dari `capacitor.config.json` dan `www/` saat build pertama.

```bash
npm ci
[ -d android ] || npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```

Atau pakai workflow GitHub Actions `build-apk.yml`: workflow menjalankan `npx cap add android` otomatis bila folder `android/` belum ada, lalu `npx cap sync android` dan menghasilkan artifact `dailysaku-debug-internal-BUKAN-RILIS` (uji internal) dan `dailysaku-release-UNSIGNED-BUKAN-DISTRIBUSI` (release belum ditandatangani keystore rilis, tidak untuk dibagikan/dipasang sebagai rilis).

## Sinkronisasi web → www (satu sumber)

Sumber kebenaran aplikasi adalah repo web [DailySaku](https://github.com/DailySaku/DailySaku) (`index.html`, `manifest.webmanifest`, ikon). Folder `www/` di repo ini adalah salinannya dengan **tepat satu perbedaan**: baris `<script src="native.js"></script>` sebelum `</body>` (jembatan native Android; `sw.js` versi web tidak ikut disalin). Jangan edit `www/index.html` langsung — ubah di repo web, lalu sinkronkan:

```bash
scripts/sync-www.sh ../DailySaku   # path clone repo web
```

CI (`build-apk.yml`, job `drift`) membandingkan `www/` dengan repo web pada setiap push/PR dan menggagalkan build bila ada drift selain baris `native.js` itu.

Catatan rilis memakai template [.github/release-notes-template.md](.github/release-notes-template.md) (termasuk checksum SHA-256 dan syarat pemasangan).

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
