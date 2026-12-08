import { mkdir, readFile, writeFile } from "node:fs/promises";

interface Catalogue {
  generatedFrom: string;
  checks: {
    checkId: string;
    checkVersion: string;
    classification: string[];
    environments: string[];
    status: string;
    source: { document: string; row: number };
  }[];
}

const catalogue = JSON.parse(await readFile("reports/check-catalogue.json", "utf8")) as Catalogue;
const rows = catalogue.checks.map((check) => ({
  checkId: check.checkId,
  version: check.checkVersion,
  category: check.classification.join(", "),
  frontend: check.environments.includes("Frontend") ? "CANDIDATE" : "NO",
  backend: check.environments.includes("Backend") ? "CANDIDATE" : "NO",
  status: check.status,
  tests: "NO",
  source: `${check.source.document} row ${check.source.row}`,
}));
const byStatus = rows.reduce<Record<string, number>>((result, row) => {
  result[row.status] = (result[row.status] ?? 0) + 1;
  return result;
}, {});
const report = {
  generatedFrom: catalogue.generatedFrom,
  totals: {
    sourceChecks: rows.length,
    locallyApplicableCandidates: rows.filter(
      (row) => row.frontend === "CANDIDATE" || row.backend === "CANDIDATE",
    ).length,
    implemented: 0,
    partiallyImplemented: 0,
    externalDependency: byStatus["EXTERNAL_DEPENDENCY"] ?? 0,
    needsClarification: byStatus["NEEDS_CLARIFICATION"] ?? 0,
    tested: 0,
  },
  checks: rows,
};
const table = rows
  .map(
    (row) =>
      `| ${row.checkId} | ${row.version} | ${row.category.replace(/\|/gu, "\\|")} | ${row.frontend} | ${row.backend} | ${row.status} | ${row.tests} | ${row.source} |`,
  )
  .join("\n");
const markdown = `# Check Coverage\n\nThis report is generated from the source catalogue and implementation metadata. Phase 1 implements the engine but no individual DQC check. Therefore no check is reported as implemented or tested.\n\n- Total source checks: ${rows.length}\n- Implemented: 0\n- Partially implemented: 0\n- External dependency: ${report.totals.externalDependency}\n- Needs clarification: ${report.totals.needsClarification}\n- Checks with rule tests: 0\n\n| Check ID | Version | Category | Frontend | Backend | Status | Tests | Source |\n|---|---|---|---|---|---|---|---|\n${table}\n`;
await mkdir("reports", { recursive: true });
await mkdir("docs", { recursive: true });
await writeFile("reports/check-coverage.json", `${JSON.stringify(report, null, 2)}\n`);
await writeFile("docs/check-coverage.md", markdown);
console.log(`Generated coverage for ${rows.length} checks; 0 are implemented in Phase 1.`);
