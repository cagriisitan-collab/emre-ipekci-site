#!/bin/sh
# Rota aracının dünya verisini baştan kurar:  sh kaynak/rota-veri/hepsi.sh <çalışma klasörü>
# Gerekenler: python3 (numpy, scipy, shapely, pillow), C derleyicisi, node, curl; 300 MB yer.
set -e
B=$(cd "$(dirname "$0")" && pwd); mkdir -p "${1:?çalışma klasörünü yazın}"; cd "$1"
export PYTHONDONTWRITEBYTECODE=1 PYTHONHASHSEED=0
sh "$B/indir.sh"
for c in kullanim suyol; do ${CC:-cc} -O3 -shared -fPIC -o $c.so "$B/$c.c" -lm; done
for a in yerler kara_demir deniz_kur yaz gar hub yeryaz; do echo "== $a"; python3 "$B/$a.py" cikti; done
echo "== harita"; node "$B/harita.mjs"
H=${2:-"$B/../../varlik/veri/rota"}; rm -rf "$H"; mkdir -p "$H"
for a in deniz kara ray liman gar hava acik harita; do cp "cikti/$a.txt" "$H/"; done; cp -r cikti/yer "$H/"; cp "$B/LISANS.txt" "$H/"; du -sh "$H"
