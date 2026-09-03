```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./PLAN_OVERLAY.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.plan_overlay_vic -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -fieldTypeToString Date
```

```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./PLAN_ZONE.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gis.plan_zone_vic -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -fieldTypeToString Date
```

```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./PLAN_CODELIST.dbf" --config PG_USE_COPY YES -lco FID=gid -nln gis.plan_codelist_vic
```

```sql
DROP TABLE IF EXISTS gis.plan_overlay_codelist_vic;
CREATE TABLE gis.plan_overlay_codelist_vic AS
SELECT
    o.pfi
    --,o.schemecode as cd
    ,o.lga_code
    ,o.lga
    ,o.zone_num
    --,o.zonestatus
    ,o.zone_code
    ,o.zone_desc
    --,o.gaz_b_date
    --,o.pfi_cr
    --,o.ufi
    --,o.ufi_cr
    ,o.geom

	--,c.pfi
	--,c.zone_num
	,c.codeparent
	--,c.codenumber
	--,c.code_sched
	--,c.code_part
	--,c.zone_code
	--,c.zone_desc
	--,c.zone_group
	--,c.red
	--,c.green
	--,c.blue
    ,'#' || lpad(upper(to_hex((c.red::int << 16) | (c.green::int << 8) | c.blue::int)), 6, '0') as hex_color
	--,c.zncodegrp
	--,c.zncodegrpl
	--,c.active
	--,c.pfi_cr
	--,c.ufi
	--,c.ufi_cr
FROM gis.plan_overlay_vic as o
LEFT JOIN gis.plan_codelist_vic as c
ON o.zone_num = c.zone_num;

ALTER TABLE gis.plan_overlay_codelist_vic ADD COLUMN IF NOT EXISTS gid SERIAL PRIMARY KEY;
ALTER TABLE gis.plan_overlay_codelist_vic ALTER COLUMN geom TYPE geometry(MultiPolygon, 4326) USING ST_SetSRID(geom, 4326);
CREATE INDEX plan_overlay_codelist_vic_geom ON gis.plan_overlay_codelist_vic USING gist (geom);
ALTER TABLE gis.plan_overlay_codelist_vic ALTER COLUMN lga_code TYPE INTEGER USING lga_code::INTEGER;
DROP TABLE gis.plan_overlay_vic;
```

```sql
DROP TABLE IF EXISTS gis.plan_zone_codelist_vic;
CREATE TABLE gis.plan_zone_codelist_vic AS
SELECT
    o.pfi
    --,o.schemecode
    ,o.lga_code
    ,o.lga
    ,o.zone_num
    --,o.zonestatus
    ,o.zone_code
    ,o.zone_desc
    --,o.gaz_b_date
    --,o.pfi_cr
    --,o.ufi
    --,o.ufi_cr
    ,o.geom

	--,c.pfi
	--,c.zone_num
	,c.codeparent
	--,c.codenumber
	--,c.code_sched
	--,c.code_part
	--,c.zone_code
	--,c.zone_desc
	--,c.zone_group
	--,c.red
	--,c.green
	--,c.blue
    ,'#' || lpad(upper(to_hex((c.red::int << 16) | (c.green::int << 8) | c.blue::int)), 6, '0') as hex_color
	--,c.zncodegrp as cd
	--,c.zncodegrpl
	--,c.active
	--,c.pfi_cr
	--,c.ufi
	--,c.ufi_cr
FROM gis.plan_zone_vic as o
LEFT JOIN gis.plan_codelist_vic as c
ON o.zone_num = c.zone_num;

ALTER TABLE gis.plan_zone_codelist_vic ADD COLUMN IF NOT EXISTS gid SERIAL PRIMARY KEY;
ALTER TABLE gis.plan_zone_codelist_vic ALTER COLUMN geom TYPE geometry(MultiPolygon, 4326) USING ST_SetSRID(geom, 4326);
CREATE INDEX plan_zone_codelist_vic_geom ON gis.plan_zone_codelist_vic USING gist (geom);
ALTER TABLE gis.plan_zone_codelist_vic ALTER COLUMN lga_code TYPE INTEGER USING lga_code::INTEGER;
DROP TABLE gis.plan_zone_vic;
```

```sql
DROP TABLE IF EXISTS gis.plan_overlay_codes_vic;
CREATE TABLE gis.plan_overlay_codes_vic AS
SELECT
    cl.codeparent AS parent_code,
    cl.zone_code,
	cl.zone_desc,
	'#' || lpad(upper(to_hex((cl.red::int << 16) | (cl.green::int << 8) | cl.blue::int)), 6, '0') as fill_color
FROM gis.plan_codelist_vic cl
WHERE cl.zone_code IN (
    SELECT zone_code FROM gis.plan_overlay_codelist_vic
);

INSERT INTO gis.plan_overlay_codes_vic (parent_code, zone_code, zone_desc, fill_color)
SELECT
    cl.codeparent,
    cl.zone_code,
	cl.zone_desc,
    '#' || lpad(upper(to_hex((cl.red::int << 16) | (cl.green::int << 8) | cl.blue::int)), 6, '0')
FROM gis.plan_codelist_vic cl
WHERE cl.zone_code IN (
    SELECT DISTINCT codeparent
    FROM gis.plan_codelist_vic
    WHERE zone_code IN (
        SELECT zone_code FROM gis.plan_overlay_codelist_vic
    )
) AND cl.zone_code NOT IN (
	SELECT zone_code FROM gis.plan_overlay_codes_vic
);

ALTER TABLE gis.plan_overlay_codes_vic ADD COLUMN IF NOT EXISTS gid SERIAL PRIMARY KEY;
```

```sql
-- zone codes that exist in gis.plan_zone_codelist_vic
DROP TABLE IF EXISTS gis.plan_zone_codes_vic;
CREATE TABLE gis.plan_zone_codes_vic AS
SELECT
    cl.codeparent AS parent_code,
    cl.zone_code,
	cl.zone_desc,
	'#' || lpad(upper(to_hex((cl.red::int << 16) | (cl.green::int << 8) | cl.blue::int)), 6, '0') as fill_color
FROM gis.plan_codelist_vic cl
WHERE cl.zone_code IN (
    SELECT zone_code FROM gis.plan_zone_codelist_vic
);

-- Insert parent codes with description
INSERT INTO gis.plan_zone_codes_vic (parent_code, zone_code, zone_desc, fill_color)
SELECT
    cl.codeparent,
    cl.zone_code,
	cl.zone_desc,
    '#' || lpad(upper(to_hex((cl.red::int << 16) | (cl.green::int << 8) | cl.blue::int)), 6, '0')
FROM gis.plan_codelist_vic cl
WHERE cl.zone_code IN (
    SELECT DISTINCT codeparent
    FROM gis.plan_codelist_vic
    WHERE zone_code IN (
        SELECT zone_code FROM gis.plan_zone_codelist_vic
    )
) AND cl.zone_code NOT IN (
	SELECT zone_code FROM gis.plan_zone_codes_vic
);

-- Add missing parent codes
INSERT INTO gis.plan_zone_codes_vic VALUES ('PUZ', 'PUZ', 'PUBLIC USE ZONE', '#FFFF99');
INSERT INTO gis.plan_zone_codes_vic VALUES ('TRZ', 'TRZ', 'TRANSPORT ZONE', '#C8CDD7');

ALTER TABLE gis.plan_zone_codes_vic ADD COLUMN IF NOT EXISTS gid SERIAL PRIMARY KEY;
```

```sql
-- Make sure geom is valid
SELECT
	gid,
	ST_IsValidReason ( geom ) 
FROM
	gis.plan_overlay_codelist_vic 
WHERE
	ST_IsValid ( geom ) = FALSE;
```

#### Generate Geojson file
```sh
ogr2ogr -progress -f "GeoJSON" "plan_overlay_vic.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.plan_overlay_codelist_vic -t_srs "EPSG:4326"
```

#### Generate mbtiles
```sh
tippecanoe --drop-densest-as-needed -o plan_overlay_vic.mbtiles plan_overlay_vic.geojson
```

#### Make sure geom is valid
```sql
SELECT
	gid,
	ST_IsValidReason ( geom ) 
FROM
	gis.plan_zone_codelist_vic 
WHERE
	ST_IsValid ( geom ) = FALSE;
```

#### Generate Geojson file
```sh
ogr2ogr -progress -f "GeoJSON" "plan_zone_vic.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.plan_zone_codelist_vic -t_srs "EPSG:4326"
```

#### Generate mbtiles
```sh
tippecanoe --drop-densest-as-needed -o plan_zone_vic.mbtiles plan_zone_vic.geojson
```

#### Remove PostgreSQL tables
```sql
DROP TABLE gis.plan_codelist_vic;
```