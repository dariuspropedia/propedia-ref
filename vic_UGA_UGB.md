```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./PLAN_UGA.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -nln gis.uga -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -fieldTypeToString Date
```

```sh
ogr2ogr -progress -f "GeoJSON" "uga.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.uga -t_srs "EPSG:4326"
```

```sh
tippecanoe --drop-densest-as-needed -o uga.mbtiles uga.geojson
```

```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./PLAN_UGB.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -nln gis.ugb -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -fieldTypeToString Date
```

```sh
ogr2ogr -progress -f "GeoJSON" "ugb.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.ugb -t_srs "EPSG:4326"
```

```sh
tippecanoe --drop-densest-as-needed -o ugb.mbtiles ugb.geojson
```

```sql
DROP TABLE IF EXISTS gis.uga;
DROP TABLE IF EXISTS gis.ugb;
```