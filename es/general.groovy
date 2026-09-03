// list all indexes with useful columns
GET _cat/indices?format=json

// Delete index
DELETE /api_logs

// Get mapping of an index
GET /addresses/_mapping

// Get number of documents
GET /addresses/_count
{
  "query": { 
    "match_all": {}
  }
}

// Delete all documents from addresses
POST /addresses/_delete_by_query?conflicts=proceed
{
  "query": { 
    "match_all": {}
  }
}

// Search all
GET contacts/_search
{
  "query": {
    "match_all": {}
  }
}

// Update specific field of a document
POST comp_updates/_update/C83GY5wBU2XZ_AooRTcW?routing=e8bd556f-563d-48bf-b160-e384249ba496
{
  "script": {
    "source": "ctx._source.updated_by.full_name = params.name",
    "params": {
      "name": "Propedia Super User No.1"
    }
  }
}

// Search with specified sources
GET /comp_updates/_search
{
  "_source": ["comp_id", "event", "at", "updated_by"],
  "query" : { 
    "term" : {
      "updated_by.id.keyword": "2a32735e-0176-4d16-a760-74c235bfc9d1"
    }
  }
}

// Create Alias
POST _aliases
{
  "actions": [
    {
      "add": {
        "index": "addresses_v1",
        "alias": "addresses"
      }
    }
  ]
}

// Remove alias from a specific index
// Removing an alias does NOT delete the index.
POST _aliases
{
  "actions": [
    {
      "remove": {
        "index": "addresses_v2",
        "alias": "addresses_alias"
      }
    }
  ]
}

// Switch Alias
POST _aliases
{
  "actions": [
    { "remove": { "index": "addresses_v1", "alias": "addresses" }},
    { "add": { "index": "addresses_v2", "alias": "addresses" }}
  ]
}