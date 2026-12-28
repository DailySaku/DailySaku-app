#!/bin/bash
# Sinkron satu sumber: www/ SELALU salinan aplikasi web terbaru.
#
# Sumber kebenaran:
#   ../dailysaku/DailySaku.html      -> www/index.html (+ tag native.js)
#   ../dailysaku/manifest.webmanifest -> www/manifest.webmanifest
#   ../dailysaku/logo-final/{favicon,icon-192,icon-512}.png -> www/
# www/native.js adalah satu-satunya berkas khusus aplikasi (PIN/pengingat)
# dan memang tinggal di www/; skrip ini tidak menimpanya.
#
# Pakai:
#   ./sync-www.sh           salin sumber terbaru ke www/
#   ./sync-www.sh --check   gagal (exit 1) bila www/ belum sama dengan sumber
set -euo pipefail
APP="$(cd "$(dirname "$0")" && pwd)"
SRC="$APP/../dailysaku"
WWW="$APP/www"
MODE="${1:-sync}"

[ -f "$SRC/DailySaku.html" ] || { echo "sumber tidak ada: $SRC/DailySaku.html" >&2; exit 1; }
mkdir -p "$WWW"

# index.html = DailySaku.html + <script src="native.js"></script> sebelum </body>
TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT
python3 - "$SRC/DailySaku.html" "$TMP" <<'PY'
import pathlib, sys
src = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
if 'src="native.js"' not in src:
    assert "</body>" in src, "DailySaku.html tanpa </body>"
    src = src.replace("</body>", '<script src="native.js"></script>\n</body>', 1)
pathlib.Path(sys.argv[2]).write_text(src, encoding="utf-8")
PY

pasangan=(
  "$TMP:$WWW/index.html"
  "$SRC/manifest.webmanifest:$WWW/manifest.webmanifest"
  "$SRC/logo-final/favicon.png:$WWW/favicon.png"
  "$SRC/logo-final/icon-192.png:$WWW/icon-192.png"
  "$SRC/logo-final/icon-512.png:$WWW/icon-512.png"
)

if [ "$MODE" = "--check" ]; then
  gagal=0
  for p in "${pasangan[@]}"; do
    a="${p%%:*}"; b="${p##*:}"
    if ! cmp -s "$a" "$b"; then
      echo "www belum sinkron: $b (jalankan ./sync-www.sh)" >&2
      gagal=1
    fi
  done
  [ "$gagal" -eq 0 ] && echo "www sinkron dengan $SRC/DailySaku.html"
  exit "$gagal"
elif [ "$MODE" = "sync" ]; then
  for p in "${pasangan[@]}"; do
    a="${p%%:*}"; b="${p##*:}"
    cp "$a" "$b"
  done
  echo "www disinkronkan dari $SRC/DailySaku.html"
  sha256sum "$WWW/index.html" "$WWW/native.js"
else
  echo "pakai: $0 [--check]" >&2; exit 2
fi
