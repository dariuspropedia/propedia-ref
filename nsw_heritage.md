```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./EPI_Heritage.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -nln gis.heritage -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sql
ALTER TABLE "gis"."Sheet1" RENAME TO heritage_colors;
ALTER TABLE gis.heritage_colors RENAME COLUMN "LAY_CLASS" TO lay_class;
ALTER TABLE gis.heritage_colors RENAME COLUMN "HEX Code" TO fill_color;
ALTER TABLE gis.heritage ADD COLUMN fill_color TEXT;
UPDATE gis.heritage
SET fill_color = hc.fill_color
FROM
	gis.heritage_colors hc
WHERE
	gis.heritage.lay_class = hc.lay_class;

ALTER TABLE gis.heritage ALTER COLUMN geom TYPE geometry(MultiPolygon, 4326) USING ST_SetSRID(geom, 4326);
```

```sh
ogr2ogr -progress -f "GeoJSON" "heritage.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.heritage -t_srs "EPSG:4326"
```

```sh
tippecanoe --drop-densest-as-needed -o heritage.mbtiles heritage.geojson -y fill_color -y lga_name -y lay_class
```

```sql
DROP TABLE IF EXISTS gis.heritage;
```