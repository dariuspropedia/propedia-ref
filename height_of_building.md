```sh
# VIC
ogr2ogr -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./EPI_Height_Of_Building.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -nln gis.hob -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sql
-- Get valid hex colors from xlsx file
DROP TABLE
IF
	EXISTS gis.fsr_hob_lsz_colors;
CREATE TABLE gis.fsr_hob_lsz_colors AS SELECT
o."SYM_CODE" AS sym_code,
CONCAT ( '#', o."HEX Code" ) AS fill_color 
FROM
	"gis"."FSR_HOB_LSZ RGB and HEX Code" AS o 
WHERE
	"HEX Code" ~ '^([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$';

DROP TABLE IF EXISTS "gis"."FSR_HOB_LSZ RGB and HEX Code";
```

```sql
-- Add colors
ALTER TABLE gis.hob ADD COLUMN fill_color TEXT;

UPDATE gis.hob
SET fill_color = hco.fill_color
FROM
	gis.fsr_hob_lsz_colors hco
WHERE
	hco.sym_code = LEFT(d_sym_code, LENGTH( hco.sym_code ))
	AND d_sym_code ~ ('^' || hco.sym_code || '[0-9]*$');
```

```sh
# Generate geojson
ogr2ogr -progress -f "GeoJSON" "hob.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.hob -t_srs "EPSG:4326"
```

```sh
# Generate mbtiles
tippecanoe --drop-densest-as-needed -o hob.mbtiles hob.geojson -y fill_color -y max_b_h -y units
```

```sql
DROP TABLE IF EXISTS gis.hob;
```