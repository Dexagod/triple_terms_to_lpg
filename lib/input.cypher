CREATE CONSTRAINT resource_id IF NOT EXISTS
FOR (n:Resource)
REQUIRE n.id IS UNIQUE;

CREATE CONSTRAINT literal_id IF NOT EXISTS
FOR (n:Literal)
REQUIRE n.id IS UNIQUE;

CREATE CONSTRAINT tripleterm_id IF NOT EXISTS
FOR (n:TripleTerm)
REQUIRE n.id IS UNIQUE;

MERGE (s0:Resource {id: "alice"})
SET s0.rdf_value = "<alice>"
MERGE (o0:Resource {id: "cats"})
SET o0.rdf_value = "<cats>"
MERGE (s0)-[:LIKES {rdf_predicate: "likes"}]->(o0);

MERGE (s1:Resource {id: "alice"})
SET s1.rdf_value = "<alice>"
MERGE (o1:TripleTerm {id: "tt_0"})
SET o1.rdf_value = "{tripleterm_id:tt_0", o1.tripleterm_id = "tt_0"
MERGE (s1)-[:LIKES {rdf_predicate: "likes"}]->(o1);

MERGE (s2:Resource {id: "bob"})
SET s2.rdf_value = "<bob>"
MERGE (o2:Resource {id: "alice"})
SET o2.rdf_value = "<alice>"
MERGE (s2)-[:KNOWS {rdf_predicate: "knows", in: "tt_0"}]->(o2);

MERGE (s3:Resource {id: "bnode_n3_0"})
SET s3.rdf_value = "bnode_n3_0"
MERGE (o3:TripleTerm {id: "tt_1"})
SET o3.rdf_value = "{tripleterm_id:tt_1", o3.tripleterm_id = "tt_1"
MERGE (s3)-[:REIFIES {rdf_predicate: "http://www.w3.org/1999/02/22-rdf-syntax-ns#reifies"}]->(o3);

MERGE (s4:Resource {id: "bob"})
SET s4.rdf_value = "<bob>"
MERGE (o4:Resource {id: "carol"})
SET o4.rdf_value = "<carol>"
MERGE (s4)-[:KNOWS {rdf_predicate: "knows", in: "tt_1"}]->(o4);

MERGE (s5:Resource {id: "alice"})
SET s5.rdf_value = "<alice>"
MERGE (o5:Resource {id: "bnode_n3_0"})
SET o5.rdf_value = "bnode_n3_0"
MERGE (s5)-[:LIKES {rdf_predicate: "likes"}]->(o5);

MERGE (s6:Resource {id: "alice"})
SET s6.rdf_value = "<alice>"
MERGE (o6:Resource {id: "bnode_b0_reifier"})
SET o6.rdf_value = "bnode_b0_reifier"
MERGE (s6)-[:LIKES {rdf_predicate: "likes"}]->(o6);

MERGE (s7:Resource {id: "bnode_b0_reifier"})
SET s7.rdf_value = "bnode_b0_reifier"
MERGE (o7:TripleTerm {id: "tt_2"})
SET o7.rdf_value = "{tripleterm_id:tt_2", o7.tripleterm_id = "tt_2"
MERGE (s7)-[:REIFIES {rdf_predicate: "http://www.w3.org/1999/02/22-rdf-syntax-ns#reifies"}]->(o7);

MERGE (s8:Resource {id: "carol"})
SET s8.rdf_value = "<carol>"
MERGE (o8:Resource {id: "bob"})
SET o8.rdf_value = "<bob>"
MERGE (s8)-[:KNOWS {rdf_predicate: "knows", in: "tt_2"}]->(o8);

MERGE (s9:Resource {id: "bnode_b0_reifier"})
SET s9.rdf_value = "bnode_b0_reifier"
MERGE (o9:TripleTerm {id: "tt_3"})
SET o9.rdf_value = "{tripleterm_id:tt_3", o9.tripleterm_id = "tt_3"
MERGE (s9)-[:REIFIES {rdf_predicate: "http://www.w3.org/1999/02/22-rdf-syntax-ns#reifies"}]->(o9);

MERGE (s10:Resource {id: "alice"})
SET s10.rdf_value = "<alice>"
MERGE (o10:Resource {id: "bob"})
SET o10.rdf_value = "<bob>"
MERGE (s10)-[:KNOWS {rdf_predicate: "knows", in: "tt_3"}]->(o10);

MERGE (s11:Resource {id: "bnode_n3_1"})
SET s11.rdf_value = "bnode_n3_1"
MERGE (o11:TripleTerm {id: "tt_4"})
SET o11.rdf_value = "{tripleterm_id:tt_4", o11.tripleterm_id = "tt_4"
MERGE (s11)-[:REIFIES {rdf_predicate: "http://www.w3.org/1999/02/22-rdf-syntax-ns#reifies"}]->(o11);

MERGE (s12:Resource {id: "alice"})
SET s12.rdf_value = "<alice>"
MERGE (o12:Resource {id: "cats"})
SET o12.rdf_value = "<cats>"
MERGE (s12)-[:LIKES {rdf_predicate: "likes", in: "tt_4"}]->(o12);

MERGE (s13:Resource {id: "bnode_n3_2"})
SET s13.rdf_value = "bnode_n3_2"
MERGE (o13:TripleTerm {id: "tt_5"})
SET o13.rdf_value = "{tripleterm_id:tt_5", o13.tripleterm_id = "tt_5"
MERGE (s13)-[:REIFIES {rdf_predicate: "http://www.w3.org/1999/02/22-rdf-syntax-ns#reifies"}]->(o13);

MERGE (s14:Resource {id: "bob"})
SET s14.rdf_value = "<bob>"
MERGE (o14:Resource {id: "bnode_n3_1"})
SET o14.rdf_value = "bnode_n3_1"
MERGE (s14)-[:LIKES {rdf_predicate: "likes", in: "tt_5"}]->(o14);

MERGE (s15:Resource {id: "alice"})
SET s15.rdf_value = "<alice>"
MERGE (o15:Resource {id: "bnode_n3_2"})
SET o15.rdf_value = "bnode_n3_2"
MERGE (s15)-[:LIKES {rdf_predicate: "likes"}]->(o15);

