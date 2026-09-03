// comp updates history index
PUT /comp_updates
{
  "mappings": {
    "_routing": {
      "required": true 
    },
    "properties": {
      "company_id": {
        "type": "keyword"
      },
      "comp_id": {
        "type": "keyword"
      },
      "event": {
        "type": "keyword" // Can be "CREATED", "UPDATED", "DELETED"...
      },
      "updated_by": {
        "type": "object"
      },
      "at": {
        "type": "date"
      },
      "comp_detail": {
        "type": "text",
        "index": false
      }
    }
  }
}

PUT comp_updates/_settings
{
  "index.mapping.total_fields.limit": 10000
}

// error logs
PUT /error_logs
{
  "mappings": {
    "properties": {
      "user": {
        "type": "object"
      },
      "at": {
        "type": "date"
      },
      "message": {
        "type": "text",
        "index": false
      },
      "code": {
        "type": "keyword",
        "index": false
      },
      "stack": {
        "type": "text",
        "index": false
      }
    }
  }
}