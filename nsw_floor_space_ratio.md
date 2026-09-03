```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./EPI_Floor_Space_Ratio.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.fsr_nsw -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sql
ALTER TABLE gis.fsr_nsw ADD COLUMN fill_color TEXT;

UPDATE gis.fsr_nsw
SET fill_color = c.fill_color
FROM
	gis.fsr_hob_lsz_colors c
WHERE
	c.sym_code = LEFT(d_sym_code, LENGTH( c.sym_code ))
	AND d_sym_code ~ ('^' || c.sym_code || '[0-9]*$');
```

```sql
-- CREATE TABLE gis.fsr_options_nsw AS
-- SELECT DISTINCT ON (sym_code) sym_code, fsr, CONCAT('1: ', fsr::REAL) as label
-- FROM gis.fsr_nsw
-- ORDER BY sym_code;

-- ALTER TABLE gis.fsr_options_nsw ADD COLUMN IF NOT EXISTS gid SERIAL PRIMARY KEY;
```

```sh
ogr2ogr -progress -f "GeoJSON" "fsr.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.fsr_nsw -t_srs "EPSG:4326"
```

```sh
tippecanoe --drop-densest-as-needed -o fsr.mbtiles fsr.geojson -y fsr -y fill_color
```