```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./EPI_Landslide_Risk.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.landslide -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sh
ogr2ogr -progress -f "GeoJSON" "landslide.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.landslide -t_srs "EPSG:4326"
```

```sh
tippecanoe --drop-densest-as-needed -o landslide.mbtiles landslide.geojson -y lga_code -y lga_name -y epi_name
```

```sql
DROP TABLE IF EXISTS gis.landslide;
```