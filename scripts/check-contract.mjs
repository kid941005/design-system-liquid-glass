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

const failures = [];
const ensure = (cond, msg) => { if (!cond) throw new Error(msg); };
const check = (name, fn) => {
  try {
    fn();
    console.log("PASS  " + name);
  } catch (err) {
    failures.push(name);
    console.log("FAIL  " + name + " -> " + (err && err.message ? err.message : String(err)));
  }
};

check("tokens.css semantic tokens", () => {
  const t = read("assets/tokens.css");
  for (const k of SEMANTIC_TOKENS) ensure(t.includes(k + ":"), "missing " + k);
});

check("components.css class contract", () => {
  const c = read("assets/components.css");
  for (const k of CSS_CLASSES) ensure(c.includes("." + k), "missing ." + k);
  ensure(c.includes("data-lg-refraction"), "missing data-lg-refraction");
});

check("ui.tsx attribute contract", () => {
  const u = read("assets/ui.tsx");
  ensure(u.includes("data-lg-variant"), "missing data-lg-variant");
  ensure(!u.includes("data-lg-glass"), "forbidden data-lg-glass present");
  ensure(!u.includes("data-lg-backdrop"), "forbidden data-lg-backdrop present");
});

check("SKILL.md relative links resolve", () => {
  const s = read("SKILL.md");
  const re = /\[[^\]]+\]\(([^)]+)\)/g;
  const missing = [];
  let m;
  while ((m = re.exec(s)) !== null) {
    const tgt = m[1].trim().split("#")[0].split("?")[0];
    if (!tgt) continue;
    if (tgt.startsWith("http") || tgt.startsWith("mailto:") || tgt.startsWith("#")) continue;
    if (!existsSync(join(root, tgt))) missing.push(tgt);
  }
  ensure(missing.length === 0, "missing links: " + missing.join(", "));
});

check("evals/evals.json complete", () => {
  const d = JSON.parse(read("evals/evals.json"));
  ensure(Array.isArray(d.evals) && d.evals.length >= 6, "need >= 6 evals");
  for (const e of d.evals) {
    for (const f of ["id", "name", "prompt", "expected_output"]) {
      ensure(typeof e[f] === "string" && e[f].length > 0, (e.id || "?") + " bad field " + f);
    }
    ensure(Array.isArray(e.expectations) && e.expectations.length > 0, (e.id || "?") + " expectations");
  }
});

if (failures.length) {
  console.error("\n" + failures.length + " contract check(s) failed.");
  process.exit(1);
}
console.log("\nAll contract checks passed.");
