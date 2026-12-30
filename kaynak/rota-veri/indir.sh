#!/bin/sh
# Ham veriyi bulunulan klasöre indirir. Sitedeki dosyalar 30 Aralık 2026'da indirilenlerle kuruldu.
set -e
al() { mkdir -p "$(dirname "$1")"; [ -s "$1" ] || curl -fsSL -o "$1" "$2"; }
N=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson # Natural Earth, kamu malı
for d in ne_10m_roads ne_10m_railroads ne_10m_admin_0_countries ne_10m_admin_1_states_provinces ne_10m_populated_places ne_10m_land ne_10m_minor_islands; do al ne/$d.geojson $N/$d.geojson; done
al marnet/50.gpkg https://raw.githubusercontent.com/eurostat/searoute/master/modules/core/src/main/resources/marnet/marnet_plus_50km.gpkg # Eurostat SeaRoute, EUPL 1.2
al diger/wpi-ports.csv https://raw.githubusercontent.com/datasets/world-port-index/main/data/ports.csv # NGA World Port Index, kamu malı
for d in airports runways; do al diger/$d.csv https://raw.githubusercontent.com/davidmegginson/ourairports-data/main/$d.csv; done # OurAirports, kamu malı
[ -d gc ] || { python3 -m pip download -q --no-deps -d . geonamescache==3.0.2; mkdir gc; python3 -m zipfile -e geonamescache-3.0.2-py3-none-any.whl gc; } # GeoNames, CC BY 4.0
