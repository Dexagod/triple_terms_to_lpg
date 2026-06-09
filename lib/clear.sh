docker exec -it neo4j cypher-shell -u neo4j -p test1234 \
  "MATCH (n) DETACH DELETE n;"
