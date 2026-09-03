```sh
ogrmerge -single -o lot_merged.shp Lot.shp Lot_1.shp Lot_2.shp -progress
```

```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./lot_merged.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.lot_nsw -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sql
ALTER TABLE gis.lot_nsw ADD COLUMN state_abbreviation VARCHAR(3);
UPDATE gis.lot_nsw SET state_abbreviation = 'NSW';
```

```sh
ogr2ogr -progress -f "GeoJSON" "lot_nsw.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.lot_nsw -t_srs "EPSG:4326"
```

```sh
tippecanoe --minimum-zoom=13 --detect-longitude-wraparound --drop-densest-as-needed --no-tiny-polygon-reduction --no-tile-size-limit --no-line-simplification --detect-shared-borders --full-detail=17 -o lot_nsw.mbtiles lot_nsw.geojson -y cadid -y state_abbreviation
```

```sh
ogrmerge -single -o property_merged.shp Property.shp Property_1.shp Property_2.shp Property_3.shp -progress
```

```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./property_merged.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.property_nsw -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sh
ogr2ogr -progress -f PostgreSQL PG:"host='localhost' dbname='propedia' user='postgres' password='password'" PropertyLot_20240501.csv -nln gis.property_lot_nsw -oo AUTODETECT_TYPE=YES
```

```sql
CREATE INDEX idx_property_lot_nsw_propid ON gis.property_lot_nsw (propid);
```

```sql
-- make property_nsw_unique table from property_merged with unique propid
CREATE TABLE gis.property_nsw_unique AS SELECT DISTINCT ON
( propid ) * 
FROM
	gis.property_nsw 
ORDER BY
	propid;

ALTER TABLE gis.property_nsw_unique ADD CONSTRAINT property_nsw_unique_pk PRIMARY KEY (gid);
CREATE INDEX property_nsw_propid_ind ON gis.property_nsw_unique (propid);
CREATE INDEX lot_nsw_cadid_ind ON gis.lot_nsw (cadid);
ALTER TABLE gis.property_nsw_unique ALTER COLUMN geom TYPE geometry(MultiPolygon, 4326) USING ST_SetSRID(geom, 4326);

DROP TABLE gis.property_nsw;
ALTER TABLE gis.property_nsw_unique RENAME TO property_nsw;
ALTER TABLE gis.property_nsw ADD COLUMN "is_manual" BOOLEAN DEFAULT FALSE;
ALTER TABLE gis.property_nsw DROP COLUMN gid;
CREATE SEQUENCE gis_properties_nsw_propid_seq;
ALTER TABLE gis.property_nsw
  ALTER COLUMN propid SET DEFAULT nextval('gis_properties_nsw_propid_seq');
ALTER TABLE gis.property_nsw ADD PRIMARY KEY (propid);
SELECT setval('gis_properties_nsw_propid_seq', max(propid)::integer) FROM gis.property_nsw;

SELECT propid, ST_IsValid(geom) AS is_valid_before,
	ST_IsValid(ST_MakeValid(geom)) AS is_valid_after,
	ST_IsValidReason(geom) AS reason
FROM gis.property_nsw
WHERE NOT ST_IsValid(geom);
```