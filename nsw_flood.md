```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./EPI_Flood.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.flood -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sh
ogr2ogr -progress -f "GeoJSON" "flood.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.flood -t_srs "EPSG:4326"
```

```sh
tippecanoe --drop-densest-as-needed -o flood.mbtiles flood.geojson -y lga_code -y lga_name -y epi_name
```