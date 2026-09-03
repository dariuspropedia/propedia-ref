```sh
# VIC
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./VIC_STATE_POLYGON_shp_GDA2020.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gnaf.state_boundary_vic -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sh
# NSW
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./NSW_STATE_POLYGON_shp_GDA2020.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gnaf.state_boundary_nsw -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sh
# QLD
ogr2ogr -overwrite -progress -f "PostgreSQL" -lco OVERWRITE=YES PG:"host='localhost' dbname='propedia' user='postgres' password='password'" "./QLD_STATE_POLYGON_shp_GDA2020.shp" --config PG_USE_COPY YES -lco GEOMETRY_NAME=geom -lco FID=gid -nln gnaf.state_boundary_qld -s_srs EPSG:4326 -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI
```

```sql
ALTER TABLE gnaf.state ADD COLUMN bbox geometry(POLYGON, 4326);

UPDATE gnaf.state
SET bbox = (
    SELECT ST_Envelope(ST_Collect(geom))
    FROM gnaf.state_boundary_vic
)
WHERE state_abbreviation = 'VIC';

UPDATE gnaf.state
SET bbox = (
    SELECT ST_Envelope(ST_Collect(geom))
    FROM gnaf.state_boundary_nsw
)
WHERE state_abbreviation = 'NSW';

UPDATE gnaf.state
SET bbox = (
    SELECT ST_Envelope(ST_Collect(geom))
    FROM gnaf.state_boundary_qld
)
WHERE state_abbreviation = 'QLD';

DROP TABLE gnaf.state_boundary_vic;
DROP TABLE gnaf.state_boundary_nsw;
DROP TABLE gnaf.state_boundary_qld;
```