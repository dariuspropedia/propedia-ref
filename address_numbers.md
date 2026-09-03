```sh
ogr2ogr -progress -f "GeoJSON" "address_numbers.geojson" \
PG:"host='localhost' dbname='propedia' user='postgres' password='password' port='5432'" \
-nln address_numbers \
-sql "
	SELECT
		ST_SetSRID(ST_MakePoint(longitude, latitude), 4326) AS geom,
		flat_number,
		number_first,
		number_first_suffix,
		number_last,
		number_last_suffix,
		state_abbreviation,
		CASE
		WHEN flat_number IS NOT NULL THEN
			CONCAT(
				flat_number, '/',
				CASE
				WHEN number_last IS NOT NULL THEN
					CONCAT(
					number_first,
					COALESCE(number_first_suffix, ''),
					'–',
					number_last,
					COALESCE(number_last_suffix, '')
					)
				ELSE
					CONCAT(
					number_first,
					COALESCE(number_first_suffix, '')
					)
				END
			)
		ELSE
			CASE
				WHEN number_last IS NOT NULL THEN
				CONCAT(
					number_first,
					COALESCE(number_first_suffix, ''),
					'–',
					number_last,
					COALESCE(number_last_suffix, '')
				)
				ELSE
				CONCAT(
					number_first,
					COALESCE(number_first_suffix, '')
				)
			END
		END AS number_formatted
  	FROM gnaf.addresses
" \
-nlt PROMOTE_TO_MULTI
```

```sh
tippecanoe --drop-densest-as-needed --minimum-zoom=14 -o address_numbers.mbtiles address_numbers.geojson
```