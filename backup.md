**Elasticsearch**
```sh
npm install -g elasticdump
```

```sh
# Retrieve index settings
curl -X GET "http://localhost:9200/comp_updates/_settings?pretty" -H "Content-Type: application/json" -u elastic:password > settings.json
```

```sh
# Retrieve index mapping
curl -X GET "http://localhost:9200/comp_updates/_mapping?pretty" -H "Content-Type: application/json" -u elastic:password > mapping.json
```

```sh
# Export the data
elasticdump --input=http://elastic:password@localhost:9200/comp_updates --output=2024_12_11.json --type=data
```

```sh
# Recreate the Index
curl -X PUT "http://localhost:9200/comp_updates" -H "Content-Type: application/json" -u elastic:password -d @settings.json
```

```sh
# Upload the mapping
curl -X PUT "http://localhost:9200/comp_updates/_mapping" -H "Content-Type: application/json" -u elastic:password -d @mapping.json
```

```sh
elasticdump --input=2024_12_11.json --output=http://elastic:password@localhost:9200/comp_updates --type=data
```

<br>
<br>

**PostgreSQL**
```sh
pg_dump -U postgres -d propedia -n public > public_2025_05_15.sql
```