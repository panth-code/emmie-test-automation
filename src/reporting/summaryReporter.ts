/**
 * Summary reporter.
 *
 * Writes a Markdown overview of the run (by default `reports/summary.md`):
 * overall result and duration, totals, a per-project table, the slowest
 * tests and every failure with the first line of its error. It is meant to
 * be read in a pull request or pipeline log without opening the HTML report.
 */
import fs from "node:fs";
import path from "node:path";

import type { FullConfig, FullResult, Reporter, Suite, TestCase } from "@playwright/test/reporter";

export interface SummaryReporterOptions {
    /** Path of the Markdown file, relative to the project root. */
    outputFile?: string;
    /** How many tests to list in the "Slowest tests" table. */
    slowestCount?: number;
}

type Outcome = ReturnType<TestCase["outcome"]>;

interface TestRecord {
    title: string;
    file: string;
    project: string;
    outcome: Outcome;
    durationMs: number;
    firstErrorLine: string;
}

interface Totals {
    total: number;
    passed: number;
    failed: number;
    flaky: number;
    skipped: number;
    durationMs: number;
}

// eslint-disable-next-line no-control-regex -- strips terminal colour codes from error messages
const ansiCodes = /\u001b\[[0-9;]*m/g;

function emptyTotals(): Totals {
    return { total: 0, passed: 0, failed: 0, flaky: 0, skipped: 0, durationMs: 0 };
}

function addToTotals(totals: Totals, record: TestRecord): void {
    totals.total += 1;
    totals.durationMs += record.durationMs;
    if (record.outcome === "expected") {
        totals.passed += 1;
    } else if (record.outcome === "unexpected") {
        totals.failed += 1;
    } else if (record.outcome === "flaky") {
        totals.flaky += 1;
    } else {
        totals.skipped += 1;
    }
}

function formatDuration(milliseconds: number): string {
    const totalSeconds = milliseconds / 1000;
    if (totalSeconds < 60) {
        return `${totalSeconds.toFixed(1)}s`;
    }
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.round(totalSeconds - minutes * 60);
    return `${minutes}m ${seconds}s`;
}

function escapeCell(text: string): string {
    return text.replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
}

function firstErrorLine(test: TestCase): string {
    for (const result of [...test.results].reverse()) {
        const message = result.errors[0]?.message ?? result.error?.message;
        if (message !== undefined) {
            const lines = message.replace(ansiCodes, "").split("\n").map((line) => line.trim());
            return lines.find((line) => line !== "") ?? "";
        }
    }
    return "";
}

function tableRow(cells: (string | number)[]): string {
    return `| ${cells.map((cell) => escapeCell(String(cell))).join(" | ")} |`;
}

class SummaryReporter implements Reporter {
    private readonly outputFile: string;
    private readonly slowestCount: number;
    private projectDir = process.cwd();
    private baseUrl = "";
    private suite: Suite | undefined;

    constructor(options: SummaryReporterOptions = {}) {
        this.outputFile = options.outputFile ?? "reports/summary.md";
        this.slowestCount = options.slowestCount ?? 5;
    }

    printsToStdio(): boolean {
        return false;
    }

    onBegin(config: FullConfig, suite: Suite): void {
        this.projectDir = config.configFile === undefined ? process.cwd() : path.dirname(config.configFile);
        this.baseUrl = config.projects[0]?.use.baseURL ?? "";
        this.suite = suite;
    }

    onEnd(result: FullResult): void {
        // Listing tests (`--list`) reaches this hook without running anything;
        // an earlier summary must not be replaced by an empty one.
        const executed = this.suite?.allTests().some((test) => test.results.length > 0) ?? false;
        if (!executed) {
            return;
        }
        const records = this.collectRecords();
        const outputPath = path.resolve(this.projectDir, this.outputFile);
        fs.mkdirSync(path.dirname(outputPath), { recursive: true });
        fs.writeFileSync(outputPath, this.render(result, records), "utf8");
    }

    private collectRecords(): TestRecord[] {
        if (this.suite === undefined) {
            return [];
        }
        return this.suite.allTests().map((test) => ({
            title: test.titlePath().slice(3).join(" > "),
            file: path.relative(this.projectDir, test.location.file),
            project: test.parent.project()?.name ?? "",
            outcome: test.outcome(),
            durationMs: test.results.reduce((sum, attempt) => sum + attempt.duration, 0),
            firstErrorLine: firstErrorLine(test),
        }));
    }

    private render(result: FullResult, records: TestRecord[]): string {
        const overall = emptyTotals();
        const byProject = new Map<string, Totals>();
        for (const record of records) {
            addToTotals(overall, record);
            const projectTotals = byProject.get(record.project) ?? emptyTotals();
            addToTotals(projectTotals, record);
            byProject.set(record.project, projectTotals);
        }

        const lines: string[] = [
            "# End-to-end run summary",
            "",
            `- Result: **${result.status}**`,
            `- Started: ${result.startTime.toISOString()}`,
            `- Duration: ${formatDuration(result.duration)}`,
            `- Site under test: ${this.baseUrl}`,
            "",
            "## Totals",
            "",
            tableRow(["Total", "Passed", "Failed", "Flaky", "Skipped"]),
            tableRow(["---:", "---:", "---:", "---:", "---:"]),
            tableRow([overall.total, overall.passed, overall.failed, overall.flaky, overall.skipped]),
            "",
            "## By project",
            "",
            tableRow(["Project", "Total", "Passed", "Failed", "Flaky", "Skipped", "Test time"]),
            tableRow(["---", "---:", "---:", "---:", "---:", "---:", "---:"]),
        ];
        for (const [project, totals] of byProject) {
            lines.push(tableRow([
                project,
                totals.total,
                totals.passed,
                totals.failed,
                totals.flaky,
                totals.skipped,
                formatDuration(totals.durationMs),
            ]));
        }

        const slowest = records
            .filter((record) => record.outcome !== "skipped")
            .sort((a, b) => b.durationMs - a.durationMs)
            .slice(0, this.slowestCount);
        lines.push("", "## Slowest tests", "");
        if (slowest.length === 0) {
            lines.push("No tests were executed.");
        } else {
            lines.push(tableRow(["#", "Test", "Project", "Duration"]), tableRow(["---:", "---", "---", "---:"]));
            slowest.forEach((record, index) => {
                const name = `${record.file} > ${record.title}`;
                lines.push(tableRow([index + 1, name, record.project, formatDuration(record.durationMs)]));
            });
        }

        const failures = records.filter((record) => record.outcome === "unexpected");
        lines.push("", "## Failures", "");
        if (failures.length === 0) {
            lines.push("None.");
        } else {
            for (const failure of failures) {
                lines.push(`- **[${failure.project}] ${failure.file} > ${failure.title}**`);
                lines.push(`  - ${failure.firstErrorLine || "No error message was recorded."}`);
            }
        }

        const flaky = records.filter((record) => record.outcome === "flaky");
        if (flaky.length > 0) {
            lines.push("", "## Flaky (passed on retry)", "");
            for (const record of flaky) {
                lines.push(`- [${record.project}] ${record.file} > ${record.title}`);
                lines.push(`  - ${record.firstErrorLine || "No error message was recorded."}`);
            }
        }

        lines.push("");
        return lines.join("\n");
    }
}

export default SummaryReporter;
