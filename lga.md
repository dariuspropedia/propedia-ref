```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./vic_lga.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.lga -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sh
ogr2ogr -overwrite -progress -append -f "PostgreSQL" PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./nsw_lga.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.lga -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sh
ogr2ogr -overwrite -progress -append -f "PostgreSQL" PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./qld_lga.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.lga -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sh
ogr2ogr -progress -f "GeoJSON" "lga.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.lga -t_srs "EPSG:4326"
```

```sh
tippecanoe --drop-densest-as-needed -o lga.mbtiles lga.geojson -y LGA_NAME -y STATE
```