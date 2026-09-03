```sh
# Addresses
# We don't use it yet
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./ACTGOV_ADDRESSES.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -nln gis.act_addresses -s_srs EPSG:7855 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -lco PRECISION=NO
```

```sh
# Blocks
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./ACTGOV_BLOCK.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -nln gis.act_block -s_srs EPSG:7855 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -lco PRECISION=NO
```

```sh
# Units
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./ACTGOV_UNIT.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -nln gis.act_unit -s_srs EPSG:7855 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -lco PRECISION=NO
```

```sql
DROP TABLE IF EXISTS gis.act_block_unit;
CREATE TABLE gis.act_block_unit
AS
SELECT 
    ab.block_key,
    ab.block_numb::TEXT,
    ab.section_nu::TEXT,
    ab.division_s,
    ab.district_s,
    ab.current_li,
    ab.geom AS block_geom,
    NULL AS unit_geom, 
    NULL AS unit_numbe
FROM 
    gis.act_block ab

UNION ALL

-- Select all rows from act_unit for each block_key
SELECT 
    au.block_key, 
    NULL AS block_numb,
    NULL AS section_nu,
    NULL AS division_s,
    NULL AS district_s,
    au.current_li,
    NULL AS block_geom,
    au.geom AS unit_geom, 
    au.unit_numbe
FROM 
    gis.act_unit au
WHERE 
    au.block_key IN (SELECT block_key FROM gis.act_block);

UPDATE gis.act_block_unit abu
SET section_nu = ab.section_nu::TEXT,
    block_numb = ab.block_numb::TEXT,
    division_s = ab.division_s,
    district_s = ab.district_s
FROM gis.act_block ab WHERE abu.block_key = ab.block_key;
ALTER TABLE gis.act_block_unit ADD COLUMN geom geometry;
UPDATE gis.act_block_unit abu SET geom = COALESCE(block_geom, unit_geom);
ALTER TABLE gis.act_block_unit DROP COLUMN unit_geom;
ALTER TABLE gis.act_block_unit DROP COLUMN block_geom;

ALTER TABLE gis.act_block_unit ALTER COLUMN geom TYPE geometry(MultiPolygon, 4326) USING ST_SetSRID(geom, 4326);

-- check invalid geom
SELECT ST_IsValid(geom), count(*) FROM gis.act_block_unit GROUP BY ST_IsValid(geom);

-- fix invalid geom
UPDATE gis.act_block_unit SET geom = ST_MakeValid(geom) WHERE ST_IsValid(geom) = False;

ALTER TABLE gis.act_block_unit ADD COLUMN "is_manual" BOOLEAN DEFAULT FALSE;

ALTER TABLE gis.act_block_unit ADD COLUMN state_abbreviation VARCHAR(3);
UPDATE gis.act_block_unit SET state_abbreviation = 'ACT';

ALTER TABLE gis.act_block_unit ADD COLUMN "legal_parcel_id" VARCHAR(30) DEFAULT NULL;
UPDATE gis.act_block_unit
SET legal_parcel_id = CONCAT(district_s, '/', division_s, '/', section_nu, '/', block_numb,
    CASE WHEN unit_numbe IS NOT NULL
        THEN CONCAT('/', unit_numbe)
        ELSE ''
    END);

CREATE INDEX act_block_unit_legal_parcel_id_ind ON gis.act_block_unit (legal_parcel_id);
CREATE INDEX idx_act_block_unit_geom ON gis.act_block_unit USING GIST (geom);
```

```sh
ogr2ogr -progress -f "GeoJSON" "act_block_unit.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.act_block_unit -t_srs "EPSG:4326"
```

```sh
tippecanoe --detect-longitude-wraparound --no-line-simplification --minimum-zoom=13 --full-detail=17 --detect-shared-borders -o act_block_unit.mbtiles act_block_unit.geojson
```

```sh
# Zone
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./ACTGOV_TP_LAND_USE_ZONE.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.plan_zone_act -s_srs EPSG:7855 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -fieldTypeToString Date -lco PRECISION=NO
```

```sh
# Overlay
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./ACTGOV_TP_OVERLAY_ZONE_POLY.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.plan_overlay_act -s_srs EPSG:7855 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -fieldTypeToString Date -lco PRECISION=NO
```

```sql
-- fix invalid geom
UPDATE gis.plan_zone_act SET geom = ST_MakeValid(geom) WHERE ST_IsValid(geom) = False;
UPDATE gis.plan_overlay_act SET geom = ST_MakeValid(geom) WHERE ST_IsValid(geom) = False;
```

```sql
DROP TABLE IF EXISTS gis.plan_zone_codes_act;

CREATE TABLE gis.plan_zone_codes_act (
    gid SERIAL PRIMARY KEY,
    fill_color VARCHAR(7) NOT NULL,
    code VARCHAR NOT NULL,
    description VARCHAR NOT NULL
);

INSERT INTO gis.plan_zone_codes_act (code, fill_color, description) VALUES
('CF', '#fbfc31', 'CF - Community Facilities'),
('CZ1', '#3745d1', 'CZ1 - Core Zone'),
('CZ2', '#768adf', 'CZ2 - Business Zone'),
('CZ3', '#51a6ce', 'CZ3 - Services Zone'),
('CZ4', '#30eded', 'CZ4 - Local Centre'),
('CZ5', '#96ecec', 'CZ5 - Mixed Use'),
('CZ6', '#caedfc', 'CZ6 - Leisure And Accommodation'),
('DES', '#6c6c6c', 'DES - Designated'),
('IZ1', '#f1a6ff', 'IZ1 - General Industry'),
('IZ2', '#c842ff', 'IZ2 - Industrial Mixed Use'),
('NUZ1', '#fdfec0', 'NUZ1 - Broadacre'),
('NUZ2', '#fde7c3', 'NUZ2 - Rural'),
('NUZ3', '#b5c840', 'NUZ3 - Hills, Ridges And Buffer Areas'),
('NUZ4', '#dffba5', 'NUZ4 - River Corridor'),
('NUZ5', '#a3d7ba', 'NUZ5 - Mountains And Bushlands'),
('PRZ1', '#cdfb01', 'PRZ1 - Urban Open Space'),
('PRZ2', '#46b568', 'PRZ2 - Restricted Access Recreation Zone'),
('RZ1', '#fcd666', 'RZ1 - Suburban'),
('RZ2', '#fdbbbc', 'RZ2 - Suburban Core'),
('RZ3', '#fc7575', 'RZ3 - Urban Residential'),
('RZ4', '#fb2627', 'RZ4 - Medium Density Residential'),
('RZ5', '#c91900', 'RZ5 - High Density Residential'),
('TSZ1', '#d2d2d2', 'TSZ1 - Transport'),
('TSZ2', '#808080', 'TSZ2 - Services');
```

```sql
DROP TABLE IF EXISTS gis.plan_overlay_codes_act;

CREATE TABLE gis.plan_overlay_codes_act (
    gid SERIAL PRIMARY KEY,
    fill_color VARCHAR(7) NOT NULL,
    code VARCHAR NOT NULL,
    description VARCHAR NOT NULL
);

INSERT INTO gis.plan_overlay_codes_act (code, fill_color, description) VALUES
('A', '#025be6', 'A - National Land Subject To A Master Plan Under Applicable Commonwealth Legislation'),
('FUA', '#025be6', 'FUA - Future Urban Areas'),
('KFA', '#808080', 'KFA - Kingston Foreshore Precinct "A"'),
('KFB', '#808080', 'KFB - Kingston Foreshore Precinct "B"'),
('KFC', '#808080', 'KFC - Kingston Foreshore Precinct "C"'),
('KFC', '#808080', 'KFC - Kingston Foreshore Precinct "C"'),
('KFD', '#808080', 'KFC - Kingston Foreshore Precinct "D"'),
('KFE', '#808080', 'KFC - Kingston Foreshore Precinct "E"'),
('PA', '#95a0de', 'PA - Wilderness Area'),
('PB', '#95a0de', 'PB - National Park'),
('PC', '#95a0de', 'PC - Nature Reserve'),
('PD', '#95a0de', 'PD - Special Purpose Reserve'),
('PE', '#95a0de', 'PE - Urban Open Space'),
('PF', '#95a0de', 'PF - Cemetery Or Burial Ground'),
('PG', '#95a0de', 'PG - Protection Of Water Supply'),
('PH', '#95a0de', 'PH - Lake'),
('PI', '#95a0de', 'PI - Sport And Recreation Reserve'),
('PUBLAN', '#707070', 'PUBLAN - Public Land'),
('S', '#025be6', 'S - Special Requirements Apply Under Ncp'),
('U', '#025be6', 'U - National Land Proposed For Urban Development');
```

```sql
DROP TABLE IF EXISTS gis.plan_zone_codelist_act;
CREATE TABLE gis.plan_zone_codelist_act AS
SELECT
    c.code,
    c.description,
    c.fill_color,
    o.geom
FROM gis.plan_zone_act as o
LEFT JOIN gis.plan_zone_codes_act as c
ON o.land_use_z = c.code;

ALTER TABLE gis.plan_zone_codelist_act ADD COLUMN IF NOT EXISTS gid SERIAL PRIMARY KEY;
CREATE INDEX plan_zone_codelist_act_geom ON gis.plan_zone_codelist_act USING gist (geom);
DROP TABLE gis.plan_zone_act;
```

```sql
DROP TABLE IF EXISTS gis.plan_overlay_codelist_act;
CREATE TABLE gis.plan_overlay_codelist_act AS
SELECT
    c.code,
    c.description,
    c.fill_color,
    o.geom
FROM gis.plan_overlay_act as o
LEFT JOIN gis.plan_overlay_codes_act as c
ON LOWER(o.zone_overl) = LOWER(c.code);

ALTER TABLE gis.plan_overlay_codelist_act ADD COLUMN IF NOT EXISTS gid SERIAL PRIMARY KEY;
CREATE INDEX plan_overlay_codelist_act_geom ON gis.plan_overlay_codelist_act USING gist (geom);
DROP TABLE gis.plan_overlay_act;
```

```sh
ogr2ogr -progress -f "GeoJSON" "plan_zone_act.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.plan_zone_codelist_act -t_srs "EPSG:4326"
```

```sh
tippecanoe --drop-densest-as-needed -o plan_zone_act.mbtiles plan_zone_act.geojson
```

```sh
ogr2ogr -progress -f "GeoJSON" "plan_overlay_act.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.plan_overlay_codelist_act -t_srs "EPSG:4326"
```

```sh
tippecanoe --drop-densest-as-needed -o plan_overlay_act.mbtiles plan_overlay_act.geojson
```


```sh
# Easement
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./ACTGOV_EASEMENT.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -nln gis.easement_act -s_srs EPSG:7855 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -lco PRECISION=NO
```

```sql
UPDATE gis.easement_act SET geom = ST_MakeValid(geom) WHERE ST_IsValid(geom) = False;
```

```sql
DROP TABLE IF EXISTS gis.easement_purposes_act;

CREATE TABLE gis.easement_purposes_act (
    gid SERIAL PRIMARY KEY,
    fill_color VARCHAR(7) NOT NULL,
    purpose VARCHAR NOT NULL
);

INSERT INTO gis.easement_purposes_act (purpose, fill_color) VALUES
('ACCESS', '#BDEF64'),
('DRAINAGE', '#D5E1FF'),
('ELECTRICITY', '#EFEF64'),
('ENCROACHMENT', '#e08330'),
('GAS', '#FFD5F0'),
('PARTY WALL', '#E5D8C1'),
('PEDESTRIAN ACCESS', '#BDEF64'),
('SEWERAGE', '#FFD5D5'),
('SERVICE CORRIDOR', '#e08330'),
('SUPPORT', '#FFC864'),
('WATER', '#D5F0FF');
```

```sql
ALTER TABLE gis.easement_act ADD COLUMN fill_color VARCHAR(7);

UPDATE gis.easement_act ea
SET fill_color = ec.fill_color
FROM gis.easement_purposes_act ec
WHERE ea.purpose = ec.purpose;
```

```sh
ogr2ogr -progress -f "GeoJSON" "easement_act.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.easement_act -t_srs "EPSG:4326"
```

```sh
tippecanoe --drop-densest-as-needed -o easement_act.mbtiles easement_act.geojson -y purpose -y fill_color
```

```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./ACTGOV_Heritage_Register.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -nln gis.heritage_act -s_srs EPSG:7855 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -lco PRECISION=NO
```

```sql
UPDATE gis.heritage_act SET geom = ST_MakeValid(geom) WHERE ST_IsValid(geom) = False;
```

```sh
ogr2ogr -progress -f "GeoJSON" "heritage_act.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.heritage_act -t_srs "EPSG:4326"
```

```sh
tippecanoe --drop-densest-as-needed -o heritage_act.mbtiles heritage_act.geojson -y geom
```

```sql
DROP TABLE gis.heritage_act;
```