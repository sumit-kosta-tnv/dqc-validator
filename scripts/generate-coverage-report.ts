import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { entitySubmissionRuleRegistry, localDqcRules } from "../src/rules/localRules";

// This report counts only evidence that can be checked:
// - Executable: an exact check version has a rule in `localDqcRules`.
// - Frontend / Backend: the exact check version is in `entitySubmissionRuleRegistry`, the only
//   registry the frontend and backend import today (see docs/dqc-implementation-audit.md).
// - Tested: a test file names the check ID and the exact version (static evidence, see `isTested`).
// - Dependencies: what the rule declares, otherwise the catalogue's keyword hints (marked "hint").

interface Catalogue {
  generatedFrom: string;
  checks: {
    checkId: string;
    checkVersion: string;
    tag: string;
    classification: string[];
    dependencies: string[];
    status: string;
    source: { document: string; row: number };
  }[];
}

async function testSources(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return testSources(full);
      return entry.name.endsWith(".test.ts") ? [await readFile(full, "utf8")] : [];
    }),
  );
  return nested.flat();
}

const catalogue = JSON.parse(await readFile("reports/check-catalogue.json", "utf8")) as Catalogue;
const tests = await testSources("tests");
const rulesByIdentity = new Map(localDqcRules.map((rule) => [rule.ruleId, rule]));
const integrated = new Set(entitySubmissionRuleRegistry.rules.map((rule) => rule.ruleId));

// A check version counts as tested when one test file names both the check ID (in full, or as the
// short number used by the table-driven tests in tests/unit/localRules.test.ts) and the exact version.
function isTested(checkId: string, version: string): boolean {
  const shortId = `"${checkId.replace(/^C0*/u, "")}"`;
  return tests.some(
    (source) =>
      (source.includes(checkId) || source.includes(shortId)) && source.includes(`"${version}"`),
  );
}

const rows = catalogue.checks.map((check) => {
  const identity = `${check.checkId}@${check.checkVersion}`;
  const rule = rulesByIdentity.get(identity);
  const declared = rule
    ? [
        ...(rule.requiredReferenceLists ?? []).map((name) => {
          const version = rule.requiredReferenceListVersions?.[name];
          return version ? `${name} v${version}` : `${name} (any version)`;
        }),
        ...(rule.requiredExternalContext ?? []).map((name) => `context: ${name}`),
      ]
    : [];
  const hints = check.dependencies.map((name) => `hint: ${name}`);
  const contextDependent = check.dependencies.some((name) =>
    ["Trusted published record", "Trusted historical records"].includes(name),
  );
  const external = check.dependencies.includes("External or authoritative data");
  const executable = rule !== undefined;
  return {
    checkId: check.checkId,
    version: check.checkVersion,
    tag: check.tag,
    executable,
    frontend: integrated.has(identity),
    backend: integrated.has(identity),
    tested: executable && isTested(check.checkId, check.checkVersion),
    dependencies: declared.length ? declared : hints,
    contextDependent,
    external,
    status: executable ? "EXECUTABLE" : `NOT_IMPLEMENTED (${check.status})`,
    source: `${check.source.document} row ${check.source.row}`,
  };
});

const count = (predicate: (row: (typeof rows)[number]) => boolean) => rows.filter(predicate).length;
const executable = count((row) => row.executable);
const report = {
  generatedFrom: catalogue.generatedFrom,
  method:
    "Executable = exact rule in localDqcRules. Frontend/Backend = exact rule in entitySubmissionRuleRegistry. Tested = a test file names the check ID and exact version. Context and external counts use the catalogue keyword hints.",
  totals: {
    sourceChecks: rows.length,
    uniqueCheckIds: new Set(rows.map((row) => row.checkId)).size,
    reportVersions: count((row) => row.tag === "Report"),
    consultationVersions: count((row) => row.tag === "Consultation"),
    executable,
    executableReport: count((row) => row.executable && row.tag === "Report"),
    executableConsultation: count((row) => row.executable && row.tag === "Consultation"),
    tested: count((row) => row.tested),
    frontendIntegrated: count((row) => row.frontend),
    backendIntegrated: count((row) => row.backend),
    contextDependentHint: count((row) => row.contextDependent),
    externalDependencyHint: count((row) => row.external),
    missing: count((row) => !row.executable),
    executableCoveragePercent: Number(((executable / rows.length) * 100).toFixed(1)),
  },
  checks: rows,
};

const yesNo = (value: boolean) => (value ? "YES" : "NO");
const table = rows
  .map(
    (row) =>
      `| ${row.checkId} | ${row.version} | ${row.tag} | ${yesNo(row.executable)} | ${yesNo(row.frontend)} | ${yesNo(row.backend)} | ${yesNo(row.tested)} | ${row.dependencies.join("; ").replace(/\|/gu, "\\|") || "none"} | ${row.status} |`,
  )
  .join("\n");
const t = report.totals;
const markdown = `# Check Coverage

Generated by \`npm run coverage:checks\` from ${catalogue.generatedFrom}. ${report.method}

An executable rule may still need trusted context or reference lists. When they are missing, the rule
returns NOT_EVALUATED and the result is incomplete. It never passes.

- Workbook check versions: ${t.sourceChecks} (${t.uniqueCheckIds} unique Check IDs; ${t.reportVersions} Report, ${t.consultationVersions} Consultation)
- Executable: ${t.executable} (${t.executableReport} Report, ${t.executableConsultation} Consultation), ${t.executableCoveragePercent}% of all check versions
- Tested: ${t.tested}
- Used by the frontend form: ${t.frontendIntegrated}; used by the backend submission check: ${t.backendIntegrated}
- Context-dependent (hint): ${t.contextDependentHint}; external data (hint): ${t.externalDependencyHint}
- Missing: ${t.missing}

| Check ID | Version | Tag | Executable | Frontend | Backend | Tested | Dependencies | Status |
|---|---|---|---|---|---|---|---|---|
${table}
`;
await mkdir("reports", { recursive: true });
await mkdir("docs", { recursive: true });
await writeFile("reports/check-coverage.json", `${JSON.stringify(report, null, 2)}\n`);
await writeFile("docs/check-coverage.md", markdown);
console.log(
  `Generated coverage for ${rows.length} check versions; ${executable} executable, ${t.tested} tested.`,
);
