```sh
# VIC
ogr2ogr -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./vic_localities.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -nln gis.localities -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sh
# NSW
ogr2ogr -f "PostgreSQL" PG:"host='localhost' dbname='propedia' user='postgres' password='password'" -append -update -nln gis.localities "nsw_localities.shp" -progress -nlt MULTIPOLYGON
```

```sh
# QLD
ogr2ogr -f "PostgreSQL" PG:"host='localhost' dbname='propedia' user='postgres' password='password'" -append -update -nln gis.localities "qld_localities.shp" -progress -nlt MULTIPOLYGON
```

```sh
# ACT
ogr2ogr -f "PostgreSQL" PG:"host='localhost' dbname='propedia' user='postgres' password='password'" -append -update -nln gis.localities "act_localities.shp" -progress -nlt MULTIPOLYGON
```

```sh
# WA
ogr2ogr -f "PostgreSQL" PG:"host='localhost' dbname='propedia' user='postgres' password='password'" -append -update -nln gis.localities "wa_localities.shp" -progress -nlt MULTIPOLYGON
```

```sh
# SA
ogr2ogr -f "PostgreSQL" PG:"host='localhost' dbname='propedia' user='postgres' password='password'" -append -update -nln gis.localities "sa_localities.shp" -progress -nlt MULTIPOLYGON
```

```sh
# NT
ogr2ogr -f "PostgreSQL" PG:"host='localhost' dbname='propedia' user='postgres' password='password'" -append -update -nln gis.localities "nt_localities.shp" -progress -nlt MULTIPOLYGON
```

```sh
# TAS
ogr2ogr -f "PostgreSQL" PG:"host='localhost' dbname='propedia' user='postgres' password='password'" -append -update -nln gis.localities "tas_localities.shp" -progress -nlt MULTIPOLYGON
```

```sh
# OT
ogr2ogr -f "PostgreSQL" PG:"host='localhost' dbname='propedia' user='postgres' password='password'" -append -update -nln gis.localities "ot_localities.shp" -progress -nlt MULTIPOLYGON
```

```sh
# Generate geojson
ogr2ogr -progress -f "GeoJSON" "localities.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.localities -t_srs "EPSG:4326"
```

```sh
# Generate mbtiles
tippecanoe --drop-densest-as-needed -o localities.mbtiles localities.geojson
```

```sql
ALTER TABLE gis.localities RENAME COLUMN ogc_fid TO gid;
```