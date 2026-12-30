const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const json = (p) => JSON.parse(read(p));
const run = (file, input, $) => new Function('$input', '$', read(file))(input, $)[0].json;
const wrap = (data) => ({ first: () => ({ json: data }) });

const validate = (body) => run('src/validate-invoice.js', wrap({ body }));
const decide = (body, output) => {
  const checked = validate(body);
  return run('src/parse-decision.js', wrap({ output }), () => wrap(checked));
};
const sample = (name) => json(`samples/${name}-invoice.json`);
const yes = '{"decision":"approved","reason":"ok"}';

test('valid invoice is approved', () => {
  assert.strictEqual(decide(sample('valid'), yes).decision, 'approved');
});
test('wrong total is rejected even if the AI approves', () => {
  assert.strictEqual(decide(sample('wrong-total'), yes).decision, 'rejected');
});
test('unknown vendor is rejected', () => {
  assert.strictEqual(decide(sample('unknown-vendor'), yes).decision, 'rejected');
});
test('empty request is rejected', () => {
  assert.strictEqual(decide({}, yes).decision, 'rejected');
});
test('unreadable AI reply is rejected', () => {
  assert.strictEqual(decide(sample('valid'), 'not json').decision, 'rejected');
});
test('AI rejection is respected', () => {
  assert.strictEqual(decide(sample('valid'), '{"decision":"rejected"}').decision, 'rejected');
});
test('workflow JSON uses the same code as src', () => {
  const nodes = json('workflow/vendor-invoice-posting.n8n.json').nodes;
  const code = (name) => nodes.find((n) => n.name === name).parameters.jsCode.trim();
  assert.strictEqual(code('Invoice Validation and Extraction Agent'), read('src/validate-invoice.js').trim());
  assert.strictEqual(code('Code - Parse Orchestrator Decision'), read('src/parse-decision.js').trim());
});
