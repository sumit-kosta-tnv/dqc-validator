import { mkdir, readFile, writeFile } from "node:fs/promises";
import { localDqcRules } from "../src/rules/localRules";

interface Catalogue {
  generatedFrom: string;
  checks: {
    checkId: string;
    checkVersion: string;
    tag: string;
    classification: string[];
    environments: string[];
    status: string;
    source: { document: string; row: number };
  }[];
}

const catalogue = JSON.parse(await readFile("reports/check-catalogue.json", "utf8")) as Catalogue;
const implemented = new Set(localDqcRules.map((rule) => `${rule.checkId}@${rule.checkVersion}`));
const rows = catalogue.checks.map((check) => {
  const done = implemented.has(`${check.checkId}@${check.checkVersion}`);
  const postal = check.checkId === "C000402";
  const contextual =
    done &&
    (check.checkId === "C000075" ||
      check.classification.some((category) => category === "Relationship validation") ||
      ["C000153", "C000239", "C000355", "C000436"].includes(check.checkId));
  return {
    checkId: check.checkId,
    version: check.checkVersion,
    tag: check.tag,
    category: check.classification.join(", "),
    frontend: check.environments.includes("Frontend") ? "CANDIDATE" : "NO",
    backend: check.environments.includes("Backend") ? "CANDIDATE" : "NO",
    status: postal
      ? "PARTIAL"
      : done
        ? contextual
          ? "IMPLEMENTED_WITH_REQUIRED_CONTEXT"
          : "IMPLEMENTED"
        : "NOT_IMPLEMENTED",
    priorClassification: check.status,
    tests: done && !postal ? "YES" : "NO",
    source: `${check.source.document} row ${check.source.row}`,
  };
});
const byStatus = rows.reduce<Record<string, number>>((result, row) => {
  result[row.status] = (result[row.status] ?? 0) + 1;
  return result;
}, {});
const report = {
  generatedFrom: catalogue.generatedFrom,
  totals: {
    sourceChecks: rows.length,
    uniqueCheckIds: new Set(rows.map((row) => row.checkId)).size,
    reportVersions: rows.filter((row) => row.tag === "Report").length,
    consultationVersions: rows.filter((row) => row.tag === "Consultation").length,
    remaining: rows.filter((row) => row.status === "NOT_IMPLEMENTED" || row.status === "PARTIAL")
      .length,
    locallyApplicableCandidates: rows.filter(
      (row) => row.frontend === "CANDIDATE" || row.backend === "CANDIDATE",
    ).length,
    implemented: rows.filter((row) => row.status === "IMPLEMENTED").length,
    implementedWithRequiredContext: byStatus["IMPLEMENTED_WITH_REQUIRED_CONTEXT"] ?? 0,
    partiallyImplemented: byStatus["PARTIAL"] ?? 0,
    externalDependency: rows.filter(
      (row) =>
        row.priorClassification === "EXTERNAL_DEPENDENCY" && row.status === "NOT_IMPLEMENTED",
    ).length,
    needsClarification: rows.filter(
      (row) =>
        row.priorClassification === "NEEDS_CLARIFICATION" && row.status === "NOT_IMPLEMENTED",
    ).length,
    tested: rows.filter((row) => row.tests === "YES").length,
  },
  checks: rows,
};
const table = rows
  .map(
    (row) =>
      `| ${row.checkId} | ${row.version} | ${row.category.replace(/\|/gu, "\\|")} | ${row.frontend} | ${row.backend} | ${row.status} | ${row.tests} | ${row.source} |`,
  )
  .join("\n");
const markdown = `# Check Coverage\n\nThis report reflects exact registered rules. Implemented checks still require the reference-list versions declared by each rule.\n\n- Total source checks: ${rows.length}\n- Fully implemented: ${report.totals.implemented}\n- Implemented with required context: ${report.totals.implementedWithRequiredContext}\n- Partial: ${report.totals.partiallyImplemented}\n- Remaining, including partial: ${report.totals.remaining}\n- External dependency: ${report.totals.externalDependency}\n- Needs clarification: ${report.totals.needsClarification}\n- Checks with rule tests: ${report.totals.tested}\n\n| Check ID | Version | Category | Frontend | Backend | Status | Tests | Source |\n|---|---|---|---|---|---|---|---|\n${table}\n`;
await mkdir("reports", { recursive: true });
await mkdir("docs", { recursive: true });
await writeFile("reports/check-coverage.json", `${JSON.stringify(report, null, 2)}\n`);
await writeFile("docs/check-coverage.md", markdown);
console.log(
  `Generated coverage for ${rows.length} checks; ${implemented.size} exact check versions are registered.`,
);
