module.exports = {
  createGnafBasicTables: `
    DROP TABLE IF EXISTS gnaf.flat_type_aut;
    CREATE TABLE gnaf.flat_type_aut(
      code character varying(7) NOT NULL,
      name character varying(50) NOT NULL,
      description character varying(30),
      PRIMARY KEY(code)
    );

    DROP TABLE IF EXISTS gnaf.level_type_aut;
    CREATE TABLE gnaf.level_type_aut(
      code character varying(4) NOT NULL,
      name character varying(50) NOT NULL,
      description character varying(30),
      PRIMARY KEY(code)
    );

    DROP TABLE IF EXISTS gnaf.geocoded_level_type_aut;
    CREATE TABLE gnaf.geocoded_level_type_aut(
      code numeric NOT NULL,
      name character varying(50) NOT NULL,
      description character varying(70),
      PRIMARY KEY(code)
    );

    DROP TABLE IF EXISTS gnaf.street_class_aut;
    CREATE TABLE gnaf.street_class_aut(
      code character(1) NOT NULL,
      name character varying(50) NOT NULL,
      description character varying(200),
      PRIMARY KEY(code)
    );

    DROP TABLE IF EXISTS gnaf.street_type_aut;
    CREATE TABLE gnaf.street_type_aut(
      code character varying(15) NOT NULL,
      name character varying(50) NOT NULL,
      description character varying(15),
      PRIMARY KEY(code)
    );

    DROP TABLE IF EXISTS gnaf.street_suffix_aut;
    CREATE TABLE gnaf.street_suffix_aut(
      code character varying(15) NOT NULL,
      name character varying(50) NOT NULL,
      description character varying(30),
      PRIMARY KEY(code)
    );

    DROP TABLE IF EXISTS gnaf.geocode_reliability_aut;
    CREATE TABLE gnaf.geocode_reliability_aut(
      code numeric NOT NULL,
      name character varying(50) NOT NULL,
      description character varying(100),
      PRIMARY KEY(code)
    );

    DROP TABLE IF EXISTS gnaf.locality_class_aut;
    CREATE TABLE gnaf.locality_class_aut(
      code character(1) NOT NULL,
      name character varying(50) NOT NULL,
      description character varying(200),
      PRIMARY KEY(code)
    );

    DROP TABLE IF EXISTS gnaf.state;
    CREATE TABLE gnaf.state(
      state_pid character varying(15) NOT NULL,
      date_created date NOT NULL,
      date_retired date,
      state_name character varying(50) NOT NULL,
      state_abbreviation character varying(3) NOT NULL,
      PRIMARY KEY(state_pid)
    );

    DROP TABLE IF EXISTS gnaf.locality;
    CREATE TABLE gnaf.locality(
      locality_pid character varying(15) NOT NULL,
      date_created date NOT NULL,
      date_retired date,
      locality_name character varying(100) NOT NULL,
      primary_postcode character varying(4),
      locality_class_code character(1) NOT NULL,
      state_pid character varying(15) NOT NULL,
      gnaf_locality_pid character varying(15),
      gnaf_reliability_code numeric NOT NULL,
      PRIMARY KEY(locality_pid),
      CONSTRAINT locality_fk2 FOREIGN key(locality_class_code) REFERENCES gnaf.locality_class_aut(code),
      CONSTRAINT locality_fk3 FOREIGN key(state_pid) REFERENCES gnaf.state(state_pid),
      CONSTRAINT locality_fk1 FOREIGN key(gnaf_reliability_code) REFERENCES gnaf.geocode_reliability_aut(code)
    );

    DROP TABLE IF EXISTS gnaf.street_locality;
    CREATE TABLE gnaf.street_locality(
      street_locality_pid character varying(15) NOT NULL,
      date_created date NOT NULL,
      date_retired date,
      street_class_code character(1) NOT NULL,
      street_name character varying(100) NOT NULL,
      street_type_code character varying(15),
      street_suffix_code character varying(15),
      locality_pid character varying(15) NOT NULL,
      gnaf_street_pid character varying(15),
      gnaf_street_confidence numeric,
      gnaf_reliability_code numeric NOT NULL,
      PRIMARY KEY(street_locality_pid),
      CONSTRAINT street_locality_fk3 FOREIGN key(street_class_code) REFERENCES gnaf.street_class_aut(code),
      CONSTRAINT street_locality_fk5 FOREIGN key(street_type_code) REFERENCES gnaf.street_type_aut(code),
      CONSTRAINT street_locality_fk4 FOREIGN key(street_suffix_code) REFERENCES gnaf.street_suffix_aut(code),
      CONSTRAINT street_locality_fk2 FOREIGN key(locality_pid) REFERENCES gnaf.locality(locality_pid),
      CONSTRAINT street_locality_fk1 FOREIGN key(gnaf_reliability_code) REFERENCES gnaf.geocode_reliability_aut(code)
    );

    DROP TABLE IF EXISTS gnaf.address_type_aut;
    CREATE TABLE gnaf.address_type_aut(
      code character varying(8) NOT NULL,
      name character varying(50) NOT NULL,
      description character varying(30),
      PRIMARY KEY(code)
    );

    DROP TABLE IF EXISTS gnaf.address_site;
    CREATE TABLE gnaf.address_site(
      address_site_pid character varying(15) NOT NULL,
      date_created date NOT NULL,
      date_retired date,
      address_type character varying(8),
      address_site_name character varying(200),
      PRIMARY KEY(address_site_pid),
      CONSTRAINT address_site_fk1 FOREIGN key(address_type) REFERENCES gnaf.address_type_aut(code)
    );

    DROP TABLE IF EXISTS gnaf.address_detail;
    CREATE TABLE gnaf.address_detail(
      address_detail_pid character varying(15) NOT NULL,
      date_created date NOT NULL,
      date_last_modified date,
      date_retired date,
      building_name character varying(200),
      lot_number_prefix character varying(2),
      lot_number character varying(5),
      lot_number_suffix character varying(2),
      flat_type_code character varying(7),
      flat_number_prefix character varying(2),
      flat_number numeric,
      flat_number_suffix character varying(2),
      level_type_code character varying(4),
      level_number_prefix character varying(2),
      level_number numeric,
      level_number_suffix character varying(2),
      number_first_prefix character varying(3),
      number_first numeric,
      number_first_suffix character varying(2),
      number_last_prefix character varying(3),
      number_last numeric,
      number_last_suffix character varying(2),
      street_locality_pid character varying(15),
      location_description character varying(45),
      locality_pid character varying(15) NOT NULL,
      alias_principal character(1),
      postcode character varying(4),
      private_street character varying(75),
      legal_parcel_id character varying(20),
      confidence numeric,
      address_site_pid character varying(15) NOT NULL,
      level_geocoded_code numeric NOT NULL,
      property_pid character varying(15),
      gnaf_property_pid character varying(15),
      primary_secondary character varying(1),
      PRIMARY KEY(address_detail_pid),
      CONSTRAINT address_detail_fk2 FOREIGN key(flat_type_code) REFERENCES gnaf.flat_type_aut(code),
      CONSTRAINT address_detail_fk4 FOREIGN key(level_type_code) REFERENCES gnaf.level_type_aut(code),
      CONSTRAINT address_detail_fk6 FOREIGN key(street_locality_pid) REFERENCES gnaf.street_locality(street_locality_pid),
      CONSTRAINT address_detail_fk5 FOREIGN key(locality_pid) REFERENCES gnaf.locality(locality_pid),
      CONSTRAINT address_detail_fk1 FOREIGN key(address_site_pid) REFERENCES gnaf.address_site(address_site_pid),
      CONSTRAINT address_detail_fk3 FOREIGN key(level_geocoded_code) REFERENCES gnaf.geocoded_level_type_aut(code)
    );

    DROP TABLE IF EXISTS gnaf.address_default_geocode;
    CREATE TABLE gnaf.address_default_geocode(
      address_default_geocode_pid character varying(15),
      date_created date,
      date_retired date,
      address_detail_pid character varying(15),
      geocode_type_code character varying(4),
      longitude numeric,
      latitude numeric,
      PRIMARY KEY(address_default_geocode_pid)
    );
  `,

  createAddressEsTable: `
    DROP TABLE IF EXISTS gnaf.address_es;

    CREATE TABLE gnaf.address_es AS
      SELECT
        o.address_detail_pid,
        o.building_name,
        o.lot_number_prefix,
        o.lot_number,
        o.lot_number_suffix,
        o.flat_type_code AS flat_type,
        o.flat_number_prefix,
        o.flat_number,
        o.flat_number_suffix,
        o.level_type_code AS level_type,
        o.level_number_prefix,
        o.level_number,
        o.level_number_suffix,
        o.number_first_prefix,
        o.number_first,
        o.number_first_suffix,
        o.number_last_prefix,
        o.number_last,
        o.number_last_suffix,
        street.street_name,
        street.street_type_code,
        street.street_suffix_code,
        locality.locality_name,
        st.state_abbreviation,
        o.postcode,
        o.confidence,
        o.legal_parcel_id,
        o.gnaf_property_pid,
        NULL::boolean as is_manual,
        ST_SetSRID(ST_MakePoint(geo.longitude, geo.latitude), 4326)::geometry AS geo_location
      FROM
        gnaf.address_detail AS o
      LEFT JOIN gnaf.locality
        AS locality
        ON o.locality_pid = locality.locality_pid
      LEFT JOIN gnaf.street_locality
        AS street
        ON o.street_locality_pid = street.street_locality_pid
      LEFT JOIN gnaf.state
        AS st
        ON locality.state_pid = st.state_pid
      LEFT JOIN gnaf.address_default_geocode
        AS geo
        ON geo.address_detail_pid = o.address_detail_pid;
  `,

  createZoneOverlayTable: [
    `ogr2ogr -overwrite -progress -f "PostgreSQL" -lco SCHEMA='gnaf' PG:"host='localhost' dbname='propedia' user='postgres' password='postgres'" PLAN_OVERLAY.shp --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln plan_overlay -s_srs EPSG:7844 -t_srs EPSG:4326 -nlt POLYGON`,
    `ogr2ogr -overwrite -progress -f "PostgreSQL" -lco SCHEMA='gnaf' PG:"host='localhost' dbname='propedia' user='postgres' password='postgres'" PLAN_ZONE.shp --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln plan_zone -s_srs EPSG:7844 -t_srs EPSG:4326 -nlt POLYGON`,
    `ogr2ogr -overwrite -progress -f "PostgreSQL" -lco SCHEMA='gnaf' PG:"host='localhost' dbname='propedia' user='postgres' password='postgres'" PLAN_CODELIST.dbf --config PG_USE_COPY YES -lco FID=gid -nln plan_codelist`
  ],

  createZoneOverlayCodelistTable: `
    -- join codelist attributes to 'vm_plan_overlay'
    DROP TABLE IF EXISTS gnaf.plan_overlay_codelist;
    CREATE TABLE gnaf.plan_overlay_codelist AS
    SELECT
        o.pfi
        ,o.schemecode
        ,o.lga_code
        ,o.lga
        ,o.zone_num
        ,o.zonestatus
        ,o.zone_code
        ,o.zone_desc
        ,o.gaz_b_date
        ,o.pfi_cr
        ,o.ufi
        ,o.ufi_cr
        ,o.geom
    
      --,c.pfi
      --,c.zone_num
      --,c.codeparent
      --,c.codenumber
      --,c.code_sched
      --,c.code_part
      --,c.zone_code
      --,c.zone_desc
      ,c.zone_group
      --,c.red
      --,c.green
      --,c.blue
        ,'#' || lpad(upper(to_hex((c.red::int << 16) | (c.green::int << 8) | c.blue::int)), 6, '0') as hex_color
      ,c.zncodegrp
      --,c.zncodegrpl
      --,c.active
      --,c.pfi_cr
      --,c.ufi
      --,c.ufi_cr
    FROM gnaf.plan_overlay as o
    LEFT JOIN gnaf.plan_codelist as c
    ON o.zone_num = c.zone_num;
    ALTER TABLE gnaf.plan_overlay_codelist ADD COLUMN IF NOT EXISTS gid SERIAL PRIMARY KEY;
    ALTER TABLE gnaf.plan_overlay_codelist ALTER COLUMN geom TYPE geometry(Polygon,4326) USING ST_SetSRID(geom,4326);
    CREATE INDEX plan_overlay_codelist_geom ON gnaf.plan_overlay_codelist USING gist (geom);

    -- join codelist attributes to 'plan_zone'
    DROP TABLE IF EXISTS gnaf.plan_zone_codelist;
    CREATE TABLE gnaf.plan_zone_codelist AS
    SELECT
        o.pfi
        ,o.schemecode
        ,o.lga_code
        ,o.lga
        ,o.zone_num
        ,o.zonestatus
        ,o.zone_code
        ,o.zone_desc
        ,o.gaz_b_date
        ,o.pfi_cr
        ,o.ufi
        ,o.ufi_cr
        ,o.geom

      --,c.pfi
      --,c.zone_num
      --,c.codeparent
      --,c.codenumber
      --,c.code_sched
      --,c.code_part
      --,c.zone_code
      --,c.zone_desc
      ,c.zone_group
      --,c.red
      --,c.green
      --,c.blue
        ,'#' || lpad(upper(to_hex((c.red::int << 16) | (c.green::int << 8) | c.blue::int)), 6, '0') as hex_color
      ,c.zncodegrp
      --,c.zncodegrpl
      --,c.active
      --,c.pfi_cr
      --,c.ufi
      --,c.ufi_cr
    FROM gnaf.plan_zone as o
    LEFT JOIN gnaf.plan_codelist as c
    ON o.zone_num = c.zone_num;
    ALTER TABLE gnaf.plan_zone_codelist ADD COLUMN IF NOT EXISTS gid SERIAL PRIMARY KEY;
    ALTER TABLE gnaf.plan_zone_codelist ALTER COLUMN geom TYPE geometry(Polygon,4326) USING ST_SetSRID(geom,4326);
    CREATE INDEX plan_zone_codelist_geom ON gnaf.plan_zone_codelist USING gist (geom);


    -- create centroids table for 'vm_plan_overlay'
    DROP TABLE IF EXISTS gnaf.plan_overlay_centroids;
    CREATE TABLE gnaf.plan_overlay_centroids AS
    SELECT
        pfi
        ,schemecode
        ,lga_code
        ,lga
        ,zone_num
        ,zonestatus
        ,zone_code
        ,zone_desc
        ,gaz_b_date
        ,pfi_cr
        ,ufi
        ,ufi_cr
        ,ST_PointOnSurface(geom) as geom
    FROM gnaf.plan_overlay;
    ALTER TABLE gnaf.plan_overlay_centroids ADD COLUMN IF NOT EXISTS gid SERIAL PRIMARY KEY;
    ALTER TABLE gnaf.plan_overlay_centroids ALTER COLUMN geom TYPE geometry(Point,4326) USING ST_SetSRID(geom,4326);
    CREATE INDEX plan_overlay_centroids_geom ON gnaf.plan_overlay_centroids USING gist (geom);

    -- create centroids table for 'vm_plan_zone'
    DROP TABLE IF EXISTS gnaf.plan_zone_centroids;
    CREATE TABLE gnaf.plan_zone_centroids AS
    SELECT
        pfi
        ,schemecode
        ,lga_code
        ,lga
        ,zone_num
        ,zonestatus
        ,zone_code
        ,zone_desc
        ,gaz_b_date
        ,pfi_cr
        ,ufi
        ,ufi_cr
        ,ST_PointOnSurface(geom) as geom
    FROM gnaf.plan_zone;
    ALTER TABLE gnaf.plan_zone_centroids ADD COLUMN IF NOT EXISTS gid SERIAL PRIMARY KEY;
    ALTER TABLE gnaf.plan_zone_centroids ALTER COLUMN geom TYPE geometry(Point,4326) USING ST_SetSRID(geom,4326);
    CREATE INDEX plan_zone_centroids_geom ON gnaf.plan_zone_centroids USING gist (geom);
  `,

  generateZoneOverlayGeoJson: [
    `ogr2ogr -progress -f GeoJSON plan_overlay_codelist.geojson PG:"host='localhost' dbname='propedia' user='postgres' password='postgres'" gnaf.plan_overlay_codelist -t_srs EPSG:4326`,
    `ogr2ogr -progress -f GeoJSON plan_zone_codelist.geojson PG:"host='localhost' dbname='propedia' user='postgres' password='postgres'" gnaf.plan_zone_codelist -t_srs EPSG:4326`,
    `ogr2ogr -progress -f GeoJSON plan_overlay_centroids.geojson PG:"host='localhost' dbname='propedia' user='postgres' password='postgres'" gnaf.plan_overlay_centroids -t_srs EPSG:4326`,
    `ogr2ogr -progress -f GeoJSON plan_zone_centroids.geojson PG:"host='localhost' dbname='propedia' user='postgres' password='postgres'" gnaf.plan_zone_centroids -t_srs EPSG:4326`
  ],

  createZoneOverlayCodesTable: `
    DROP TABLE IF EXISTS gnaf.plan_overlay_codes;
    CREATE TABLE gnaf.plan_overlay_codes AS
      SELECT
        DISTINCT ON (schemecode) zncodegrp,
        zone_num,
        zonestatus,
        zone_code,
        zone_desc,
        hex_color
      FROM
        gnaf.plan_overlay_codelist;

    DROP TABLE IF EXISTS gnaf.plan_zone_codes;
    CREATE TABLE gnaf.plan_zone_codes AS
      SELECT
          DISTINCT ON (zncodegrp) zncodegrp,
          zone_num,
          zonestatus,
          zone_code,
          zone_desc,
          hex_color
      FROM
          gnaf.plan_zone_codelist;
  `,

  createZoneOverlayMbtiles: [
    `tippecanoe -zg -o plan_overlay_codelist.mbtiles --drop-densest-as-needed --extend-zooms-if-still-dropping plan_overlay_codelist.geojson`,
    `tippecanoe -zg -o plan_zone_codelist.mbtiles --drop-densest-as-needed --extend-zooms-if-still-dropping plan_zone_codelist.geojson`,
    `tippecanoe -zg -o plan_overlay_centroids.mbtiles --drop-densest-as-needed --extend-zooms-if-still-dropping plan_overlay_centroids.geojson`,
    `tippecanoe -zg -o plan_zone_centroids.mbtiles --drop-densest-as-needed --extend-zooms-if-still-dropping plan_zone_centroids.geojson`
  ]
}