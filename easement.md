```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./Easement.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.easement_nsw -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -fieldTypeToString Date
```

```sql
UPDATE gis.easement_nsw SET geom = ST_MakeValid(geom) WHERE ST_IsValid(geom) = False;
```

```sh
ogr2ogr -progress -f "GeoJSON" "easement_nsw.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.easement_nsw -t_srs "EPSG:4326"
```

```sh
tippecanoe --drop-densest-as-needed -o easement_nsw.mbtiles easement_nsw.geojson -y geom
```

```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./EASEMENT.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.easement_vic -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -fieldTypeToString Date
```

```sql
UPDATE gis.easement_vic SET geom = ST_MakeValid(geom) WHERE ST_IsValid(geom) = False;
```

```sh
ogr2ogr -progress -f "GeoJSON" "easement_vic.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.easement_vic -t_srs "EPSG:4326"
```

```sh
tippecanoe --drop-densest-as-needed -o easement_vic.mbtiles easement_vic.geojson -y geom
```