Precinct Structure Plan (we call it PSP in short) contains of records of following status:
- Completed & Approved
- Pre-Commencement
- Under Preparation
- Unprogrammed

Future Land Use are basically all the record of “Completed & Approved”

```sh
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./Land_Use.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -nln gis.land_use -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sql
DROP TABLE
IF
	EXISTS gis.land_use_colors;
CREATE TABLE gis.land_use_colors AS SELECT
o."Precinct Structure Plans" AS lu_type,
o.f2 AS fill_color
FROM
	"gis"."Lu Type" AS o;

DROP TABLE "gis"."Lu Type";
```

```sql
DROP TABLE
IF
	EXISTS gis.land_use_codelist;
CREATE TABLE gis.land_use_codelist AS SELECT
o.lu_class,
o.lu_type,
o.lu_subtype,
o.existing,
o.area_ha,
o.legendcat,
o.geom,
c.fill_color

FROM
	gis.land_use AS o
	LEFT JOIN gis.land_use_colors AS c ON o.lu_type = c.lu_type;
```

```sh
ogr2ogr -progress -f "GeoJSON" "land_use.geojson" PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" gis.land_use_codelist -t_srs "EPSG:4326"
```

```sh
tippecanoe --drop-densest-as-needed -o land_use.mbtiles land_use.geojson
```

```sh
ogr2ogr -f "GeoJson" -progress -t_srs EPSG:4326 psp.geojson VPA_Precinct_Boundaries.shp
```

```sh
tippecanoe --drop-densest-as-needed -o psp.mbtiles psp.geojson -y STATUS_DES
```