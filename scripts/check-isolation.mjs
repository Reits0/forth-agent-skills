#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const forbidden = "touch" + "drop";
const re = new RegExp(forbidden, "i");
const hits = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(root, full);
    if (re.test(entry.name)) {
      hits.push(`filename: ${rel}`);
    }
    if (entry.isDirectory()) {
      walk(full);
    } else {
      const ext = path.extname(entry.name).toLowerCase();
      if ([".png", ".jpg", ".jpeg", ".webp", ".gif", ".ico", ".pdf"].includes(ext)) continue;
      const text = fs.readFileSync(full, "utf8");
      const lines = text.split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (re.test(line)) {
          hits.push(`${rel}:${idx + 1}: ${line.trim().slice(0, 120)}`);
        }
      });
    }
  }
}

walk(root);
if (hits.length > 0) {
  console.error(`Brand isolation check FAILED (${hits.length} forbidden matches):`);
  for (const h of hits) console.error("  " + h);
  process.exit(1);
}
console.log("PASS: forth-agent-skills brand isolation clean (0 forbidden references).");
