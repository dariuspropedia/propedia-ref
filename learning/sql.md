## General ##
#### Table information ####
```sql
-- List columns & data types
SELECT
    column_name,
    data_type,
    is_nullable,
		is_generated,
		generation_expression,
    column_default,
		is_identity,
		identity_generation
FROM information_schema.columns
WHERE table_schema = 'gnaf'
  AND table_name = 'addresses'
ORDER BY ordinal_position;

-- List constraints
SELECT
    conname AS constraint_name,
    pg_get_constraintdef(oid) AS definition
FROM pg_constraint
WHERE conrelid = 'gnaf.addresses'::regclass;

-- See what’s blocking the drop
SELECT
  conname AS constraint_name,
  conrelid::regclass AS referencing_table,
  a.attname AS referencing_column
FROM pg_constraint c
JOIN pg_attribute a
  ON a.attnum = ANY(c.conkey)
  AND a.attrelid = c.conrelid
WHERE c.confrelid = 'gnaf.addresses'::regclass;
```

#### Database Size ####
```sql
-- Size of a Specific Database
SELECT pg_size_pretty(pg_database_size('mydb'));

-- Size Breakdown (tables inside DB)
SELECT 
  relname AS table,
  pg_size_pretty(pg_total_relation_size(relid)) AS size
FROM pg_catalog.pg_statio_user_tables
ORDER BY pg_total_relation_size(relid) DESC;

-- Index vs Table size
SELECT 
  c.relname,
  pg_size_pretty(pg_relation_size(c.oid)) AS table_size,
  pg_size_pretty(pg_indexes_size(c.oid)) AS index_size,
  pg_size_pretty(pg_total_relation_size(c.oid)) AS total
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'gnaf'
  AND c.relkind = 'r'
ORDER BY pg_total_relation_size(relid) DESC;

-- Size of specific table
SELECT
  pg_size_pretty(pg_relation_size('gnaf_11_2025.addresses')) AS table_size,
  pg_size_pretty(pg_indexes_size('gnaf_11_2025.addresses')) AS index_size,
  pg_size_pretty(
    pg_total_relation_size('gnaf_11_2025.addresses')
    - pg_relation_size('gnaf_11_2025.addresses')
    - pg_indexes_size('gnaf_11_2025.addresses')
  ) AS other_size,
  pg_size_pretty(pg_total_relation_size('gnaf_11_2025.addresses')) AS total_size;

-- Size of some important fields of a table
SELECT
  pg_size_pretty(SUM(pg_column_size(full_address))) AS full_address_size,
  pg_size_pretty(SUM(pg_column_size(geom))) AS geom_size,
  pg_size_pretty(SUM(pg_column_size(address_detail_pid))) AS address_detail_pid_size
FROM gnaf_11_2025.addresses;
```

#### List ALL indexes on a table ####
```sql
SELECT
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'gis'
  AND tablename = 'property_nsw';
```

#### Index ####
```sql
-- Spatial index on geom
CREATE INDEX IF NOT EXISTS property_nsw_geom_gist
  ON gis.property_nsw USING GIST(geom);
```
```sql
-- Create index
CREATE INDEX IF NOT EXISTS addresses_gnaf_property_pid_idx
  ON gnaf.addresses(gnaf_property_pid);

-- Drop index
DROP INDEX IF EXISTS gis.property_nsw_geom_gist;
```

#### Alter Table ####
```sql
-- Add a new column
ALTER TABLE gnaf.addresses ADD COLUMN id BIGSERIAL;

-- Add primary key constraint
ALTER TABLE gnaf.addresses
ADD CONSTRAINT addresses_pkey PRIMARY KEY (id);

-- Drop primary key constraint
ALTER TABLE addresses DROP CONSTRAINT addresses_pkey;

-- Drop NOT NULL constraint
ALTER TABLE backups ALTER COLUMN file_path DROP NOT NULL;

-- Add NOT NULL constraint
ALTER TABLE gnaf.addresses ALTER COLUMN geom SET NOT NULL;

-- Rename table
ALTER TABLE gnaf.addresses RENAME TO addresses_old;
```

#### Update Table ####
```sql
UPDATE gnaf.addresses
SET geom = ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
WHERE geom IS NULL;
```

#### Joins ####
```sql
-- Get user together with profile
SELECT u.*, p.*
FROM user_profiles p
JOIN users u
  ON u.id = p.user_id
WHERE u.id = '4d90529a-0dc8-4156-9b07-a732a24add57';
```

#### Table size ####
```sql
SELECT
    pg_size_pretty(pg_total_relation_size('gis.property_nsw')) AS total_size,
    pg_size_pretty(pg_relation_size('gis.property_nsw')) AS table_size,
    pg_size_pretty(pg_total_relation_size('gis.property_nsw')
                   - pg_relation_size('gis.property_nsw')) AS index_size;
```

#### INTERVAL ####
```sql
SELECT count(*)
FROM lease_comps
WHERE updated_at > NOW() - INTERVAL '3 hours';

SELECT count(*)
FROM comps
WHERE updated_at > NOW() - INTERVAL '10 minutes';
```

#### Unique values ####
```
SELECT DISTINCT column_name
FROM table_name;

SELECT DISTINCT column1, column2
FROM table_name;

SELECT
  confidence,
  COUNT(*) AS count
FROM gnaf.addresses
GROUP BY confidence
ORDER BY confidence;

SELECT
  pfi,
  COUNT(*) AS count
FROM gis.properties_vic
GROUP BY pfi
HAVING COUNT(*) > 1
ORDER BY pfi;
```

#### Find all foreign keys referencing `addresses` ####
```sql
SELECT
  tc.table_name,
  kcu.column_name,
  tc.constraint_name
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu
  ON tc.constraint_name = kcu.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
AND tc.constraint_schema = 'public'
AND kcu.ordinal_position IS NOT NULL
AND tc.constraint_name IN (
  SELECT constraint_name
  FROM information_schema.constraint_column_usage
  WHERE table_name = 'addresses'
);
```

#### Clone database or table ####
```sql
CREATE DATABASE newdb TEMPLATE olddb;
CREATE TABLE gnaf.addresses_02_2024 AS TABLE gnaf.addresses;
```

#### Backup database or table ####
```sql
-- Fast but doesn't include indexes, constraints, and defaults
CREATE TABLE gnaf.addresses_backup AS
SELECT *
FROM gnaf.addresses;
```
```sql
-- Includes indexes, constraints, defaults, storage settings
CREATE TABLE gnaf.addresses_backup_20260330 (LIKE gnaf.addresses INCLUDING ALL);
INSERT INTO gnaf.addresses_backup_20260330 SELECT * FROM gnaf.addresses;
-- Restore
BEGIN;
ALTER TABLE gnaf.addresses RENAME TO addresses_bad;
ALTER TABLE gnaf.addresses_backup_20260330 RENAME TO addresses;
COMMIT;
```
```sh
# Backup and restore table
pg_dump -t gnaf.addresses -Fc your_db > gnaf_addresses.backup
pg_restore -d your_db gnaf_addresses.backup
```
```sh
# Backup and restore database
pg_dump -U postgres -d mydb -Fc -f mydb.dump
createdb -U postgres mydb_clone
pg_restore -U postgres -d mydb_clone mydb.dump
```

## PostGIS ##
#### Get GeoJSON from geom field ####
```sql
SELECT ST_AsGeoJSON(geom) FROM your_table LIMIT 10;
```

#### SRID & geometry info ####
```sql
SELECT ST_SRID(geom) FROM gis.property_nsw LIMIT 1;
```
```sql
SELECT
    f_geometry_column,
    coord_dimension,
    srid,
    type
FROM geometry_columns
WHERE f_table_schema = 'gis'
  AND f_table_name = 'property_nsw';
```

#### Check spatial index ####
```sql
SELECT
    i.relname AS index_name,
    pg_get_indexdef(i.oid)
FROM pg_class t
JOIN pg_index ix ON t.oid = ix.indrelid
JOIN pg_class i ON i.oid = ix.indexrelid
JOIN pg_namespace n ON n.oid = t.relnamespace
WHERE n.nspname = 'gis'
  AND t.relname = 'property_nsw'
  AND pg_get_indexdef(i.oid) ILIKE '%gist%';
```