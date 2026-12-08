import ExcelJS from "exceljs";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const REQUIRED_COLUMNS = [
  "check_id",
  "version",
  "tag",
  "criterion",
  "check_category",
  "condition",
  "expected_check_results",
  "cdf_fields",
] as const;
const DEFAULT_WORKBOOK = "references/2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx";

type CellValue = ExcelJS.CellValue;
type Status = "PENDING" | "EXTERNAL_DEPENDENCY" | "GLEIF_ONLY" | "NEEDS_CLARIFICATION";

interface ExtractedCheck {
  checkId: string;
  checkVersion: string;
  tag: string;
  criterion: string;
  subjectAreas: string[];
  category: string;
  context: string;
  maturityLevel: string;
  intention: string;
  precondition: string;
  condition: string;
  expectedCheckResults: string;
  cdfFields: string[];
  rationale: string;
  relatedChecks: string[];
  source: { document: string; sheet: string; row: number };
  classification: string[];
  applicability: string;
  dependencies: string[];
  environments: string[];
  feasibility: string;
  status: Status;
  reason: string;
}

function text(value: CellValue): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "object") {
    if ("formula" in value)
      throw new Error("Formula cells are not accepted in the check specification.");
    if ("richText" in value)
      return value.richText
        .map((part) => part.text)
        .join("")
        .trim();
    if ("text" in value) return String(value.text).trim();
  }
  return String(value).trim();
}

function parts(value: string): string[] {
  return value
    .split(/[\n;,]+/u)
    .map((item) => item.trim())
    .filter(Boolean);
}

type Classification = Pick<
  ExtractedCheck,
  | "classification"
  | "applicability"
  | "dependencies"
  | "environments"
  | "feasibility"
  | "status"
  | "reason"
>;

function classify(values: Record<string, string>): Classification {
  const corpus = Object.values(values).join(" ").toLowerCase();
  const classes = new Set<string>();
  const dependencies = new Set<string>();
  if (/duplicate|duplicat/u.test(corpus)) classes.add("Duplicate detection");
  if (/relationship|parent|child|fund|branch|successor|predecessor/u.test(corpus))
    classes.add("Relationship validation");
  if (/date|time|renewal|registration period/u.test(corpus)) classes.add("Date validation");
  if (
    /reference list|registration authority|legal form|country|region|placeholder|postal/u.test(
      corpus,
    )
  ) {
    classes.add("Reference-list validation");
    dependencies.add("Versioned GLEIF reference data");
  }
  if (/history|historical|previous/u.test(corpus)) {
    classes.add("Historical-data validation");
    dependencies.add("Trusted historical records");
  }
  if (/published|golden copy|gleif data|lei record/u.test(corpus)) {
    classes.add("Published-record validation");
    dependencies.add("Trusted published record");
  }
  if (/external|web site|website|registry|official source|corrobor/u.test(corpus)) {
    classes.add("External-data validation");
    dependencies.add("External or authoritative data");
  }
  if (/workflow|registration status|entity status|transfer|renewal/u.test(corpus))
    classes.add("Workflow-specific validation");
  if (/cdf|xml|header|file content|record count/u.test(corpus))
    classes.add("CDF structural validation");
  if (/manual|consult|evidence|investigat|review/u.test(corpus)) classes.add("Manual review");
  if (
    / and | or |equal|correspond|different|same as|combination/u.test(
      (values["condition"] ?? "").toLowerCase(),
    )
  )
    classes.add("Cross-field validation");
  if (parts(values["cdf_fields"] ?? "").length <= 1 && !classes.has("Duplicate detection"))
    classes.add("Field-level validation");
  if (classes.size === 0) classes.add("Unsupported or unclear");

  const external = dependencies.size > 0 || classes.has("Duplicate detection");
  const gleifOnly =
    classes.has("CDF structural validation") && /file|header|record count/u.test(corpus);
  const unclear = !values["condition"] && !values["precondition"];
  const status: Status = unclear
    ? "NEEDS_CLARIFICATION"
    : gleifOnly
      ? "GLEIF_ONLY"
      : external
        ? "EXTERNAL_DEPENDENCY"
        : "PENDING";
  const environments = gleifOnly || external ? ["Backend"] : ["Frontend", "Backend"];
  const reason =
    status === "PENDING"
      ? "Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1."
      : status === "EXTERNAL_DEPENDENCY"
        ? "Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend."
        : status === "GLEIF_ONLY"
          ? "Requires GLEIF/CDF processing context outside ordinary form validation."
          : "The available specification does not provide enough executable detail; clarification is required.";
  return {
    classification: [...classes],
    applicability:
      values["context"] ||
      "Applicability must be derived from the documented precondition and consuming workflow policy.",
    dependencies: [...dependencies],
    environments,
    feasibility:
      status === "PENDING"
        ? "Feasible after rule review and tests"
        : status === "NEEDS_CLARIFICATION"
          ? "Blocked pending clarification"
          : "Feasible only with the stated dependency/context",
    status,
    reason,
  };
}

async function extract(workbookPath: string): Promise<ExtractedCheck[]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(workbookPath, { ignoreNodes: ["dataValidations", "extLst"] });
  const sheet = workbook.getWorksheet("Check Specification");
  if (!sheet) throw new Error("Worksheet 'Check Specification' is missing.");
  let headerRow: ExcelJS.Row | undefined;
  sheet.eachRow((row) => {
    const normalized =
      row.values instanceof Array
        ? row.values.map((value) => text(value as CellValue).toLowerCase())
        : [];
    if (normalized.includes("check_id") && normalized.includes("condition")) headerRow = row;
  });
  if (!headerRow) throw new Error("Could not locate the check specification header row.");
  const columns = new Map<string, number>();
  headerRow.eachCell((cell, column) => columns.set(text(cell.value).toLowerCase(), column));
  const missing = REQUIRED_COLUMNS.filter((name) => !columns.has(name));
  if (missing.length) throw new Error(`Missing required workbook columns: ${missing.join(", ")}`);
  const valueAt = (row: ExcelJS.Row, name: string): string =>
    text(row.getCell(columns.get(name) ?? 0).value);
  const checks: ExtractedCheck[] = [];
  for (let rowNumber = headerRow.number + 1; rowNumber <= sheet.rowCount; rowNumber += 1) {
    const row = sheet.getRow(rowNumber);
    const checkId = valueAt(row, "check_id");
    if (!checkId) continue;
    const raw = Object.fromEntries([...columns].map(([name]) => [name, valueAt(row, name)]));
    const checkVersion = raw["version"] ?? "";
    if (!/^C\d{6}$/u.test(checkId) || !checkVersion)
      throw new Error(`Invalid check identity at workbook row ${rowNumber}.`);
    checks.push({
      checkId,
      checkVersion,
      tag: raw["tag"] ?? "",
      criterion: raw["criterion"] ?? "",
      subjectAreas: parts(raw["bunnies"] ?? ""),
      category: raw["check_category"] ?? "",
      context: raw["context"] ?? "",
      maturityLevel: raw["maturity_level"] ?? "",
      intention: raw["intention"] ?? "",
      precondition: raw["precondition"] ?? "",
      condition: raw["condition"] ?? "",
      expectedCheckResults: raw["expected_check_results"] ?? "",
      cdfFields: parts(raw["cdf_fields"] ?? ""),
      rationale: raw["check_rationale"] ?? "",
      relatedChecks: parts(raw["related_checks"] ?? ""),
      source: { document: path.basename(workbookPath), sheet: sheet.name, row: rowNumber },
      ...classify(raw),
    });
  }
  const identities = new Set<string>();
  for (const check of checks) {
    const identity = `${check.checkId}@${check.checkVersion}`;
    if (identities.has(identity)) throw new Error(`Duplicate check identity: ${identity}`);
    identities.add(identity);
  }
  return checks;
}

function escape(value: string): string {
  return value.replace(/\|/gu, "\\|").replace(/\r?\n/gu, "<br>");
}

function report(checks: readonly ExtractedCheck[]): string {
  const counts = (field: "tag" | "maturityLevel" | "category" | "status") =>
    Object.entries(
      checks.reduce<Record<string, number>>((result, check) => {
        const key = check[field] || "(blank)";
        result[key] = (result[key] ?? 0) + 1;
        return result;
      }, {}),
    ).sort(([a], [b]) => a.localeCompare(b));
  const summary = (field: "tag" | "maturityLevel" | "category" | "status") =>
    counts(field)
      .map(([key, count]) => `- ${key}: ${count}`)
      .join("\n");
  const sections = checks
    .map(
      (check) =>
        `## ${check.checkId} ${check.checkVersion}\n\n| Property | Value |\n|---|---|\n| Source | ${escape(check.source.document)}, sheet ${escape(check.source.sheet)}, workbook row ${check.source.row} |\n| Tag | ${escape(check.tag)} |\n| Criterion | ${escape(check.criterion)} |\n| Subject area | ${escape(check.subjectAreas.join(", ")) || "Not supplied"} |\n| Workbook category | ${escape(check.category)} |\n| Context | ${escape(check.context) || "Not supplied"} |\n| Maturity | ${escape(check.maturityLevel)} |\n| Related fields | ${escape(check.cdfFields.join(", ")) || "Not supplied"} |\n| Related checks | ${escape(check.relatedChecks.join(", ")) || "None supplied"} |\n| Classification | ${escape(check.classification.join(", "))} |\n| Applicability | ${escape(check.applicability)} |\n| Dependencies | ${escape(check.dependencies.join(", ")) || "No dependency identified by automated triage"} |\n| Environments | ${check.environments.join(", ")} |\n| Feasibility | ${escape(check.feasibility)} |\n| Status | ${check.status} |\n| Reason | ${escape(check.reason)} |\n\n**Intention**\n\n${check.intention || "Not supplied."}\n\n**Precondition**\n\n${check.precondition || "Not supplied."}\n\n**Condition**\n\n${check.condition || "Not supplied."}\n\n**Expected results**\n\n${check.expectedCheckResults || "Not supplied."}\n\n**Rationale**\n\n${check.rationale || "Not supplied."}`,
    )
    .join("\n\n");
  return `# GLEIF DQC 3.6 Check Analysis\n\nGenerated from the unmodified v1.16 workbook. This report is analysis, not executable validation logic. Spreadsheet conditions were read as text and were never executed. Automated classification is an implementation triage that requires human approval before Phase 2.\n\n## Source decision and conflicts\n\n- The authoritative check catalogue for this package is \`2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx\`, containing ${checks.length} unique check/version rows.\n- \`DQC-v3.6-Requirements-v0.9.2-2026-12-01.pdf\` and \`DQC-v3.6-Implementation-Guidance-v0.9.1.pdf\` are newer draft policy documents, but both describe Rulesetting v1.13 with 257 checks. They do not match the supplied v1.16 catalogue.\n- The PDFs are used for local policy and architecture guidance. They do not override v1.16 check identities or conditions.\n- No standalone DQC 3.5 workbook, ISO country/region list, Registration Authority list, Entity Legal Form list, sample application payloads, or sample GLEIF Pre-Check responses were supplied in this package. Several versioned lists are embedded in the v1.16 workbook.\n- Some embedded reference-list versions are newer than those cited by the v1.13-based PDFs. Consumers must supply and identify the active list snapshot explicitly.\n\n## Counts\n\n### Tag\n\n${summary("tag")}\n\n### Maturity\n\n${summary("maturityLevel")}\n\n### Workbook category\n\n${summary("category")}\n\n### Phase 1 status\n\n${summary("status")}\n\n## Classification limits\n\nClassification is conservative and keyword-assisted. It does not translate spreadsheet prose into code. No check is marked implemented because Phase 1 contains no individual DQC rules and therefore no per-rule automated tests. Checks requiring trusted records, reference data, repository-wide comparison, or external corroboration are not suitable as browser-only security controls.\n\n${sections}\n`;
}

async function main(): Promise<void> {
  const workbookPaths = process.argv.slice(2).length ? process.argv.slice(2) : [DEFAULT_WORKBOOK];
  const available = await readdir("references");
  const discovered = available.filter((name) => /Rulesetting.*\.xlsx$/iu.test(name));
  const checks = await extract(workbookPaths[0] ?? DEFAULT_WORKBOOK);
  await mkdir("docs", { recursive: true });
  await mkdir("reports", { recursive: true });
  await writeFile(
    "reports/check-catalogue.json",
    `${JSON.stringify({ generatedFrom: workbookPaths[0], comparedWorkbooks: workbookPaths.slice(1), discoveredWorkbooks: discovered, checks }, null, 2)}\n`,
  );
  await writeFile("docs/check-analysis.md", report(checks));
  console.log(`Analysed ${checks.length} checks from ${workbookPaths[0]}.`);
}

await main();
