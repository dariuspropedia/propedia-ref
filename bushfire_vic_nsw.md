```sh
# VIC
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./BUSHFIRE_PRONE_AREA.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.bushfire_vic -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sh
# NSW
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./BFPL20240318.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.bushfire_nsw -s_srs EPSG:4283 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -fieldTypeToString Date
```

```sql
-- DROP TABLE IF EXISTS gis.bushfire;
-- CREATE TABLE gis.bushfire AS
-- SELECT
--   geom
-- FROM (
--   (SELECT geom FROM gis.bushfire_vic)
--   UNION ALL
--   (SELECT geom FROM gis.bushfire_nsw)
-- )
-- ORDER BY gid ASC;
```

```sql
-- If your geometry might return a GEOMETRYCOLLECTION after fixing, and you specifically want MULTIPOLYGON
UPDATE gis.bushfire_nsw
-- SET geom = ST_MakeValid(geom)
SET geom = ST_CollectionExtract(ST_MakeValid(geom), 3)::geometry(MULTIPOLYGON, 4326)
WHERE NOT ST_IsValid(geom);
```

```sh
ogr2ogr -progress -f "GeoJSON" "bushfire.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.bushfire -t_srs "EPSG:4326"
```

```sh
tippecanoe --drop-densest-as-needed -o bushfire.mbtiles bushfire.geojson
```

```sql
-- DROP TABLE gis.bushfire_nsw;
-- DROP TABLE gis.bushfire_vic;
-- DROP TABLE gis.bushfire;
```