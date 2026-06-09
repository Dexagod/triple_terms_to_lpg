const fs = require("fs");

const inputFile = process.argv[2];

if (!inputFile) {
  console.error("Usage: node yarspg-to-cypher.js graph.pg");
  process.exit(1);
}

const input = fs.readFileSync(inputFile, "utf8");

function q(value) {
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"');
}

function safeId(value) {
  return String(value)
    .replace(/^_:/, "bnode_")
    .replace(/[<>]/g, "")
    .replace(/[^A-Za-z0-9_]/g, "_");
}

function relType(predicate) {
  let p = predicate.replace(/^<|>$/g, "");
  let local = p.split(/[\/#]/).filter(Boolean).pop() || p;
  local = local.replace(/[^A-Za-z0-9_]/g, "_");

  if (/^[0-9]/.test(local)) {
    local = "REL_" + local;
  }

  return local.toUpperCase();
}

function parseNode(raw) {
  raw = raw.trim();

  // tripleterm node: {tripleterm_id: tt_0}
  const tt = raw.match(/^\{\s*tripleterm_id\s*:\s*"?([^"}\s]+)"?\s*\}$/);
  if (tt) {
    return {
      label: "TripleTerm",
      id: tt[1],
      rdf_value: `{tripleterm_id:${tt[1]}`,
      extraProps: {
        tripleterm_id: tt[1]
      }
    };
  }

  // IRI node: <alice>, <http://example.org/alice>
  if (raw.startsWith("<") && raw.endsWith(">")) {
    const iri = raw.slice(1, -1);
    return {
      label: "Resource",
      id: safeId(iri),
      rdf_value: raw,
      extraProps: {}
    };
  }

  // literal node: "hello"
  if (raw.startsWith('"') && raw.endsWith('"')) {
    const lit = raw.slice(1, -1);
    return {
      label: "Literal",
      id: "literal_" + safeId(lit),
      rdf_value: raw,
      extraProps: {}
    };
  }

  // blank/safe node id: bnode_n3_0
  return {
    label: "Resource",
    id: safeId(raw),
    rdf_value: raw,
    extraProps: {}
  };
}

function parseProperties(raw) {
  const props = {};

  if (!raw || !raw.trim()) {
    return props;
  }

  // supports: in:"tt_0", foo:"bar"
  const regex = /([A-Za-z_][A-Za-z0-9_]*)\s*:\s*"([^"]*)"/g;

  let m;
  while ((m = regex.exec(raw)) !== null) {
    props[m[1]] = m[2];
  }

  return props;
}

function parseEdge(line) {
  // subject--[predicate optionalProps]--object
  const m = line.match(/^(.*?)--\[(.*?)\]--(.*?)$/);

  if (!m) {
    throw new Error(`Cannot parse line: ${line}`);
  }

  const subjectRaw = m[1].trim();
  const predRaw = m[2].trim();
  const objectRaw = m[3].trim();

  // predicate part can be:
  // <knows>
  // <knows> {in:"tt_0"}
  const pm = predRaw.match(/^(<[^>]+>)(?:\s*\{(.*)\})?$/);

  if (!pm) {
    throw new Error(`Cannot parse predicate: ${predRaw}`);
  }

  const predicate = pm[1];
  const propText = pm[2] || "";

  return {
    subject: parseNode(subjectRaw),
    predicate,
    predicateProperties: parseProperties(propText),
    object: parseNode(objectRaw)
  };
}

function propsToCypher(props) {
  return Object.entries(props)
    .map(([k, v]) => `${k}: "${q(v)}"`)
    .join(", ");
}

function nodeMergeCypher(variable, node) {
  const props = {
    rdf_value: node.rdf_value,
    ...node.extraProps
  };

  const setProps = Object.entries(props)
    .map(([k, v]) => `${variable}.${k} = "${q(v)}"`)
    .join(", ");

  return `MERGE (${variable}:${node.label} {id: "${q(node.id)}"})
SET ${setProps}`;
}

function edgeToCypher(edge, index) {
  const sVar = `s${index}`;
  const oVar = `o${index}`;

  const predicateValue = edge.predicate.replace(/^<|>$/g, "");

  const relProps = {
    rdf_predicate: predicateValue,
    ...edge.predicateProperties
  };

  return `
${nodeMergeCypher(sVar, edge.subject)}
${nodeMergeCypher(oVar, edge.object)}
MERGE (${sVar})-[:${relType(edge.predicate)} {${propsToCypher(relProps)}}]->(${oVar});
`.trim();
}

// Optional constraints
console.log(`CREATE CONSTRAINT resource_id IF NOT EXISTS
FOR (n:Resource)
REQUIRE n.id IS UNIQUE;

CREATE CONSTRAINT literal_id IF NOT EXISTS
FOR (n:Literal)
REQUIRE n.id IS UNIQUE;

CREATE CONSTRAINT tripleterm_id IF NOT EXISTS
FOR (n:TripleTerm)
REQUIRE n.id IS UNIQUE;
`);

const lines = input
  .split(/\r?\n/)
  .map(l => l.trim())
  .filter(l => l && !l.startsWith("#"));

lines.forEach((line, i) => {
  const edge = parseEdge(line);
  console.log(edgeToCypher(edge, i));
  console.log();
});