const test = require("node:test");
const assert = require("node:assert");
const { parse, build, prefix } = require("../message.js");

const SAMPLE = `*To Do: 29/DEC/2026:*

1. In the return software, when a customer gives them his phone number. Can we make a separate column for each (Mada, Visa & Tamara).
2. Inventory App recosting messages; copying models from recosting messages is not possible. Also when posting or tagging a document, they cannot find it any more. (Same behavior for all showrooms)
3. Fixing the return problem with 707
4. Renaming the button (Process) to (طباعة) in the menu “Failed Tamara invoices” coming from pressing ctrl+u in POS
5. Developing Return Software for Offline use.
6. Adding a feature for the Return software to be able to update all devices at once, same as POS cashier.

___________________________
*On Hold:*

* Node and Monitor Problem on 711`;

const round = (text, extra) => { const p = parse(text); return build({ date: "2026-12-29", ...p, ...extra }); };
const titles = (p) => p.sections.map((s) => s.title);
const texts = (p, i = 0) => p.sections[i].items.map((x) => x.text);

test("the real daily message survives byte for byte", () => {
  const p = parse(SAMPLE);
  assert.equal(p.date, "2026-12-29");
  assert.deepEqual(titles(p), ["To Do", "On Hold"]);
  assert.deepEqual(p.sections.map((s) => [s.style, s.items.length]), [["numbers", 6], ["stars", 1]]);
  assert.equal(round(SAMPLE), SAMPLE);
});

test("list markers as WhatsApp puts them on the clipboard", () => {
  const p = parse(SAMPLE.replace(/^(\d\.) /gm, "$1\u2060 \u2060").replace("* Node", "•\u2060  \u2060Node").replace(/\n/g, "\r\n"));
  assert.equal(build({ date: p.date, ...p }), SAMPLE);
});

test("chat metadata in front of the message is removed", () => {
  assert.equal(round("\u200E[29/12/2026, 10:03:22 AM] Saleh: " + SAMPLE), SAMPLE);
  assert.equal(round("29/12/2026, 10:03 - Saleh: " + SAMPLE), SAMPLE);
});

test("headers are recognised without their stars", () => {
  assert.equal(round(SAMPLE.replace("*To Do: 29/DEC/2026:*", "To Do: 29/DEC/2026:").replace("*On Hold:*", "On Hold:")), SAMPLE);
});

test("wrapped lines, mixed markers and nested lists are kept", () => {
  const p = parse("*To Do:*\n\n1. first\nsecond line\n2. b\n  - nested\n* star\n\nThanks");
  assert.deepEqual(texts(p), ["first\nsecond line", "b\n- nested", "star\n\nThanks"]);
});

test("a bullet that ends in bold is a task, not a header", () => {
  const p = parse("*On Hold:*\n\n* Node *711*\n* other\n*1. bold task*");
  assert.deepEqual(titles(p), ["On Hold"]);
  assert.equal(p.sections[0].items.length, 3);
});

test("greeting and closing survive", () => {
  const msg = "Good morning team\n\n" + SAMPLE + "\n\n___________________________\nThanks all\nSaleh";
  const p = parse(msg);
  assert.equal(p.intro, "Good morning team");
  assert.equal(p.sections[2].style, "none");
  assert.equal(round(msg), msg);
});

test("VERY IMPORTANT is a flag only when it is a label", () => {
  const msg = "*To Do: 29/DEC/2026:*\n\n1. *VERY IMPORTANT*: a\n2. Very important customers call";
  const p = parse(msg);
  assert.deepEqual(p.sections[0].items, [{ text: "a", important: true }, { text: "Very important customers call", important: false }]);
  assert.equal(round(msg), msg);
});

test("dates in other formats; impossible dates ignored", () => {
  for (const d of ["29-Dec-2026", "29 December 2026", "29/12/2026", "٢٩/١٢/٢٠٢٦"]) {
    const p = parse(`*To Do: ${d}:*\n1. a`);
    assert.equal(p.date, "2026-12-29", d);
    assert.deepEqual(titles(p), ["To Do"], d);
  }
  assert.equal(parse("*To Do: 31/02/2026:*\n1. a").date, null);
});

test("Arabic lists", () => {
  const p = parse("*المهام: 29/12/2026:*\n\n١. إصلاح الطابعة\n٢. تحديث الكاشير");
  assert.deepEqual(texts(p), ["إصلاح الطابعة", "تحديث الكاشير"]);
});

test("numbers inside a task are not list markers", () => {
  assert.deepEqual(texts(parse("*To Do:*\n1. a\n3.5 update\n707 is down")), ["a\n3.5 update\n707 is down"]);
});

test("text with no structure becomes tasks and is reported as unstructured", () => {
  const p = parse("fix printer\ncall 707");
  assert.equal(p.structured, false);
  assert.deepEqual(texts(p), ["fix printer", "call 707"]);
  assert.deepEqual(parse("  \n").sections, []);
});

test("letters keep their blank lines and go past Z", () => {
  const msg = "*To Do: 29/DEC/2026:*\n\nA) x\n\nB) y";
  assert.equal(round(msg), msg);
  assert.equal(prefix("letters", 25) + prefix("letters", 26), "Z) AA) ");
});

test("emoji sequences are not broken", () => {
  assert.deepEqual(texts(parse("*To Do:*\n1. 👨‍💻 dev")), ["👨‍💻 dev"]);
});

test("done tasks leave the list, or go under Done and read back", () => {
  const p = parse(SAMPLE);
  p.sections[0].items[2].done = true;
  const without = build({ ...p });
  assert.ok(!without.includes("707") && without.includes("3. Renaming"));
  const withDone = build({ ...p, includeDone: true });
  assert.ok(withDone.endsWith("*Done:*\n\n✅ Fixing the return problem with 707"));
  const back = parse(withDone).sections[2];
  assert.ok(back.done);
  assert.deepEqual(back.items.map((i) => i.text), ["Fixing the return problem with 707"]);
});

test("empty sections are left out, the dated one stays", () => {
  assert.equal(build({ date: "2026-12-29", sections: [{ title: "To Do", items: [] }, { title: "On Hold", items: [] }] }), "*To Do: 29/DEC/2026:*");
});
