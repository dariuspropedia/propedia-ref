```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia_ckc' user='postgres' password='password'" "Cadastral_data_QLD_CADASTRE_DCDB.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.cadastre_qld -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -lco PRECISION=NO
```

```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia_ckc' user='postgres' password='password'" "Property_boundaries___DCDB_Lite.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.properties_qld -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sql
-- Add legal_parcel_id
ALTER TABLE gis.properties_qld ADD COLUMN "legal_parcel_id" VARCHAR(30) DEFAULT NULL;
UPDATE gis.properties_qld SET legal_parcel_id = CONCAT(lot, '/', plan);

-- Merge records of the same legal_parcel_ids
CREATE TABLE gis.properties_qld_merged AS
SELECT
  legal_parcel_id,
  ST_Union(geom) AS geom
FROM 
  gis.properties_qld
GROUP BY 
  legal_parcel_id;

ALTER TABLE gis.properties_qld_merged ADD COLUMN "is_manual" BOOLEAN DEFAULT FALSE;

-- Add state_abbreviation
ALTER TABLE gis.properties_qld_merged ADD COLUMN state_abbreviation VARCHAR(3);
UPDATE gis.properties_qld_merged SET state_abbreviation = 'QLD';

-- Make geom field MultiPolygon
ALTER TABLE gis.properties_qld ALTER COLUMN geom TYPE geometry(MultiPolygon, 4326) USING ST_SetSRID(geom, 4326);

-- Add index
DROP TABLE gis.properties_qld;
ALTER TABLE gis.properties_qld_merged RENAME TO properties_qld;
-- ALTER TABLE gis.properties_qld ADD CONSTRAINT properties_qld_unique_pk PRIMARY KEY (legal_parcel_id);
CREATE INDEX idx_properties_qld_geom ON gis.properties_qld USING GIST (geom);
```

```sh
ogr2ogr -progress -f "GeoJSON" "properties_qld.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.properties_qld -t_srs "EPSG:4326"
```

```sh
tippecanoe --detect-longitude-wraparound --no-line-simplification --minimum-zoom=13 --full-detail=17 --detect-shared-borders -o properties_qld.mbtiles properties_qld.geojson
```

```sh
# Residential Density
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia_ckc' user='postgres' password='password'" "Residential_density.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.residential_density_qld -s_srs EPSG:28356 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -lco PRECISION=NO
```

```sql
-- Residential Density codes
CREATE TABLE gis.residential_density_codes (
  id SERIAL PRIMARY KEY,
  code VARCHAR(5) NOT NULL,
  description VARCHAR(255)
);

INSERT INTO gis.residential_density_codes (code, description)
VALUES ('RD1', 'Up to 25 dwellings per net hectare (1 dwelling per 400m² of net site area)');
INSERT INTO gis.residential_density_codes (code, description)
VALUES ('RD2', 'Up to 33 dwellings per net hectare (1 dwelling per 300m² of net site area)');
INSERT INTO gis.residential_density_codes (code, description)
VALUES ('RD3', 'Up to 40 dwellings per net hectare (1 dwelling per 250m² of net site area)');
INSERT INTO gis.residential_density_codes (code, description)
VALUES ('RD4', 'Up to 50 dwellings per net hectare (1 dwelling per 200m² of net site area)');
INSERT INTO gis.residential_density_codes (code, description)
VALUES ('RD5', 'One bedroom per 50m² of net site area (Up to 200 bedrooms per net Hectare)');
INSERT INTO gis.residential_density_codes (code, description)
VALUES ('RD6', 'One bedroom per 33m² of net site area (Up to 300 bedrooms per net Hectare)');
INSERT INTO gis.residential_density_codes (code, description)
VALUES ('RD7', 'One bedroom per 25m² of net site area (Up to 400 bedrooms per net Hectare)');
INSERT INTO gis.residential_density_codes (code, description)
VALUES ('RD8', 'One bedroom per 13m² of net site area (Up to 769 bedrooms per net Hectare)');
INSERT INTO gis.residential_density_codes (code, description)
VALUES ('LDR1', 'Up to 12.5 dwellings per net hectare (1 dwelling per 800m² of net site area)');
INSERT INTO gis.residential_density_codes (code, description)
VALUES ('LDR2', 'Up to 16.6 dwellings per net hectare (1 dwelling per 600m² of net site area)');
```
### Zones
  #### Zone colors

```sql
DROP TABLE IF EXISTS gis.plan_zone_colors_qld;
CREATE TABLE gis.plan_zone_colors_qld (
  zone VARCHAR(255),
  fill_color VARCHAR(7)
);

INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Character Residential', '#ffafda');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('General Residential', '#ffcfff');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Low Density Residential', '#ffdcdc');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Low Medium Density Residential', '#ffa4a4');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Low-Medium Density Residential', '#ffa4a4');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Medium Density Residential', '#FFA4A4');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('High Density Residential', '#C91900');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Rural Residential', '#79945c');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Neighbourhood Centre', '#C6E2FD');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Local Centre', '#739EFA');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Centre','#7FA8FB');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('District Centre', '#7082aa');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Major Centre', '#426CFF');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Principal Centre', '#0038F9');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Specialised Centre', '#002cca');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Industry', '#C88FC8');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('General Industry', '#C88FC8');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Low Impact Industry', '#E1C8E1');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Medium Impact Industry', '#C88FC8');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('High Impact Industry', '#BC6FBC');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Special Industry', '#961E96');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Extractive Industry', '#652E06');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Waterfront And Marine Industry', '#553C9B');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Industry Investigation', '#C8B0DF');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Research And Technology Industry', '#a5849c');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Township', '#ffe1af');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Mixed Use', '#FF8D2C');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Rural', '#F3FBEA');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Community Facilities', '#ffff64');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Emerging Community', '#ffcc99');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Emerging Communities', '#ffcc99');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Innovation', '#724a64');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Special Purpose', '#cccc00');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Limited Development', '#F9C576');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Limited Development (Landscape Residential)', '#F9C576');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Priority Development Area', '#635102');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Tourist Accommodation', '#FF3232');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Tourism', '#ef3d4c');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Major Tourism', '#b01e3e');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Minor Tourism', '#c1585e');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Environmental Management', '#307D00');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Conservation', '#379182');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Environmental Management And Conservation', '#2C721A');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Recreation And Open Space', '#A4FFC5');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Sport And Recreation', '#AFE1C8');
INSERT INTO gis.plan_zone_colors_qld (zone, fill_color) VALUES ('Open Space', '#82BC66');
```

#### Brisbande City Council
```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia_ckc' user='postgres' password='password'" "Zoning.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.plan_zone_codelist_qld_1 -s_srs EPSG:28356 -t_srs EPSG:4326 -select "zone_code, lga_code" -nlt PROMOTE_TO_MULTI
```
```sql
-- Add lga_name
ALTER TABLE gis.plan_zone_codelist_qld_1 ADD COLUMN "lga_name" VARCHAR(255) DEFAULT 'BRISBANE CITY';

-- Add fill_color
ALTER TABLE gis.plan_zone_codelist_qld_1 ADD COLUMN "fill_color" VARCHAR(7) DEFAULT NULL;
ALTER TABLE gis.plan_zone_codelist_qld_1 ADD COLUMN "zone_desc" VARCHAR(255) DEFAULT NULL;

DROP TABLE IF EXISTS gis.plan_zone_codes_qld_1;
CREATE TABLE gis.plan_zone_codes_qld_1 AS
SELECT DISTINCT ON (zone_code)
  zone_code,
  NULL::varchar(255) AS zone_desc,
  NULL::varchar(7) AS fill_color,
  'BRISBANE CITY'::varchar(255) AS lga_name
FROM
  gis.plan_zone_codelist_qld_1
ORDER BY
  zone_code;

UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Community Facilities' WHERE zone_code = 'CF';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Conservation' WHERE zone_code = 'CN';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Character Residential' WHERE zone_code = 'CR';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'District Centre' WHERE zone_code = 'DC';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Emerging Community' WHERE zone_code = 'EC';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Extractive Industry' WHERE zone_code = 'EI';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Environmental Management' WHERE zone_code = 'EM';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'High Density Residential' WHERE zone_code = 'HDR';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Industry Investigation' WHERE zone_code = 'II';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'General Industry' WHERE zone_code = 'IN';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Low Density Residential' WHERE zone_code = 'LDR';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Low Impact Industry' WHERE zone_code = 'LII';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Low Medium Density Residential' WHERE zone_code = 'LMR';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Major Centre' WHERE zone_code = 'MC';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Medium Density Residential' WHERE zone_code = 'MDR';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Mixed Use' WHERE zone_code = 'MU';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Neighbourhood Centre' WHERE zone_code = 'NC';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Recreation And Open Space' WHERE zone_code = 'OS';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Principal Centre' WHERE zone_code = 'PC';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Rural Residential' WHERE zone_code = 'RR';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Rural' WHERE zone_code = 'RU';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Specialised Centre' WHERE zone_code = 'SC';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Special Industry' WHERE zone_code = 'SI';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Special Purpose' WHERE zone_code = 'SP';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Sport And Recreation' WHERE zone_code = 'SR';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Township' WHERE zone_code = 'T';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Tourist Accommodation' WHERE zone_code = 'TA';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Priority Development Area' WHERE zone_code = 'PDA';
UPDATE gis.plan_zone_codes_qld_1 zc SET zone_desc = 'Priority Development Area' WHERE zone_code = 'SBCA';

-- Set fill_color
UPDATE gis.plan_zone_codes_qld_1 zc
SET fill_color = zc2.fill_color
FROM gis.plan_zone_colors_qld zc2
WHERE LOWER(zc.zone_desc) = LOWER(zc2.zone);

-- Set fill_color
UPDATE gis.plan_zone_codelist_qld_1 zc
SET fill_color = zc2.fill_color, zone_desc = zc2.zone_desc
FROM gis.plan_zone_codes_qld_1 zc2
WHERE zc.zone_code = zc2.zone_code;
```

#### Gold Coast City Council
```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia_ckc' user='postgres' password='password'" "Zone.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.plan_zone_codelist_qld_2 -s_srs EPSG:28356 -t_srs EPSG:4326 -select "lvl1_zone" -nlt PROMOTE_TO_MULTI
```

```sql
-- Add lga_name
ALTER TABLE gis.plan_zone_codelist_qld_2 ADD COLUMN "lga_name" VARCHAR(255) DEFAULT 'GOLD COAST CITY';

-- Add fill_color
ALTER TABLE gis.plan_zone_codelist_qld_2 ADD COLUMN "fill_color" VARCHAR(7) DEFAULT NULL;
ALTER TABLE gis.plan_zone_codelist_qld_2 ADD COLUMN "zone_desc" VARCHAR(255) DEFAULT NULL;

ALTER TABLE gis.plan_zone_codelist_qld_2 RENAME COLUMN lvl1_zone TO zone_code;

DROP TABLE IF EXISTS gis.plan_zone_codes_qld_2;
CREATE TABLE gis.plan_zone_codes_qld_2 AS
SELECT DISTINCT ON (zone_code)
  zone_code,
  zone_code AS zone_desc,
  NULL::varchar(7) AS fill_color,
  'GOLD COAST CITY'::varchar(255) AS lga_name
FROM
  gis.plan_zone_codelist_qld_2
ORDER BY
  zone_code;

UPDATE gis.plan_zone_codes_qld_2 zc
SET zone_code = 'Limited development'
WHERE zone_code = 'Limited development (constrained land)';

UPDATE gis.plan_zone_codes_qld_2 zc
SET zone_desc = 'Limited development'
WHERE zone_desc = 'Limited development (constrained land)';

DELETE FROM gis.plan_zone_codelist_qld_2 WHERE zone_code = 'Unzoned';

UPDATE gis.plan_zone_codelist_qld_2 zc
SET zone_code = 'Limited development'
WHERE zone_code = 'Limited development (constrained land)';

DELETE FROM gis.plan_zone_codes_qld_2 WHERE zone_code = 'Unzoned';

UPDATE gis.plan_zone_codes_qld_2 zc
SET fill_color = zc2.fill_color
FROM gis.plan_zone_colors_qld zc2
WHERE LOWER(zc.zone_desc) = LOWER(zc2.zone);

UPDATE gis.plan_zone_codelist_qld_2 zc
SET fill_color = zc2.fill_color, zone_desc = zc2.zone_desc
FROM gis.plan_zone_codes_qld_2 zc2
WHERE zc.zone_code = zc2.zone_code;
```

#### IPSWITCH CITY
```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia_ckc' user='postgres' password='password'" "ICC Ipswich Planning Scheme Zones.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.plan_zone_codelist_qld_3 -s_srs EPSG:4326 -t_srs EPSG:4326 -select "name, code" -nlt PROMOTE_TO_MULTI
```

```sql
-- Add lga_name
ALTER TABLE gis.plan_zone_codelist_qld_3 ADD COLUMN "lga_name" VARCHAR(255) DEFAULT 'IPSWITCH CITY';

-- Add fill_color
ALTER TABLE gis.plan_zone_codelist_qld_3 ADD COLUMN "fill_color" VARCHAR(7) DEFAULT NULL;
ALTER TABLE gis.plan_zone_codelist_qld_3 RENAME COLUMN "name" TO zone_desc;
ALTER TABLE gis.plan_zone_codelist_qld_3 ADD COLUMN "zone_code" VARCHAR(10) DEFAULT NULL;
ALTER TABLE gis.plan_zone_codelist_qld_3 DROP COLUMN "code";

UPDATE gis.plan_zone_codelist_qld_3 SET zone_code = regexp_replace(code, '(\d.*)$', '', 'g');
UPDATE gis.plan_zone_codelist_qld_3 SET zone_code = 'REC' where zone_code = 'RECRV';
UPDATE gis.plan_zone_codelist_qld_3 SET zone_code = 'FURV' where zone_code = 'FU';
UPDATE gis.plan_zone_codelist_qld_3 SET zone_code = 'CON' where zone_code = 'CONRV';
UPDATE gis.plan_zone_codelist_qld_3 SET zone_code = 'RL' where zone_code in ('RLA', 'RLB');
UPDATE gis.plan_zone_codelist_qld_3 SET zone_code = 'TS' where zone_code in ('TCS', 'TCP');

DROP TABLE IF EXISTS gis.plan_zone_codes_qld_3;
CREATE TABLE gis.plan_zone_codes_qld_3 AS
SELECT DISTINCT ON (zone_code)
  zone_code,
  zone_desc,
  NULL::varchar(7) AS fill_color,
  'IPSWITCH CITY'::varchar(255) AS lga_name
FROM
  gis.plan_zone_codelist_qld_3
ORDER BY
  zone_code;

UPDATE gis.plan_zone_codes_qld_3 zc
SET fill_color = zc2.fill_color
FROM gis.plan_zone_colors_qld zc2
WHERE LOWER(zc.zone_desc) = LOWER(zc2.zone);

UPDATE gis.plan_zone_codelist_qld_3 zc
SET fill_color = zc2.fill_color, zone_desc = zc2.zone_desc
FROM gis.plan_zone_codes_qld_3 zc2
WHERE zc.zone_code = zc2.zone_code;
```

#### LOGAN CITY
```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia_ckc' user='postgres' password='password'" "ZM-01.00_Zone_map.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.plan_zone_codelist_qld_4 -s_srs EPSG:7856 -t_srs EPSG:4326 -select "zone" -nlt PROMOTE_TO_MULTI
```

```sql
-- Add lga_name
ALTER TABLE gis.plan_zone_codelist_qld_4 ADD COLUMN "lga_name" VARCHAR(255) DEFAULT 'LOGAN CITY';

-- Add fill_color
ALTER TABLE gis.plan_zone_codelist_qld_4 ADD COLUMN "fill_color" VARCHAR(7) DEFAULT NULL;
ALTER TABLE gis.plan_zone_codelist_qld_4 ADD COLUMN "zone_desc" VARCHAR(255) DEFAULT NULL;

ALTER TABLE gis.plan_zone_codelist_qld_4 RENAME COLUMN zone TO zone_code;

DROP TABLE IF EXISTS gis.plan_zone_codes_qld_4;
CREATE TABLE gis.plan_zone_codes_qld_4 AS
SELECT DISTINCT ON (zone_code)
  zone_code,
  zone_code AS zone_desc,
  NULL::varchar(7) AS fill_color,
  'LOGAN CITY'::varchar(255) AS lga_name
FROM
  gis.plan_zone_codelist_qld_4
ORDER BY
  zone_code;

UPDATE gis.plan_zone_codes_qld_4 zc
SET fill_color = zc2.fill_color
FROM gis.plan_zone_colors_qld zc2
WHERE LOWER(zc.zone_desc) = LOWER(zc2.zone);

UPDATE gis.plan_zone_codelist_qld_4 zc
SET fill_color = zc2.fill_color, zone_desc = zc2.zone_desc
FROM gis.plan_zone_codes_qld_4 zc2
WHERE zc.zone_code = zc2.zone_code;
```

#### Moreton Bay City
```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia_ckc' user='postgres' password='password'" "MBRC_Planning_Scheme_-_Zones.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.plan_zone_codelist_qld_5 -s_srs EPSG:3857 -t_srs EPSG:4326 -select "lvl1_zone" -nlt PROMOTE_TO_MULTI
```

```sql
-- Add lga_name
ALTER TABLE gis.plan_zone_codelist_qld_5 ADD COLUMN "lga_name" VARCHAR(255) DEFAULT 'MORETON BAY CITY';

-- Add fill_color
ALTER TABLE gis.plan_zone_codelist_qld_5 ADD COLUMN "fill_color" VARCHAR(7) DEFAULT NULL;
ALTER TABLE gis.plan_zone_codelist_qld_5 ADD COLUMN "zone_desc" VARCHAR(255) DEFAULT NULL;

ALTER TABLE gis.plan_zone_codelist_qld_5 RENAME COLUMN lvl1_zone TO zone_code;

DELETE FROM gis.plan_zone_codelist_qld_5 WHERE zone_code = 'Unzoned' OR zone_code = 'Not applicable';

DROP TABLE IF EXISTS gis.plan_zone_codes_qld_5;
CREATE TABLE gis.plan_zone_codes_qld_5 AS
SELECT DISTINCT ON (zone_code)
  zone_code,
  zone_code AS zone_desc,
  NULL::varchar(7) AS fill_color,
  'MORETON BAY CITY'::varchar(255) AS lga_name
FROM
  gis.plan_zone_codelist_qld_5
ORDER BY
  zone_code;

DELETE FROM gis.plan_zone_codes_qld_5 WHERE zone_code = 'Unzoned' OR zone_code = 'Not applicable';

UPDATE gis.plan_zone_codes_qld_5 zc
SET fill_color = zc2.fill_color
FROM gis.plan_zone_colors_qld zc2
WHERE LOWER(zc.zone_desc) = LOWER(zc2.zone);

UPDATE gis.plan_zone_codelist_qld_5 zc
SET fill_color = zc2.fill_color, zone_desc = zc2.zone_desc
FROM gis.plan_zone_codes_qld_5 zc2
WHERE zc.zone_code = zc2.zone_code;
```

#### Redland City
```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia_ckc' user='postgres' password='password'" "City_Plan_-_Zones.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.plan_zone_codelist_qld_6 -s_srs EPSG:28356 -t_srs EPSG:4326 -select "QPP_Zone, QPP_Descri, QPP_Precin" -select "qpp_zone, qpp_descri" -nlt PROMOTE_TO_MULTI
```

```sql
-- Add lga_name
ALTER TABLE gis.plan_zone_codelist_qld_6 ADD COLUMN "lga_name" VARCHAR(255) DEFAULT 'REDLAND CITY';

-- Add fill_color
ALTER TABLE gis.plan_zone_codelist_qld_6 ADD COLUMN "fill_color" VARCHAR(7) DEFAULT NULL;

ALTER TABLE gis.plan_zone_codelist_qld_6 RENAME COLUMN qpp_zone TO zone_code;
ALTER TABLE gis.plan_zone_codelist_qld_6 RENAME COLUMN qpp_descri TO zone_desc;

DELETE FROM gis.plan_zone_codelist_qld_6 WHERE zone_code = 'Unzoned';

DROP TABLE IF EXISTS gis.plan_zone_codes_qld_6;
CREATE TABLE gis.plan_zone_codes_qld_6 AS
SELECT DISTINCT ON (zone_code)
  zone_code,
  zone_desc,
  NULL::varchar(7) AS fill_color,
  'REDLAND CITY'::varchar(255) AS lga_name
FROM
  gis.plan_zone_codelist_qld_6
ORDER BY
  zone_code;

UPDATE gis.plan_zone_codes_qld_6 zc
SET fill_color = zc2.fill_color
FROM gis.plan_zone_colors_qld zc2
WHERE LOWER(zc.zone_desc) = LOWER(zc2.zone);

DELETE FROM gis.plan_zone_codes_qld_6 WHERE zone_code = 'Unzoned';

UPDATE gis.plan_zone_codelist_qld_6 zc
SET fill_color = zc2.fill_color
FROM gis.plan_zone_codes_qld_6 zc2
WHERE zc.zone_code = zc2.zone_code;
```

#### Sunshine Coast City
```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia_ckc' user='postgres' password='password'" "Zones.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.plan_zone_codelist_qld_7 -s_srs EPSG:3857 -t_srs EPSG:4326 -select "label" -nlt PROMOTE_TO_MULTI
```

```sql
-- Add lga_name
ALTER TABLE gis.plan_zone_codelist_qld_7 ADD COLUMN "lga_name" VARCHAR(255) DEFAULT 'SUNSHINE COAST CITY';

-- Add fill_color
ALTER TABLE gis.plan_zone_codelist_qld_7 ADD COLUMN "fill_color" VARCHAR(7) DEFAULT NULL;
ALTER TABLE gis.plan_zone_codelist_qld_7 ADD COLUMN "zone_desc" VARCHAR(255) DEFAULT NULL;

ALTER TABLE gis.plan_zone_codelist_qld_7 RENAME COLUMN label TO zone_code;

DROP TABLE IF EXISTS gis.plan_zone_codes_qld_7;
CREATE TABLE gis.plan_zone_codes_qld_7 AS
SELECT DISTINCT ON (zone_code)
  zone_code,
  zone_code AS zone_desc,
  NULL::varchar(7) AS fill_color,
  'SUNSHINE COAST CITY'::varchar(255) AS lga_name
FROM
  gis.plan_zone_codelist_qld_7
ORDER BY
  zone_code;

UPDATE gis.plan_zone_codes_qld_7 zc
SET fill_color = zc2.fill_color
FROM gis.plan_zone_colors_qld zc2
WHERE LOWER(REGEXP_REPLACE(zc.zone_desc, '\s*Zone$', '', 'i')) = LOWER(zc2.zone);

UPDATE gis.plan_zone_codelist_qld_7 zc
SET fill_color = zc2.fill_color, zone_desc = zc2.zone_desc
FROM gis.plan_zone_codes_qld_7 zc2
WHERE zc.zone_code = zc2.zone_code;
```

```sql
-- Merge plan_zone_codes_qld
DROP TABLE IF EXISTS gis.plan_zone_codes_qld;
CREATE TABLE gis.plan_zone_codes_qld (
  zone_code VARCHAR(255),
  zone_desc VARCHAR(255),
  fill_color VARCHAR(7),
  lga_name VARCHAR(255)
);

INSERT INTO gis.plan_zone_codes_qld SELECT * FROM gis.plan_zone_codes_qld_1;
INSERT INTO gis.plan_zone_codes_qld SELECT * FROM gis.plan_zone_codes_qld_2;
-- INSERT INTO gis.plan_zone_codes_qld SELECT * FROM gis.plan_zone_codes_qld_3;
INSERT INTO gis.plan_zone_codes_qld SELECT * FROM gis.plan_zone_codes_qld_4;
INSERT INTO gis.plan_zone_codes_qld SELECT * FROM gis.plan_zone_codes_qld_5;
INSERT INTO gis.plan_zone_codes_qld SELECT * FROM gis.plan_zone_codes_qld_6;
INSERT INTO gis.plan_zone_codes_qld SELECT * FROM gis.plan_zone_codes_qld_7;

-- ALTER TABLE gis.plan_zone_codes_qld ADD COLUMN zone_code_lga VARCHAR(255);
-- UPDATE gis.plan_zone_codes_qld SET zone_code_lga = zone_code || '__' || lga_name;

-- Merge plan_zone_codelist_qld
DROP TABLE IF EXISTS gis.plan_zone_codelist_qld;
CREATE TABLE gis.plan_zone_codelist_qld (
  zone_code VARCHAR(255),
  zone_desc VARCHAR(255),
  fill_color VARCHAR(7),
  lga_name VARCHAR(255),
  geom geometry
);

INSERT INTO gis.plan_zone_codelist_qld (zone_code, zone_desc, fill_color, lga_name, geom)
SELECT zone_code, zone_desc, fill_color, lga_name, geom FROM gis.plan_zone_codelist_qld_1;
INSERT INTO gis.plan_zone_codelist_qld (zone_code, zone_desc, fill_color, lga_name, geom)
SELECT zone_code, zone_desc, fill_color, lga_name, geom FROM gis.plan_zone_codelist_qld_2;
-- INSERT INTO gis.plan_zone_codelist_qld (zone_code, zone_desc, fill_color, lga_name, geom)
-- SELECT zone_code, zone_desc, fill_color, lga_name, geom FROM gis.plan_zone_codelist_qld_3;
INSERT INTO gis.plan_zone_codelist_qld (zone_code, zone_desc, fill_color, lga_name, geom)
SELECT zone_code, zone_desc, fill_color, lga_name, geom FROM gis.plan_zone_codelist_qld_4;
INSERT INTO gis.plan_zone_codelist_qld (zone_code, zone_desc, fill_color, lga_name, geom)
SELECT zone_code, zone_desc, fill_color, lga_name, geom FROM gis.plan_zone_codelist_qld_5;
INSERT INTO gis.plan_zone_codelist_qld (zone_code, zone_desc, fill_color, lga_name, geom)
SELECT zone_code, zone_desc, fill_color, lga_name, geom FROM gis.plan_zone_codelist_qld_6;
INSERT INTO gis.plan_zone_codelist_qld (zone_code, zone_desc, fill_color, lga_name, geom)
SELECT zone_code, zone_desc, fill_color, lga_name, geom FROM gis.plan_zone_codelist_qld_7;

DROP TABLE plan_zone_codes_qld_1;
DROP TABLE plan_zone_codes_qld_2;
-- DROP TABLE plan_zone_codes_qld_3;
DROP TABLE plan_zone_codes_qld_4;
DROP TABLE plan_zone_codes_qld_5;
DROP TABLE plan_zone_codes_qld_6;
DROP TABLE plan_zone_codes_qld_7;

DROP TABLE plan_zone_codelist_qld_1;
DROP TABLE plan_zone_codelist_qld_2;
-- DROP TABLE plan_zone_codelist_qld_3;
DROP TABLE plan_zone_codelist_qld_4;
DROP TABLE plan_zone_codelist_qld_5;
DROP TABLE plan_zone_codelist_qld_6;
DROP TABLE plan_zone_codelist_qld_7;
```

```sh
ogr2ogr -progress -f "GeoJSON" "plan_zone_qld.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.plan_zone_codelist_qld -t_srs "EPSG:4326"

tippecanoe --drop-densest-as-needed -o plan_zone_qld.mbtiles plan_zone_qld.geojson -y zone_code -y lga_name -y fill_color
```