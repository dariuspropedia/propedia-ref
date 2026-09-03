```sh
# PSR
ogr2ogr -f "GeoJson" -progress -t_srs EPSG:4326 psr_point.geojson PSR_POINT.shp
ogr2ogr -f "GeoJson" -progress -t_srs EPSG:4326 psr_polygon.geojson PSR_POLYGON.shp
```

```sh
tippecanoe -zg --minimum-zoom=0 --maximum-zoom=14 -o psr_point.mbtiles psr_point.geojson
tippecanoe --drop-densest-as-needed -o psr_polygon.mbtiles --detect-shared-borders psr_polygon.geojson
```

```sh
# Audit
ogr2ogr -f "GeoJson" -progress -t_srs EPSG:4326 enviro_audit_point.geojson ENVIRO_AUDIT_POINT.shp
ogr2ogr -f "GeoJson" -progress -t_srs EPSG:4326 enviro_audit_polygon.geojson ENVIRO_AUDIT_POLYGON.shp
```

```sh
tippecanoe -zg --minimum-zoom=0 --maximum-zoom=14 -o enviro_audit_point.mbtiles enviro_audit_point.geojson
tippecanoe --drop-densest-as-needed -o enviro_audit_polygon.mbtiles --detect-shared-borders enviro_audit_polygon.geojson
```

```sh
# Ground Water Restriction
ogr2ogr -f "GeoJson" -progress -t_srs EPSG:4326 ground_water_point.geojson GQRUZ_POINT.shp
ogr2ogr -f "GeoJson" -progress -t_srs EPSG:4326 ground_water_polygon.geojson GQRUZ_POLYGON.shp
```

```sh
tippecanoe -zg --minimum-zoom=0 --maximum-zoom=14 -o ground_water_point.mbtiles ground_water_point.geojson
tippecanoe --drop-densest-as-needed -o ground_water_polygon.mbtiles --detect-shared-borders ground_water_polygon.geojson
```