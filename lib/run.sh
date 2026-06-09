# node rdf12_to_lpg.js contents.ttl > input.pg
# node to_cypher.js input.pg > input.cypher

node rdf12_to_lpg.js contents_different.ttl > input.pg
node to_cypher.js input.pg > input.cypher