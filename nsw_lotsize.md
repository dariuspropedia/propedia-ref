```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./EPI_Lot_Size.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -nln gis.lot_size -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sql
-- Add colors
ALTER TABLE gis.lot_size ADD COLUMN fill_color TEXT;

UPDATE gis.lot_size
SET fill_color = hco.fill_color
FROM
	gis.fsr_hob_lsz_colors hco
WHERE
	hco.sym_code = LEFT(gis.lot_size.sym_code, LENGTH( hco.sym_code ))
	AND gis.lot_size.sym_code ~ ('^' || hco.sym_code || '[0-9]*$');
```

```sh
ogr2ogr -progress -f "GeoJSON" "lot_size.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.lot_size -t_srs "EPSG:4326"
```

```sh
tippecanoe --drop-densest-as-needed -o lot_size.mbtiles lot_size.geojson -y fill_color -y lot_size -y units
```

```sql
DROP TABLE IF EXISTS gis.lot_size;
```