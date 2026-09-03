```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./POA_2021_AUST_GDA2020_SHP/POA_2021_AUST_GDA2020.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.postcodes -s_srs EPSG:7844 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```
