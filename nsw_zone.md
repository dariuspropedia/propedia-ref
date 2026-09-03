#### Copy shp file to PostgreSQL
```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./EPI_Land_Zoning.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -nln gis.plan_zone_codelist_nsw -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -skipinvalid
```

```sh
ogr2ogr -f "PostgreSQL" PG:"dbname='propedia' user='postgres' password='password' host='localhost' port='5432'" land_zoning_rgb_hex_codes.xlsx -nln nsw.zone_colors -oo HEADERS=FORCE
```

```sql
DROP TABLE
IF
	EXISTS gis.plan_zone_codes_nsw;
CREATE TABLE gis.plan_zone_codes_nsw AS SELECT
o."Abbreviation" AS code,
o."Zone" AS DESC,
CONCAT ( '#', o."HEX Fill Colour" ) AS fill_color 
FROM
	"gis"."Zones" AS o;
ALTER TABLE gis.plan_zone_codes_nsw ADD COLUMN
IF
	NOT EXISTS gid SERIAL PRIMARY KEY;
DROP TABLE "gis"."Zones";
```

```sql
ALTER TABLE gis.plan_zone_codelist_nsw ADD COLUMN fill_color TEXT;
UPDATE gis.plan_zone_codelist_nsw
SET fill_color = zc.fill_color
FROM
	gis.plan_zone_codes_nsw zc
WHERE
	zc.code = sym_code;

ALTER TABLE gis.plan_zone_codelist_nsw ALTER COLUMN geom TYPE geometry(MultiPolygon, 4326) USING ST_SetSRID(geom, 4326);
CREATE INDEX plan_zone_codelist_nsw_geom ON gis.plan_zone_codelist_nsw USING gist (geom);
-- 313 invalid but not fixed
-- UPDATE gis.plan_zone_nsw SET geom = ST_MakeValid(geom) WHERE ST_IsValid(geom) = False;
```

```sh
ogr2ogr -progress -f "GeoJSON" "plan_zone_nsw.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.plan_zone_nsw -t_srs "EPSG:4326"
```

```sh
tippecanoe --drop-densest-as-needed -o plan_zone_nsw.mbtiles plan_zone_nsw.geojson
```