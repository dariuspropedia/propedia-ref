```sh
CT='+proj=pipeline +step +proj=axisswap +order=2,1 +step +proj=unitconvert +xy_in=deg +xy_out=rad +step +inv +proj=hgridshift +grids=au_icsm_GDA94_GDA2020_conformal_and_distortion.tif +step +proj=unitconvert +xy_in=rad +xy_out=deg +step +proj=axisswap +order=2,1'

echo "$CT"

ogr2ogr -overwrite -progress -f PostgreSQL \
  -lco OVERWRITE=YES \
  PG:"host=localhost dbname=propedia user=postgres password=..." \
  ./PARCEL_VIEW.shp \
  --config PG_USE_COPY YES \
  -lco GEOMETRY_NAME=geom -lco FID=gid \
  -nln parcel_view_vic \
  -s_srs EPSG:7844 -t_srs EPSG:4326 \
  -ct "$CT" \
  -nlt PROMOTE_TO_MULTI \
  -fieldTypeToString Date \
  -lco precision=NO
```

```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./PARCEL.dbf" --config PG_USE_COPY YES -lco FID=gid -nln gis.parcel_vic -fieldTypeToString Date
```

```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./PROPERTY_VIEW.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.property_view_vic -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -fieldTypeToString Date
```

```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./PROPERTY.dbf" --config PG_USE_COPY YES -lco FID=gid -nln gis.property_vic -fieldTypeToString Date
```

```sql
DROP TABLE IF EXISTS gis.parcels_vic;
CREATE TABLE gis.parcels_vic AS
SELECT
    p.pfi,
    p.spi,
    p.view_pfi,
    p.plan_no,
    p.lot_number,
    pv.geom
FROM gis.parcel_vic as p
LEFT JOIN gis.parcel_view_vic as pv
ON p.view_pfi = pv.pfi;
ALTER TABLE gis.parcels_vic ALTER COLUMN pfi TYPE INTEGER USING pfi::INTEGER;
ALTER TABLE gis.parcels_vic ADD PRIMARY KEY (pfi);
CREATE INDEX parcels_vic_pfi_ind ON gis.parcels_vic (pfi);
CREATE INDEX parcels_vic_view_pfi_ind ON gis.parcels_vic (view_pfi);
ALTER TABLE gis.parcels_vic ALTER COLUMN geom TYPE geometry(MultiPolygon, 4326) USING ST_SetSRID(geom, 4326);
```

```sql
DROP TABLE IF EXISTS gis.properties_vic;
CREATE TABLE gis.properties_vic AS
SELECT
    p.pfi,
    p.view_pfi,
    p.lga_code,
    p.propnum,
    p.pr_type,
    pv.base_pfi,
    pv.geom
FROM gis.property_vic as p
LEFT JOIN gis.property_view_vic as pv
ON p.view_pfi = pv.pfi;
ALTER TABLE gis.properties_vic ALTER COLUMN pfi TYPE INTEGER USING pfi::INTEGER;
ALTER TABLE gis.properties_vic ALTER COLUMN lga_code TYPE INTEGER USING lga_code::INTEGER;
CREATE SEQUENCE gis_properties_vic_pfi_seq;
ALTER TABLE gis.properties_vic
  ALTER COLUMN pfi SET DEFAULT nextval('gis_properties_vic_pfi_seq');
ALTER TABLE gis.properties_vic ADD PRIMARY KEY (pfi);
SELECT setval('gis_properties_vic_pfi_seq', max(pfi)) FROM gis.properties_vic;
ALTER TABLE gis.properties_vic ALTER COLUMN geom TYPE geometry(MultiPolygon, 4326) USING ST_SetSRID(geom, 4326);
ALTER TABLE gis.properties_vic ADD COLUMN "is_manual" BOOLEAN DEFAULT FALSE;
CREATE INDEX properties_vic_pfi_ind ON gis.properties_vic (pfi);
CREATE INDEX idx_properties_vic_geom ON gis.properties_vic USING GIST (geom);
```

```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./PARCEL_PROPERTY.dbf" --config PG_USE_COPY YES -lco FID=gid -nln gis.parcel_property_vic
```

```sql
ALTER TABLE gis.parcel_property_vic ALTER COLUMN parcel_pfi TYPE INTEGER USING parcel_pfi::INTEGER;
ALTER TABLE gis.parcel_property_vic ALTER COLUMN pr_pfi TYPE INTEGER USING pr_pfi::INTEGER;
CREATE INDEX parcel_property_vic_parcel_pfi_pr_pfi_ind ON gis.parcel_property_vic (parcel_pfi, pr_pfi);
```

```sql
ALTER TABLE gis.parcel_view_vic ADD COLUMN state_abbreviation VARCHAR(3);
UPDATE gis.parcel_view_vic SET state_abbreviation = 'VIC';
```

```sh
ogr2ogr -progress -f "GeoJSON" "parcel_view_vic.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.parcel_view_vic -t_srs "EPSG:4326"
```

```sh
tippecanoe \
  --maximum-zoom=19 \
  --full-detail=17 \
  --detect-longitude-wraparound \
  --drop-densest-as-needed \
  --detect-shared-borders \
  -o parcel_view_vic.mbtiles \
  -y pfi \
  -y state_abbreviation \
  parcel_view_vic.geojson

tippecanoe \
  --maximum-zoom=16 \
  --full-detail=14 \
  --detect-longitude-wraparound \
  --drop-densest-as-needed \
  --detect-shared-borders \
  --read-parallel \
  -f \
  -o parcel_view_vic.mbtiles \
  -y pfi \
  -y state_abbreviation \
  parcel_view_vic.geojson
```

```sql
-- Remove unused tables
DROP TABLE gis.parcel_vic;
DROP TABLE gis.parcel_view_vic;
DROP TABLE gis.property_vic;
DROP TABLE gis.property_view_vic;
```