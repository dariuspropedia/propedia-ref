// addresses
PUT addresses_v2
{
  "mappings": {
    "properties": {
      "full_address": {
        "type": "search_as_you_type",
        "fields": {
          "keyword": {
            "type": "keyword",
            "ignore_above": 512,
            "normalizer": "lowercase"
          }
        }
      },
      "address_detail_pid": {
        "type": "keyword"
      },
      "street_address": {
        "type": "text",
        "index": false
      },
      "gnaf_property_pid": {
        "type": "text",
        "index": false
      },
      "legal_parcel_id": {
        "type": "text",
        "index": false
      },
      "property_id": {
        "type": "integer",
        "index": false
      },
      "state_abbreviation": {
        "type": "keyword"
      },
      "company_id": {
        "type": "keyword"
      }
    }
  },
  "settings": {
    "index.number_of_replicas": 1,
    "index.number_of_shards": 2
  }
}

GET addresses_v2/_search
{
  "query" : { 
    "multi_match": {
      "query": "10 Collins Street MELBOURNE VIC",
      "type": "bool_prefix",
      "fields": [
        "full_address",
        "full_address._2gram",
        "full_address._3gram"
      ]
    }
  }
}

GET addresses_v2/_search
{
  "query": {
    "term": {
      "full_address.keyword": "10 COLLINS STREET WODONGA VIC 3690"
    }
  }
}

# ============ suburbs ================= #
PUT /suburbs
{
  "mappings": {
    "properties": {
      "display": {
        "type": "search_as_you_type"
      },
      "locality_name": {
        "type": "text",
        "index": false
      },
      "postcode": {
        "type": "text",
        "index": false
      },
      "state_abbreviation": {
        "type": "text",
        "index": false
      }
    }
  },
  "settings": {
    "index.number_of_replicas": 0,
    "index.number_of_shards": 1
  }
}

PUT /streets
{
  "mappings": {
    "properties": {
      "street_name": {
        "type": "search_as_you_type"
      },
      "street_type_code": {
        "type": "text"
      },
      "street_class_code": {
        "type": "text"
      },
      "street_suffix_code": {
        "type": "text"
      },
      "locality_pid": {
        "type": "text"
      },
      "street_locality_pid": {
        "type": "text"
      }
    }
  },
  "settings": {
    "index.number_of_replicas": 0,
    "index.number_of_shards": 1
  }
}

/*
  Use Elasticsearch Watcher to set up alerts based on specific conditions.
  For example, alert when there are too many failed login attempts from the same IP address.
*/
PUT _watcher/watch/failed_login_alert
{
  "trigger": {
    "schedule": {
      "interval": "5m"
    }
  },
  "input": {
    "search": {
      "request": {
        "indices": ["login_logs"],
        "body": {
          "query": {
            "bool": {
              "must": [
                { "match": { "login_status": "failure" } }
              ],
              "filter": {
                "range": {
                  "timestamp": {
                    "gte": "now-5m"
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  "condition": {
    "compare": {
      "ctx.payload.hits.total.value": {
        "gte": 10
      }
    }
  },
  "actions": {
    "email_admin": {
      "email": {
        "to": "admin@example.com",
        "subject": "High Number of Failed Login Attempts",
        "body": "There have been more than 10 failed login attempts in the last 5 minutes."
      }
    }
  }
}