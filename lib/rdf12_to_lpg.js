const fs = require("fs");
const N3 = require("n3");


let tripleterm_counter = 0;

function encodeTriple(G, t, i) {
  const p = {
    predicate: t.predicate,
    properties: i === undefined ? {} : { in: `tt_${String(i)}` }
  };

  if (isTripleTerm(t.object)) {
    // copy current counter first
    const tripleterm_id = tripleterm_counter;

    // then increment global counter
    tripleterm_counter++;

    G.push({
      subject: t.subject,
      predicate: p.predicate,
      predicateProperties: p.properties,
      object: { tripleterm_id }
    });

    // pass the copied id as the context
    encodeTriple(G, t.object, tripleterm_id);
  } else {
    G.push({
      subject: t.subject,
      predicate: p.predicate,
      predicateProperties: p.properties,
      object: t.object
    });
  }
}

// Helpers

function isTripleTerm(term) {
  return term && term.termType === "Quad";
}

function termToString(term) {
  if (term.tripleterm_id !== undefined) {
    return `{tripleterm_id: tt_${term.tripleterm_id}}`;
  }

  if (term.termType === "NamedNode") {
    return `<${term.value}>`;
  }

  if (term.termType === "BlankNode") {
    return safeId(term.id || term.value);
  }

  if (term.termType === "Literal") {
    return `"${term.value}"`;
  }

  if (term.termType === "Quad") {
    return `<< ${termToString(term.subject)} ${termToString(term.predicate)} ${termToString(term.object)} >>`;
  }

  return safeId(String(term.value));
}

function safeId(value) {
  return String(value)
    .replace(/^_:/, "bnode_")
    .replace(/[^A-Za-z0-9_]/g, "_");
}

function predicateToString(predicate, properties) {
  const pred = `<${predicate.value}>`;

  const props = Object.entries(properties || {})
    .map(([k, v]) => `${k}:"${v}"`)
    .join(", ");

  return props ? `${pred} {${props}}` : pred;
}

function edgeToYarsPG(edge) {
  return `${termToString(edge.subject)}--[${predicateToString(
    edge.predicate,
    edge.predicateProperties
  )}]--${termToString(edge.object)}`;
}

function cypherNodeId(term) {
  if (term.tripleterm_id !== undefined) {
    return `tripleterm_${term.tripleterm_id}`;
  }

  const raw = term.id || term.value;

  return raw.replace(/[^A-Za-z0-9_]/g, "_");
}

// CLI

const inputFile = process.argv[2];

if (!inputFile) {
  console.error("Usage: node convert.js input.ttl");
  process.exit(1);
}

const input = fs.readFileSync(inputFile, "utf8");

const parser = new N3.Parser();
const triples = parser.parse(input);

const G = [];

for (const t of triples) {
  encodeTriple(G, t);
}

for (const edge of G) {
  console.log(edgeToYarsPG(edge));
}