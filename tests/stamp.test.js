const test = require("node:test");
const assert = require("node:assert");
test("sw.js carries the fingerprint of the current files (run: node tests/stamp.js)", () => {
  const { current, wanted } = require("./stamp.js")();
  assert.equal(current, wanted);
});
