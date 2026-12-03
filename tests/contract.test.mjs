import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const read = (p) => readFileSync(join(root, p), "utf8");

const SEMANTIC_TOKENS = [
  "--lg-surface", "--lg-tint", "--lg-rim", "--lg-frost",
  "--lg-bezel-width", "--lg-edge-width", "--lg-dispersion",
];
const CSS_CLASSES = ["glass--clear", "glass--regular", "glass--strong", "lg-dialog", "lg-drawn"];

test("tokens.css declares the semantic optical tokens", () => {
  const tokens = read("assets/tokens.css");
  for (const t of SEMANTIC_TOKENS) {
    assert.ok(tokens.includes(t + ":"), "tokens.css missing " + t);
  }
});

test("components.css declares the glass class contract", () => {
  const css = read("assets/components.css");
  for (const c of CSS_CLASSES) {
    assert.ok(css.includes("." + c), "components.css missing ." + c);
  }
  assert.ok(css.includes("data-lg-refraction"), "components.css missing data-lg-refraction hook");
});

test("ui.tsx uses data-lg-variant and never forbidden data-lg-glass/data-lg-backdrop", () => {
  const ui = read("assets/ui.tsx");
  assert.ok(ui.includes("data-lg-variant"), "ui.tsx should expose data-lg-variant");
  assert.equal(ui.includes("data-lg-glass"), false, "ui.tsx must not use data-lg-glass");
  assert.equal(ui.includes("data-lg-backdrop"), false, "ui.tsx must not use data-lg-backdrop");
});

test("SKILL.md relative links all resolve to existing files", () => {
  const skill = read("SKILL.md");
  const linkRe = /\[[^\]]+\]\(([^)]+)\)/g;
  const missing = [];
  let checked = 0;
  let m;
  while ((m = linkRe.exec(skill)) !== null) {
    let target = m[1].trim();
    target = target.split("#")[0].split("?")[0];
    if (!target) continue;
    if (target.startsWith("http") || target.startsWith("mailto:") || target.startsWith("#")) continue;
    checked += 1;
    if (!existsSync(join(root, target))) missing.push(target);
  }
  assert.ok(checked >= 5, "expected multiple relative links in SKILL.md, found " + checked);
  assert.equal(missing.length, 0, "missing SKILL.md links: " + missing.join(", "));
});

test("evals/evals.json has at least 6 complete evals", () => {
  const data = JSON.parse(read("evals/evals.json"));
  assert.ok(Array.isArray(data.evals), "evals.evals must be an array");
  assert.ok(data.evals.length >= 6, "expected >= 6 evals, found " + data.evals.length);
  for (const e of data.evals) {
    for (const f of ["id", "name", "prompt", "expected_output"]) {
      assert.equal(typeof e[f], "string", (e.id || "?") + " missing string field " + f);
      assert.ok(e[f].length > 0, (e.id || "?") + " empty field " + f);
    }
    assert.ok(Array.isArray(e.expectations) && e.expectations.length > 0, (e.id || "?") + " needs non-empty expectations[]");
    for (const x of e.expectations) assert.equal(typeof x, "string", (e.id || "?") + " expectation not string");
  }
});
