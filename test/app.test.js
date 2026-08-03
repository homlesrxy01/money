const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

test("app defines required ledger categories and quick entry", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const js = fs.readFileSync("app.js", "utf8");
  for (const label of ["收入", "支出", "预算", "礼金"]) {
    assert.match(html + js, new RegExp(label));
  }
  assert.match(html, /quickExpenseButton/);
  assert.match(js, /localStorage/);
});
