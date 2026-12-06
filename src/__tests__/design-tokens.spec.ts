import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { darkTheme, lightTheme } from "@/plugins/vuetify";

const SRC_ROOT = resolve(__dirname, "..");
const UI_DIRS = ["views", "components", "layouts"];

function collectVueFiles(dir: string): string[] {
  const entries = readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectVueFiles(full));
    } else if (entry.name.endsWith(".vue")) {
      files.push(full);
    }
  }
  return files;
}

describe("design tokens guard", () => {
  it("keeps lightTheme and darkTheme color keys aligned", () => {
    const lightKeys = Object.keys(lightTheme.colors ?? {}).sort();
    const darkKeys = Object.keys(darkTheme.colors ?? {}).sort();
    expect(darkKeys).toEqual(lightKeys);
  });

  it("keeps lightTheme and darkTheme variable keys aligned", () => {
    const lightVarKeys = Object.keys(lightTheme.variables ?? {}).sort();
    const darkVarKeys = Object.keys(darkTheme.variables ?? {}).sort();
    expect(lightVarKeys.length).toBeGreaterThan(0);
    expect(darkVarKeys).toEqual(lightVarKeys);
  });

  it("keeps core semantic colors distinct within each theme", () => {
    const semanticKeys = ["primary", "accent", "info", "success", "warning", "error"] as const;
    for (const [name, theme] of [
      ["lightTheme", lightTheme],
      ["darkTheme", darkTheme],
    ] as const) {
      const values = semanticKeys.map((k) => String(theme.colors?.[k]).toLowerCase());
      expect(new Set(values).size, `${name} has duplicate semantic colors`).toBe(semanticKeys.length);
    }
  });

  it("forbids hardcoded hex/rgba colors and font-size in Vue UI files", () => {
    const vueFiles = UI_DIRS.flatMap((d) => collectVueFiles(join(SRC_ROOT, d)));
    const violations: string[] = [];

    for (const file of vueFiles) {
      const rel = relative(SRC_ROOT, file);
      const content = readFileSync(file, "utf-8");
      const lines = content.split("\n");
      lines.forEach((line, idx) => {
        if (/#[0-9a-fA-F]{3,8}\b/.test(line)) {
          violations.push(`${rel}:${idx + 1} hardcoded hex color`);
        }
        if (/\brgba?\s*\(/.test(line)) {
          violations.push(`${rel}:${idx + 1} hardcoded rgb/rgba color`);
        }
        if (/\bfont-size\s*:/.test(line)) {
          violations.push(`${rel}:${idx + 1} hardcoded font-size`);
        }
      });
    }

    expect(violations).toEqual([]);
  });
});
