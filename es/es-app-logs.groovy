PUT _ilm/policy/app-logs-ilm
{
  "policy": {
    "phases": {
      "hot": {
        "actions": {
          "rollover": {
            "max_size": "20gb",
            "max_age": "30d"
          }
        }
      },
      "delete": {
        "min_age": "180d",
        "actions": {
          "delete": {}
        }
      }
    }
  }
}

PUT /app-logs-000001
{
  "aliases": {
    "app-logs": { "is_write_index": true }
  },
  "settings": {
    "index.lifecycle.name": "app-logs-ilm",
    "index.lifecycle.rollover_alias": "app-logs",
    "refresh_interval": "5s"
  },
  "mappings": {
    "dynamic": true,
    "properties": {
      "@timestamp": { "type": "date" },
      "severity": { "type": "keyword" },
      "message": { "type": "text" },
      "app": { "type": "keyword" },
      "action": { "type": "keyword" },
      "user_id": { "type": "keyword" },
      "company_id": { "type": "keyword" }
    }
  }
}

GET _alias/app-logs

GET app-logs/_search
{
  "query": {
    "match_all": {}
  },
  "size": 1000,
  "sort": [
    { "time": "desc" }
  ]
}