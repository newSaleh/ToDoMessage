// Writes a fingerprint of the cached files into sw.js, so phones notice a new version.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const root = path.join(__dirname, "..");
const sw = path.join(root, "sw.js");

function versions() {
  const source = fs.readFileSync(sw, "utf8");
  const files = source.match(/const FILES = \[([\s\S]*?)\]/)[1].match(/"([^"]+)"/g).map((f) => f.slice(1, -1));
  const hash = crypto.createHash("sha256").update(source.replace(/const VERSION = "[^"]*"/, ""));
  files.forEach((f) => hash.update(fs.readFileSync(path.join(root, f === "./" ? "index.html" : f))));
  return { source, current: source.match(/const VERSION = "([^"]*)"/)[1], wanted: hash.digest("hex").slice(0, 10) };
}

if (require.main === module) {
  const { source, wanted } = versions();
  fs.writeFileSync(sw, source.replace(/const VERSION = "[^"]*"/, `const VERSION = "${wanted}"`));
  console.log(wanted);
}
module.exports = versions;
