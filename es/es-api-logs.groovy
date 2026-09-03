PUT _ilm/policy/api-logs-ilm
{
  "policy": {
    "phases": {
      "hot": {
        "actions": {
          "rollover": {
            "max_size": "20gb",
            "max_age": "7d"
          }
        }
      },
      "delete": {
        "min_age": "30d",
        "actions": {
          "delete": {}
        }
      }
    }
  }
}

PUT /api-logs-000001
{
  "aliases": {
    "api-logs": { "is_write_index": true }
  },
  "settings": {
    "index.lifecycle.name": "api-logs-ilm",
    "index.lifecycle.rollover_alias": "api-logs",
    "refresh_interval": "5s"
  },
  "mappings": {
    "dynamic": true,
    "properties": {
      "time": { "type": "date" },

      "level": { "type": "keyword" },
      "msg": { "type": "text" },

      "req": {
        "properties": {
          "id": { "type": "keyword" },
          "method": { "type": "keyword" },
          "url": { "type": "keyword" },
          "userAgent": { "type": "text" },
          "remoteAddress": { "type": "ip" }
        }
      },

      "res": {
        "properties": {
          "statusCode": { "type": "integer" }
        }
      },

      "responseTime": { "type": "float" },

      "userId": { "type": "keyword" },

      "error": {
        "properties": {
          "type": { "type": "keyword" },
          "message": { "type": "text" }
        }
      }
    }
  }
}

GET _alias/api-logs

GET api-logs/_search
{
  "query": {
    "match_all": {}
  },
  "size": 1000,
  "sort": [
    { "time": "desc" }
  ]
}

GET api-logs/_search
{
  "query": {
    "range": {
      "responseTime": {
        "gt": 10000
      }
    }
  },
  "size": 1000,
  "sort": [
    { "time": "desc" }
  ]
}

POST /api-logs/_delete_by_query?conflicts=proceed
{
  "query": { 
    "match_all": {}
  }
}