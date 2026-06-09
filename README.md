# Encoding triple terms in LPGs
This repository includes the implementation and execution of an algorithm to encode and query RDF triple terms in Labeled Property Graphs (LPGs).

This work was done for the GOBLIN Hackathon on Metadata and Provenance for Knowledge Graphs Oviedo, 2026.


## Algorithm

The pseudocode of the used algorithm can be found below
```
Global: tripleterm_counter = 0
Input: “T” RDF 1.2 document (set of triples)
Output: “G” YARS-PG document


    1. G = []
    2. For each t in T
        a. EncodeTriple(G, t)
    3. Return G

Function: EncodeTriple
Input: “G” YARS-PG document
       “t” RDF triple
       “i” Optional triple term identifier
Output: YARS-PG entry

    1. If “i” is not defined
        a. p = [t.predicate]
    2. Else
        a. p = [t.predicate: {in:”i”}]
    3. If t.object a triple term
        a. G.add (t.subject)--p--({tripleterm_id: “tripleterm_counter++”})
        b. EncodeTriple(G, t.object, tripleterm_counter)
    4. Else
        a. return (t.subject)--p--(t.object)

```

## Running the neo4j docker

You can run the neo4j graphstore docker as follows:
```bash
cd docker/
bash run.sh
```

## Running the data pipeline

```bash
cd lib/

# First we convert an input turtle document into a PG format using the algorithm above
# contents.ttl can be replaced with your own input file
node rdf12_to_lpg.js contents.ttl > input.pg 

# We convert this into a cypher format to import into neo4j
node to_cypher.js input.pg > input.cypher 

# Load the cypher into the neo4j docker
cat input.cypher | docker exec -i neo4j cypher-shell -u neo4j -p test1234 
```

## Querying the data

Navigate to `http://localhost:7474/browser/`

Login with user `neo4j` and password `test1234`


### Querying direct triples
We can query for direct triples such as:

```
<alice> <likes> <something>
```

using the following cypher query:

```
MATCH (alice {rdf_value: "<alice>"})-[likes]->(liked)
WHERE likes.rdf_predicate = "likes"
  AND likes.in IS NULL
  AND NOT liked:TripleTerm
  AND NOT EXISTS {
    MATCH (liked)-[r]->(:TripleTerm)
    WHERE r.rdf_predicate = "http://www.w3.org/1999/02/22-rdf-syntax-ns#reifies"
  }
RETURN
  alice.rdf_value AS subject,
  likes.rdf_predicate AS predicate,
  liked.rdf_value AS object;
```

Note: this will also find the reifiers of reified triples in the object position.

### We can query for directly embedded triple terms (no rdf:reifies)

```
<alice> <likes> <<( <bob> <knows> <alice> )>> .
```

can be queried as follows:

```
MATCH (alice {rdf_value: "<alice>"})-[likes]->(tt:TripleTerm)
WHERE likes.rdf_predicate = "likes"
  AND likes.in IS NULL

MATCH (s)-[r]->(o)
WHERE r.in = tt.tripleterm_id

RETURN
  alice.rdf_value AS liker,
  likes.rdf_predicate AS likes_predicate,
  tt.tripleterm_id AS liked_tripleterm_id,
  s.rdf_value AS contained_subject,
  r.rdf_predicate AS contained_predicate,
  o.rdf_value AS contained_object;
```

### We can query triple terms, including multiple triples defined on the same reifier, as follows:
```
<alice> <likes> << <bob> <knows> <carol> >> .

<alice> <likes> _:reifier.
_:reifier rdf:reifies <<( <carol> <knows> <bob> )>>, <<( <alice> <knows> <bob> )>> .
```

can be queried as follows:

```
MATCH (alice {rdf_value: "<alice>"})-[likes]->(reifier)
WHERE likes.rdf_predicate = "likes"
  AND likes.in IS NULL

MATCH (reifier)-[reifies]->(tt:TripleTerm)
WHERE reifies.rdf_predicate = "http://www.w3.org/1999/02/22-rdf-syntax-ns#reifies"

MATCH (s)-[r]->(o)
WHERE r.in = tt.tripleterm_id

RETURN
  alice.rdf_value AS liker,
  likes.rdf_predicate AS likes_predicate,
  reifier.rdf_value AS reifier,
  tt.tripleterm_id AS liked_tripleterm_id,
  s.rdf_value AS contained_subject,
  r.rdf_predicate AS contained_predicate,
  o.rdf_value AS contained_object;
```

### Deeper nested triple terms

For deeper nesting such as 
```
<alice> <likes> << <bob> <likes> << <alice> <likes> <cats> >> >> .
```

we can query for internal contents as follows:

```
MATCH (alice {rdf_value: "<alice>"})-[likes:LIKES]->(outerReifier)
WHERE likes.in IS NULL

MATCH (outerReifier)-[outerReifies]->(outerTT:TripleTerm)
WHERE outerReifies.rdf_predicate = "http://www.w3.org/1999/02/22-rdf-syntax-ns#reifies"

MATCH (level1Subject)-[level1Rel]->(innerReifier)
WHERE level1Rel.in = outerTT.tripleterm_id

MATCH (innerReifier)-[innerReifies]->(innerTT:TripleTerm)
WHERE innerReifies.rdf_predicate = "http://www.w3.org/1999/02/22-rdf-syntax-ns#reifies"

MATCH (level2Subject)-[level2Rel]->(level2Object)
WHERE level2Rel.in = innerTT.tripleterm_id

RETURN
  outerTT.tripleterm_id AS outer_tripleterm_id,
  level1Subject.rdf_value AS level1_subject,
  level1Rel.rdf_predicate AS level1_predicate,
  innerReifier.rdf_value AS level1_object_reifier,

  innerTT.tripleterm_id AS inner_tripleterm_id,
  level2Subject.rdf_value AS level2_subject,
  level2Rel.rdf_predicate AS level2_predicate,
  level2Object.rdf_value AS level2_object;
```
